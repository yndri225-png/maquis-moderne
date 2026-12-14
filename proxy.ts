import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/env";

/**
 * Proxy Next.js 16 (remplace middleware.ts) :
 * 1. Rafraîchit automatiquement la session Supabase (cookies) à chaque requête.
 * 2. Protège les routes /admin/* en vérifiant la connexion et le rôle 'admin' dans `profiles`.
 */
export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname.startsWith("/admin");

  // Les routes publiques n'ont besoin d'aucun appel Supabase Auth dans le proxy :
  // retour immédiat en 0 ms pour des transitions instantanées.
  if (!isAdminRoute) {
    return NextResponse.next({ request });
  }

  const cfg = getSupabaseConfig();

  // Si .env.local n'est pas encore configuré, on redirige les routes admin protégées vers /admin/login
  if (!cfg) {
    if (pathname !== "/admin/login") {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(cfg.url, cfg.key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const isLoginPage = pathname === "/admin/login";

  // IMPORTANT : ne pas placer de logique entre createServerClient et getUser()
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Si on accède à /admin/* (hors /admin/login) sans session → redirection rapide vers /admin/login
  // (La vérification fine du rôle 'admin' dans profiles est effectuée par requireAdmin() côté serveur.)
  if (!isLoginPage && (!user || !user.email_confirmed_at)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    return NextResponse.redirect(loginUrl);
  }

  // Si un admin déjà connecté va sur /admin/login → redirection directe vers /admin/dashboard
  if (isLoginPage && user && user.email_confirmed_at) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role === "admin") {
      const adminUrl = request.nextUrl.clone();
      adminUrl.pathname = "/admin/dashboard";
      return NextResponse.redirect(adminUrl);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Exclut les fichiers statiques Next.js, images et favicon pour ne pas ralentir le site.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
