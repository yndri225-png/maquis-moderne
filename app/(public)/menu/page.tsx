import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/motion/PageHero";
import {
  PublicMenuClient,
  type DishRating,
  type PublicCategory,
  type PublicMenuItem,
  type PublicReview,
} from "@/components/public/PublicMenuClient";
import { PAGE_HERO_BACKGROUNDS } from "@/lib/backgrounds";
import { RESTAURANT_CONFIG } from "@/lib/config";
import {
  DEMO_CATEGORIES,
  DEMO_MENU_ITEMS,
  DEMO_RATINGS,
  DEMO_REVIEWS,
} from "@/lib/demo-menu";
import { createPublicClient } from "@/lib/supabase/public";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Notre carte — Le Maquis Moderne",
  description:
    "Découvrez tous nos plats ivoiriens en photos, leurs jours de disponibilité, prix en FCFA, avis clients et commande rapide sur WhatsApp.",
};

function getTodayIsoAbidjan(): number {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Abidjan",
    weekday: "short",
  }).format(new Date());
  const map: Record<string, number> = {
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
    Sun: 7,
  };
  return map[weekday] ?? 2;
}

export default async function MenuPage() {
  const supabase = createPublicClient();
  const todayIso = getTodayIsoAbidjan();

  let categories: PublicCategory[] = DEMO_CATEGORIES;
  let items: PublicMenuItem[] = DEMO_MENU_ITEMS;
  let ratings: DishRating[] = DEMO_RATINGS;
  let reviews: PublicReview[] = DEMO_REVIEWS;
  let whatsappNumber: string = RESTAURANT_CONFIG.defaultWhatsapp;
  let isDemoMode = true;

  if (supabase) {
    const [catRes, itemRes, ratingRes, reviewRes, settingsRes] =
      await Promise.all([
        supabase
          .from("categories")
          .select("id, name, slug, position")
          .order("position", { ascending: true }),
        supabase
          .from("menu_items")
          .select(
            "id, category_id, name, description, price_fcfa, image_url, image_alt, is_available, is_dish_of_day, tags, available_days, spicy_level, prep_minutes, position"
          )
          .order("category_id", { ascending: true })
          .order("position", { ascending: true })
          .order("name", { ascending: true }),
        supabase
          .from("menu_item_ratings")
          .select("menu_item_id, avg_rating, reviews_count"),
        supabase
          .from("reviews")
          .select(
            "id, author_name, rating, comment, menu_item_id, is_demo, created_at"
          )
          .eq("status", "approved")
          .order("created_at", { ascending: false })
          .limit(20),
        supabase
          .from("settings")
          .select("whatsapp_number")
          .eq("id", 1)
          .maybeSingle(),
      ]);

    if (!catRes.error && !itemRes.error && itemRes.data && itemRes.data.length > 0) {
      isDemoMode = false;
      categories = (catRes.data ?? []) as PublicCategory[];
      items = ((itemRes.data ?? []) as Partial<PublicMenuItem>[]).map((row) => ({
        id: row.id!,
        category_id: row.category_id!,
        name: row.name!,
        description: row.description ?? null,
        price_fcfa: row.price_fcfa ?? 0,
        image_url: row.image_url ?? null,
        image_alt: row.image_alt ?? null,
        is_available: row.is_available ?? true,
        is_dish_of_day: row.is_dish_of_day ?? false,
        tags: row.tags ?? [],
        available_days: row.available_days ?? [1, 2, 3, 4, 5, 6, 7],
        spicy_level: row.spicy_level ?? 0,
        prep_minutes: row.prep_minutes ?? null,
        position: row.position ?? 0,
      }));
      ratings = (ratingRes.data ?? []) as DishRating[];
      reviews = (reviewRes.data ?? []) as PublicReview[];
    }
    if (settingsRes.data?.whatsapp_number) {
      whatsappNumber = settingsRes.data.whatsapp_number;
    }
  }

  const heroBg = PAGE_HERO_BACKGROUNDS.menu;

  return (
    <main className="bg-[#1A120B] text-[#F5EBDD]">
      <PageHero
        image={heroBg.src}
        alt={heroBg.alt}
        blurDataURL={heroBg.blurDataURL}
        effect={heroBg.effect}
        title="Notre carte"
        italicWord="carte"
        subtitle="Tous nos plats en photos et en FCFA, avec leurs jours de disponibilité et avis clients."
      />

      {isDemoMode && (
        <div className="mx-auto max-w-[1440px] px-5 pt-8 sm:px-10">
          <div className="rounded-xl border border-[#E8742C]/35 bg-[#241A11] px-4 py-3 text-xs text-[#CBBBA8]">
            Menu spécial de démonstration (16 plats, 14 photos et avis
            d’exemple). Connectez Supabase dans <code>.env.local</code> pour le
            piloter depuis <code>/admin/menu</code>.
          </div>
        </div>
      )}

      <Suspense
        fallback={
          <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 text-sm text-[#CBBBA8]">
            Chargement de la carte…
          </div>
        }
      >
        <PublicMenuClient
          categories={categories}
          items={items}
          ratings={ratings}
          reviews={reviews}
          todayIso={todayIso}
          whatsappNumber={whatsappNumber}
        />
      </Suspense>
    </main>
  );
}
