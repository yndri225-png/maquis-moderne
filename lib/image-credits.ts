/**
 * Crédits des images de démonstration utilisées en attendant les vraies photos du restaurant.
 * Aucune image ne provient de Google Images ni des réseaux sociaux d'autres établissements.
 */
export type ImageCredit = {
  file: string;
  source: "Générée (démonstration)" | "Unsplash (libre de droits)";
  authorOrNote: string;
};

export const IMAGE_CREDITS: ImageCredit[] = [
  {
    file: "/images/backgrounds/hero-1.jpg",
    source: "Générée (démonstration)",
    authorOrNote: "Kedjenou de poulet en canari — image de démonstration",
  },
  {
    file: "/images/backgrounds/hero-2.jpg",
    source: "Générée (démonstration)",
    authorOrNote: "Poisson braisé et attiéké — image de démonstration",
  },
  {
    file: "/images/backgrounds/hero-3.jpg",
    source: "Générée (démonstration)",
    authorOrNote: "Table nocturne et braises — image de démonstration",
  },
  {
    file: "/images/backgrounds/hero-4.jpg",
    source: "Unsplash (libre de droits)",
    authorOrNote: "Cocktail / boisson de soirée (unsplash.com)",
  },
  {
    file: "/images/backgrounds/hero-5.jpg",
    source: "Unsplash (libre de droits)",
    authorOrNote: "Préparation en cuisine (unsplash.com)",
  },
  {
    file: "/images/backgrounds/menu-bg.jpg",
    source: "Unsplash (libre de droits)",
    authorOrNote: "Table garnie de restaurant (unsplash.com)",
  },
  {
    file: "/images/backgrounds/galerie-bg.jpg",
    source: "Unsplash (libre de droits)",
    authorOrNote: "Salle de restaurant en soirée (unsplash.com)",
  },
  {
    file: "/images/backgrounds/reserver-bg.jpg",
    source: "Unsplash (libre de droits)",
    authorOrNote: "Table dressée pour deux à la bougie (unsplash.com)",
  },
  {
    file: "/images/backgrounds/contact-bg.jpg",
    source: "Unsplash (libre de droits)",
    authorOrNote: "Façade de restaurant au crépuscule (unsplash.com)",
  },
  {
    file: "/images/backgrounds/mentions-bg.jpg",
    source: "Unsplash (libre de droits)",
    authorOrNote: "Texture textile chaleureuse (unsplash.com)",
  },
];
