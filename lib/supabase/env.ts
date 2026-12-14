/**
 * Lit et nettoie l'URL Supabase depuis .env.local.
 * Si l'utilisateur a copié l'URL "Data API" terminée par /rest/v1/, on retire ce suffixe
 * car @supabase/supabase-js l'ajoute automatiquement.
 */
export function getSupabaseConfig() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!rawUrl || !key) return null;

  const url = rawUrl.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
  return { url, key };
}
