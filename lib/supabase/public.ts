import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Client Supabase public SANS cookies pour les Server Components publics (/, /menu).
 * N'utilise jamais cookies() afin de préserver le cache ISR (revalidate = 60).
 * Retourne null si les variables d'environnement ne sont pas encore configurées.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return null;
  }

  return createSupabaseClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
