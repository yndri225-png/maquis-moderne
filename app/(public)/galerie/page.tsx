import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/motion/PageHero";
import {
  GalleryClient,
  type PublicAward,
  type PublicGalleryImage,
} from "@/components/public/GalleryClient";
import { PAGE_HERO_BACKGROUNDS } from "@/lib/backgrounds";
import { createPublicClient } from "@/lib/supabase/public";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Galerie — Le Maquis Moderne",
  description:
    "Découvrez la vie au Maquis Moderne : soirées, plats braisés, salle, équipe et distinctions.",
};

const FALLBACK_IMAGES: PublicGalleryImage[] = [
  {
    id: "demo-1",
    category: "festivites",
    title: "Soirée acoustique à Riviera 3",
    caption: "Ambiance tamisée et grillades au feu de bois.",
    image_path: "/images/backgrounds/hero-3.jpg",
    alt: "Table éclairée à la bougie devant les braises",
    width: 1600,
    height: 1066,
    event_name: "Vendredi Acoustique",
    event_date: "2026-11-20",
    is_featured: true,
    sort_order: 1,
  },
  {
    id: "demo-2",
    category: "cuisine",
    title: "Le canari fumant",
    caption: "Kedjenou de poulet mijoté à l'étouffée.",
    image_path: "/images/backgrounds/hero-1.jpg",
    alt: "Kedjenou de poulet fumant en canari artisanal",
    width: 1600,
    height: 1066,
    event_name: null,
    event_date: null,
    is_featured: true,
    sort_order: 2,
  },
  {
    id: "demo-3",
    category: "cuisine",
    title: "Sur la braise",
    caption: "Carpe braisée dorée et attiéké tiède.",
    image_path: "/images/backgrounds/hero-2.jpg",
    alt: "Poisson braisé doré au charbon avec attiéké",
    width: 1600,
    height: 1066,
    event_name: null,
    event_date: null,
    is_featured: false,
    sort_order: 3,
  },
  {
    id: "demo-4",
    category: "equipe",
    title: "Chef Koffi — Cuisine",
    caption: "Maître de la braise et des mijotés en canari.",
    image_path: "/images/backgrounds/hero-5.jpg",
    alt: "Préparation des plats en cuisine avant le service",
    width: 1600,
    height: 1066,
    event_name: null,
    event_date: null,
    is_featured: false,
    sort_order: 4,
  },
];

export default async function GaleriePage() {
  const supabase = createPublicClient();
  let images: PublicGalleryImage[] = FALLBACK_IMAGES;
  let awards: PublicAward[] = [];

  if (supabase) {
    const [imgRes, awardRes] = await Promise.all([
      supabase
        .from("gallery_images")
        .select(
          "id, category, title, caption, image_path, alt, width, height, event_name, event_date, is_featured, sort_order"
        )
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("awards")
        .select("id, title, issuer, year, description, image_path, proof_url, is_demo")
        .order("year", { ascending: false }),
    ]);

    if (!imgRes.error && imgRes.data && imgRes.data.length > 0) {
      images = imgRes.data as PublicGalleryImage[];
    }
    if (!awardRes.error && awardRes.data) {
      awards = awardRes.data as PublicAward[];
    }
  }

  const heroBg = PAGE_HERO_BACKGROUNDS.galerie;

  return (
    <main className="bg-[#1A120B] text-[#F5EBDD]">
      <PageHero
        image={heroBg.src}
        alt={heroBg.alt}
        blurDataURL={heroBg.blurDataURL}
        effect={heroBg.effect}
        title="La vie au Maquis"
        italicWord="Maquis"
        subtitle="Soirées, braise, équipe et moments partagés à Cocody Riviera 3."
      />

      <Suspense
        fallback={
          <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 text-sm text-[#CBBBA8]">
            Chargement de la galerie…
          </div>
        }
      >
        <GalleryClient images={images} awards={awards} />
      </Suspense>
    </main>
  );
}
