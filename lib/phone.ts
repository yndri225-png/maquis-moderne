/**
 * Normalise un numéro de téléphone ivoirien vers le format stocké `+225XXXXXXXXXX`.
 * Plan de numérotation ivoirien (10 chiffres commençant par 01, 05, 07, 21, 25 ou 27).
 * Accepte : "07 07 12 34 56", "0707123456", "+225 07 07 12 34 56", "00225 0707123456".
 * Retourne null si le format n'est pas un numéro ivoirien valide.
 */
export function normalizeCIPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s.-]/g, "");
  const ciLocalRegex = /^(01|05|07|21|25|27)[0-9]{8}$/;

  if (cleaned.startsWith("+225") && ciLocalRegex.test(cleaned.slice(4))) {
    return cleaned;
  }
  if (cleaned.startsWith("00225") && ciLocalRegex.test(cleaned.slice(5))) {
    return `+225${cleaned.slice(5)}`;
  }
  if (
    cleaned.startsWith("225") &&
    cleaned.length === 13 &&
    ciLocalRegex.test(cleaned.slice(3))
  ) {
    return `+225${cleaned.slice(3)}`;
  }
  if (ciLocalRegex.test(cleaned)) {
    return `+225${cleaned}`;
  }

  return null;
}
