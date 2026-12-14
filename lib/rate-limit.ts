import { headers } from "next/headers";

type BucketEntry = {
  count: number;
  resetAt: number;
};

// Store mémoire par processus serveur (nettoyé automatiquement à expiration)
const buckets = new Map<string, BucketEntry>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

/**
 * Récupère l'adresse IP du client depuis les en-têtes HTTP (Vercel / proxy / local).
 */
async function getClientIp(): Promise<string> {
  try {
    const h = await headers();
    const forwarded = h.get("x-forwarded-for");
    if (forwarded) {
      return forwarded.split(",")[0]?.trim() || "unknown";
    }
    return h.get("x-real-ip")?.trim() || "local";
  } catch {
    return "local";
  }
}

/**
 * Limiteur de débit côté serveur (fenêtre glissante fixe par IP et par action).
 * Protège contre le spam de formulaires, l'abus d'e-mails Resend et le brute-force /admin/login.
 */
export async function checkRateLimit(
  namespace: string,
  maxRequests: number,
  windowMs: number
): Promise<RateLimitResult> {
  const ip = await getClientIp();
  const key = `${namespace}:${ip}`;
  const now = Date.now();

  // Nettoyage léger si la map grossit
  if (buckets.size > 2000) {
    for (const [k, v] of buckets.entries()) {
      if (v.resetAt <= now) buckets.delete(k);
    }
  }

  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
