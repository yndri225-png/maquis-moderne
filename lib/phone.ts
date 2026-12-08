/**
 * Normalise un numéro de téléphone ivoirien vers le format stocké `+225XXXXXXXXXX` (10 chiffres après +225).
 * Accepte : "07 07 12 34 56", "0707123456", "+225 07 07 12 34 56", "00225 0707123456".
 * Retourne null si le format est invalide.
 */
export function normalizeCIPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s.-]/g, "");

  if (/^\+225[0-9]{10}$/.test(cleaned)) {
    return cleaned;
  }
  if (/^00225[0-9]{10}$/.test(cleaned)) {
    return `+225${cleaned.slice(5)}`;
  }
  if (/^225[0-9]{10}$/.test(cleaned)) {
    return `+225${cleaned.slice(3)}`;
  }
  if (/^[0-9]{10}$/.test(cleaned)) {
    return `+225${cleaned}`;
  }

  return null;
}
