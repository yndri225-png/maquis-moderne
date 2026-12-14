import { RESTAURANT_CONFIG } from "@/lib/config";
import { createPublicClient } from "@/lib/supabase/public";

export type PublicSettings = {
  whatsapp_number: string;
  facebook_url: string | null;
  instagram_url: string | null;
  x_url: string | null;
  telegram_url: string | null;
  email: string | null;
  phone: string | null;
  map_lat: number;
  map_lng: number;
  map_label: string;
};

const DEFAULT_SETTINGS: PublicSettings = {
  whatsapp_number: RESTAURANT_CONFIG.defaultWhatsapp,
  facebook_url: null,
  instagram_url: null,
  x_url: null,
  telegram_url: null,
  email: RESTAURANT_CONFIG.email,
  phone: RESTAURANT_CONFIG.defaultWhatsapp,
  map_lat: RESTAURANT_CONFIG.coordinates.lat,
  map_lng: RESTAURANT_CONFIG.coordinates.lng,
  map_label: `${RESTAURANT_CONFIG.name} — ${RESTAURANT_CONFIG.address}`,
};

// Cache mémoire court (60s) pour éviter une requête réseau Supabase à chaque changement de page
let settingsCache: { data: PublicSettings; expiresAt: number } | null = null;
const SETTINGS_CACHE_TTL_MS = 60_000;

/**
 * Récupère les paramètres publics (réseaux sociaux, coordonnées GPS) depuis Supabase
 * sans cookies pour préserver le cache ISR.
 */
export async function getPublicSettings(): Promise<PublicSettings> {
  const now = Date.now();
  if (settingsCache && settingsCache.expiresAt > now) {
    return settingsCache.data;
  }

  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_SETTINGS;

  const { data, error } = await supabase
    .from("settings")
    .select(
      "whatsapp_number, facebook_url, instagram_url, x_url, telegram_url, email, phone, map_lat, map_lng, map_label"
    )
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    // Repli si la migration 0002 n'a pas encore été exécutée
    const fallback = await supabase
      .from("settings")
      .select("whatsapp_number")
      .eq("id", 1)
      .maybeSingle();

    return {
      ...DEFAULT_SETTINGS,
      whatsapp_number:
        fallback.data?.whatsapp_number ?? DEFAULT_SETTINGS.whatsapp_number,
    };
  }

  const resolved: PublicSettings = {
    whatsapp_number: data.whatsapp_number ?? DEFAULT_SETTINGS.whatsapp_number,
    facebook_url: data.facebook_url ?? null,
    instagram_url: data.instagram_url ?? null,
    x_url: data.x_url ?? null,
    telegram_url: data.telegram_url ?? null,
    email: data.email ?? DEFAULT_SETTINGS.email,
    phone: data.phone ?? DEFAULT_SETTINGS.phone,
    map_lat: data.map_lat ?? DEFAULT_SETTINGS.map_lat,
    map_lng: data.map_lng ?? DEFAULT_SETTINGS.map_lng,
    map_label: data.map_label ?? DEFAULT_SETTINGS.map_label,
  };

  settingsCache = { data: resolved, expiresAt: now + SETTINGS_CACHE_TTL_MS };
  return resolved;
}
