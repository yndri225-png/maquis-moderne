import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "@/lib/supabase/env";

/**
 * Crée un client Supabase côté serveur (Server Components, Server Actions, Route Handlers).
 * Il lit et écrit les cookies de session via Next.js pour connaître l'utilisateur connecté
 * (utile notamment pour l'espace /admin).
 */
export async function createClient() {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    throw new Error("Variables Supabase manquantes dans .env.local.");
  }

  // Dans Next.js App Router (versions récentes), cookies() est asynchrone
  const cookieStore = await cookies();

  return createServerClient(cfg.url, cfg.key, {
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
