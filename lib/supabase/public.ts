import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/env";

/**
 * Client Supabase public SANS cookies pour les Server Components publics (/, /menu).
 * N'utilise jamais cookies() afin de préserver le cache ISR (revalidate = 60).
 * Retourne null si les variables d'environnement ne sont pas encore configurées.
 */
export function createPublicClient() {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;

  return createSupabaseClient(cfg.url, cfg.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
