import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Crée un client Supabase côté serveur (Server Components, Server Actions, Route Handlers).
 * Il lit et écrit les cookies de session via Next.js pour connaître l'utilisateur connecté
 * (utile notamment pour l'espace /admin).
 */
export async function createClient() {
  // Dans Next.js App Router (versions récentes), cookies() est asynchrone
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        // Récupère tous les cookies de la requête entrante
        getAll() {
          return cookieStore.getAll();
        },
        // Met à jour les cookies de session (rafraîchissement de token, connexion, déconnexion)
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll peut être appelé depuis un Server Component qui ne peut pas modifier les en-têtes.
            // Ce cas est normal et géré par le middleware/proxy qui rafraîchit la session.
          }
        },
      },
    }
  );
}
