/**
 * Configuration centralisée de toutes les images de fond du site.
 * Pour remplacer une photo de démonstration par votre vraie photo :
 * 1. Déposez votre fichier dans /public/images/backgrounds/ (max 1920px, < 250 Ko idéalement).
 * 2. Modifiez simplement le champ `src` et le texte alternatif `alt` ci-dessous.
 */

// Placeholder SVG flou universel aux tons brun maquis (#1A120B / #3B2818)
const WARM_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iOSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTYiIGhlaWdodD0iOSIgZmlsbD0iIzFBMTEwQiIvPjxjaXJjbGUgY3g9IjgiIGN5PSI1IiByPSI1IiBmaWxsPSIjM0IyODE4Ii8+PC9zdmc+";

export type HeroSlideConfig = {
  id: string;
  src: string;
  alt: string;
  blurDataURL: string;
  /** Direction du glissement Ken Burns (en %) pour alterner le mouvement */
  panX: string;
  panY: string;
};

/**
 * Les 5 images du diaporama plein écran sur la page d'accueil.
 */
export const HERO_SLIDES: HeroSlideConfig[] = [
  {
    id: "plat-fumant",
    src: "/images/backgrounds/hero-1.jpg",
    alt: "Kedjenou de poulet fumant servi dans un canari artisanal en terre cuite au Maquis Moderne",
    blurDataURL: WARM_BLUR_DATA_URL,
    panX: "-2.5%",
    panY: "-1.5%",
  },
  {
    id: "grillades-braise",
    src: "/images/backgrounds/hero-2.jpg",
    alt: "Poisson braisé doré sur la braise avec attiéké et alloco croustillant",
    blurDataURL: WARM_BLUR_DATA_URL,
    panX: "2.5%",
    panY: "-2%",
  },
  {
    id: "salle-soir",
    src: "/images/backgrounds/hero-3.jpg",
    alt: "Table dressée à la bougie devant les braises dans l'ambiance nocturne du maquis",
    blurDataURL: WARM_BLUR_DATA_URL,
    panX: "-2%",
    panY: "2.5%",
  },
  {
    id: "cocktail-bissap",
    src: "/images/backgrounds/hero-4.jpg",
    alt: "Cocktail maison et jus de bissap servi dans une lumière chaude de soirée",
    blurDataURL: WARM_BLUR_DATA_URL,
    panX: "3%",
    panY: "1.5%",
  },
  {
    id: "equipe-cuisine",
    src: "/images/backgrounds/hero-5.jpg",
    alt: "Préparation des plats en cuisine avant le service du soir à Cocody",
    blurDataURL: WARM_BLUR_DATA_URL,
    panX: "-2.5%",
    panY: "-2%",
  },
];

export type PageHeroEffect =
  | "rotate-zoom"
  | "parallax-3layers"
  | "zoom-in"
  | "pan-horizontal"
  | "subtle";

export type PageHeroConfig = {
  src: string;
  alt: string;
  blurDataURL: string;
  effect: PageHeroEffect;
};

/**
 * Images de fond propres à chaque page interne (60svh).
 */
export const PAGE_HERO_BACKGROUNDS: Record<
  "menu" | "galerie" | "reserver" | "contact" | "mentions",
  PageHeroConfig
> = {
  menu: {
    src: "/images/backgrounds/menu-bg.jpg",
    alt: "Table garnie de plats ivoiriens et grillades vue du dessus",
    blurDataURL: WARM_BLUR_DATA_URL,
    effect: "rotate-zoom",
  },
  galerie: {
    src: "/images/backgrounds/galerie-bg.jpg",
    alt: "Ambiance chaleureuse de soirée et lumières tamisées en salle",
    blurDataURL: WARM_BLUR_DATA_URL,
    effect: "parallax-3layers",
  },
  reserver: {
    src: "/images/backgrounds/reserver-bg.jpg",
    alt: "Table dressée pour deux à la lueur des bougies",
    blurDataURL: WARM_BLUR_DATA_URL,
    effect: "zoom-in",
  },
  contact: {
    src: "/images/backgrounds/contact-bg.jpg",
    alt: "Entrée du restaurant illuminée au crépuscule à Cocody Riviera 3",
    blurDataURL: WARM_BLUR_DATA_URL,
    effect: "pan-horizontal",
  },
  mentions: {
    src: "/images/backgrounds/mentions-bg.jpg",
    alt: "Texture chaleureuse inspirée du tissu pagne en arrière-plan",
    blurDataURL: WARM_BLUR_DATA_URL,
    effect: "subtle",
  },
};

/**
 * Fonds discrets pour 2 sections internes de la page d'accueil (parallaxe 0.2 + voile 75 %).
 */
export const SECTION_BACKGROUNDS = {
  platDuJour: {
    src: "/images/backgrounds/hero-2.jpg",
    alt: "Gros plan sur nos grillades braisées du jour",
    blurDataURL: WARM_BLUR_DATA_URL,
  },
  infosPratiques: {
    src: "/images/backgrounds/contact-bg.jpg",
    alt: "Soirée au Maquis Moderne à Cocody Riviera 3",
    blurDataURL: WARM_BLUR_DATA_URL,
  },
} as const;
