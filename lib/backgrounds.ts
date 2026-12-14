/**
 * Configuration centralisée de toutes les images de fond du site.
 * 100 % plats ivoiriens authentiques et ambiance maquis.
 */

const WARM_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iOSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTYiIGhlaWdodD0iOSIgZmlsbD0iIzFBMTEwQiIvPjxjaXJjbGUgY3g9IjgiIGN5PSI1IiByPSI1IiBmaWxsPSIjM0IyODE4Ii8+PC9zdmc+";

export type HeroSlideConfig = {
  id: string;
  src: string;
  alt: string;
  blurDataURL: string;
  panX: string;
  panY: string;
};

export const HERO_SLIDES: HeroSlideConfig[] = [
  {
    id: "kedjenou-canari",
    src: "/images/backgrounds/hero-1.jpg",
    alt: "Kedjenou de poulet fumant servi dans un canari artisanal en terre cuite",
    blurDataURL: WARM_BLUR_DATA_URL,
    panX: "-2.5%",
    panY: "-1.5%",
  },
  {
    id: "poisson-braise",
    src: "/images/backgrounds/hero-2.jpg",
    alt: "Poisson braisé doré sur la braise avec attiéké et alloco croustillant",
    blurDataURL: WARM_BLUR_DATA_URL,
    panX: "2.5%",
    panY: "-2%",
  },
  {
    id: "table-maquis",
    src: "/images/backgrounds/hero-3.jpg",
    alt: "Table dressée à la bougie devant les braises dans l'ambiance nocturne du maquis",
    blurDataURL: WARM_BLUR_DATA_URL,
    panX: "-2%",
    panY: "2.5%",
  },
  {
    id: "alloco-ivoirien",
    src: "/images/backgrounds/hero-4.jpg",
    alt: "Alloco doré de bananes plantains accompagné de tomates, oignons et piment",
    blurDataURL: WARM_BLUR_DATA_URL,
    panX: "3%",
    panY: "1.5%",
  },
  {
    id: "foutou-sauce-graine",
    src: "/images/backgrounds/hero-5.jpg",
    alt: "Foutou banane accompagné de sa sauce graine traditionnelle",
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

export const PAGE_HERO_BACKGROUNDS: Record<
  "menu" | "galerie" | "reserver" | "contact" | "mentions",
  PageHeroConfig
> = {
  menu: {
    src: "/images/backgrounds/menu-bg.jpg",
    alt: "Plat ivoirien servi dans son bol blanc sur table en bois et pagne wax",
    blurDataURL: WARM_BLUR_DATA_URL,
    effect: "rotate-zoom",
  },
  galerie: {
    src: "/images/backgrounds/galerie-bg.jpg",
    alt: "Ambiance chaleureuse de soirée et braises au Maquis Moderne",
    blurDataURL: WARM_BLUR_DATA_URL,
    effect: "parallax-3layers",
  },
  reserver: {
    src: "/images/backgrounds/reserver-bg.jpg",
    alt: "Garba ivoirien servi avec attiéké chaud, thon frit et piment vert",
    blurDataURL: WARM_BLUR_DATA_URL,
    effect: "zoom-in",
  },
  contact: {
    src: "/images/backgrounds/contact-bg.jpg",
    alt: "Poisson biokosseu et attiéké sur table en bois avec tissu wax",
    blurDataURL: WARM_BLUR_DATA_URL,
    effect: "pan-horizontal",
  },
  mentions: {
    src: "/images/backgrounds/mentions-bg.jpg",
    alt: "Foutou banane sauce graine et pagne wax traditionnel",
    blurDataURL: WARM_BLUR_DATA_URL,
    effect: "subtle",
  },
};

export const SECTION_BACKGROUNDS = {
  platDuJour: {
    src: "/images/backgrounds/hero-2.jpg",
    alt: "Gros plan sur nos grillades braisées du jour",
    blurDataURL: WARM_BLUR_DATA_URL,
  },
  infosPratiques: {
    src: "/images/backgrounds/contact-bg.jpg",
    alt: "Plat ivoirien au Maquis Moderne à Cocody Riviera 3",
    blurDataURL: WARM_BLUR_DATA_URL,
  },
} as const;
