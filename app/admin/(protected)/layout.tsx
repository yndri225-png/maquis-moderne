import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Server Action de déconnexion de l'administrateur.
 */
async function signOutAction() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/**
 * Layout protégé pour tout l'espace /admin/* (hors /admin/login).
 * Double sécurité : proxy.ts + requireAdmin() côté serveur.
 */
export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#F6EFE4] text-[#2A2420]">
      <header className="bg-[#141110] text-[#F6EFE4] border-b border-[#C9973A]/30">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/menu"
              className="text-lg font-bold tracking-tight text-[#F6EFE4]"
            >
              Le Maquis Moderne{" "}
              <span className="text-xs font-semibold uppercase text-[#E8792B]">
                Admin
              </span>
            </Link>
            <nav aria-label="Navigation admin" className="flex items-center gap-2">
              <Link
                href="/admin/menu"
                className="min-h-[44px] inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium bg-[#E8792B]/20 text-[#F6EFE4] hover:bg-[#E8792B]/30 transition"
              >
                Gestion du menu
              </Link>
              <Link
                href="/admin/avis"
                className="min-h-[44px] inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium bg-[#E8792B]/20 text-[#F6EFE4] hover:bg-[#E8792B]/30 transition"
              >
                Avis clients
              </Link>
              <Link
                href="/admin/galerie"
                className="min-h-[44px] inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium bg-[#E8792B]/20 text-[#F6EFE4] hover:bg-[#E8792B]/30 transition"
              >
                Galerie
              </Link>
              <Link
                href="/admin/distinctions"
                className="min-h-[44px] inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium bg-[#E8792B]/20 text-[#F6EFE4] hover:bg-[#E8792B]/30 transition"
              >
                Distinctions
              </Link>
              <Link
                href="/admin/messages"
                className="min-h-[44px] inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium bg-[#E8792B]/20 text-[#F6EFE4] hover:bg-[#E8792B]/30 transition"
              >
                Messages
              </Link>
              <Link
                href="/admin/parametres"
                className="min-h-[44px] inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium bg-[#E8792B]/20 text-[#F6EFE4] hover:bg-[#E8792B]/30 transition"
              >
                Paramètres
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-[#F6EFE4]/70">
              {user.email}
            </span>
            <form action={signOutAction}>
              <button
                type="submit"
                className="min-h-[44px] rounded-lg border border-[#F6EFE4]/25 px-3.5 py-2 text-sm font-medium text-[#F6EFE4] hover:bg-[#F6EFE4]/10 transition cursor-pointer"
              >
                Déconnexion
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
