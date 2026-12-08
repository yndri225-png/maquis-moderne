import { createBrowserClient } from "@supabase/ssr";

/**
 * Crée un client Supabase pour le navigateur (Client Components 'use client').
 * Il gère automatiquement la session utilisateur via les cookies du navigateur
 * et utilise uniquement la clé publique (soumise au Row Level Security).
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
