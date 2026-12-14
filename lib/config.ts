/**
 * Configuration statique du restaurant « Le Maquis Moderne » (valeurs fictives de démonstration).
 */
export const RESTAURANT_CONFIG = {
  name: "Le Maquis Moderne",
  tagline: "Le goût d'Abidjan, version moderne",
  city: "Cocody Riviera 3 · Abidjan",
  established: "CÔTE D'IVOIRE",
  address: "Riviera 3, Cocody, Abidjan",
  landmark: "Après le carrefour de la Riviera 3, en face de la pharmacie",
  coordinates: {
    lat: 5.3484,
    lng: -3.9631,
  },
  defaultWhatsapp: "+2250700000000",
  email: "bonjour@lemaquismoderne.ci",
  hours: [
    { day: "Lundi", value: "Fermé" },
    { day: "Mardi – Jeudi", value: "12:00 – 23:00" },
    { day: "Vendredi – Samedi", value: "12:00 – 00:00" },
    { day: "Dimanche", value: "12:00 – 22:00" },
  ],
  reviews: [
    {
      author: "Aïcha K.",
      source: "Google Maps",
      text: "Le poisson braisé est d'une justesse rare. Ambiance tamisée à la bougie, service attentionné et attiéké parfaitement tiède.",
    },
    {
      author: "Jean-Marc B.",
      source: "Avis Vérifié",
      text: "Un maquis qui assume l'élégance sans perdre l'âme d'Abidjan. Le kedjenou de poulet et le bissap maison sont incontournables.",
    },
    {
      author: "Mariam T.",
      source: "Google Maps",
      text: "Idéal pour un dîner entre amis à Riviera 3. On réserve en deux clics et l'accueil est toujours chaleureux.",
    },
  ],
} as const;

/**
 * Formate un montant entier en FCFA avec séparateur de milliers français.
 */
export function formatFCFA(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} FCFA`;
}

/**
 * Construit un lien WhatsApp wa.me pré-rempli.
 */
export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Lien Google Maps Itinéraire vers les coordonnées du restaurant.
 */
export function getDirectionsUrl(lat?: number, lng?: number): string {
  const targetLat = lat ?? RESTAURANT_CONFIG.coordinates.lat;
  const targetLng = lng ?? RESTAURANT_CONFIG.coordinates.lng;
  return `https://www.google.com/maps/dir/?api=1&destination=${targetLat},${targetLng}`;
}
