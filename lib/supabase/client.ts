import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/supabase/env";

/**
 * Crée un client Supabase pour le navigateur (Client Components 'use client').
 * Il gère automatiquement la session utilisateur via les cookies du navigateur
 * et utilise uniquement la clé publique (soumise au Row Level Security).
 */
export function createClient() {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    throw new Error("Variables Supabase manquantes dans .env.local.");
  }

  return createBrowserClient(cfg.url, cfg.key);
}
