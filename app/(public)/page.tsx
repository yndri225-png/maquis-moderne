import Image from "next/image";
import Link from "next/link";
import { HeroSlideshow } from "@/components/motion/HeroSlideshow";
import { WaxPattern } from "@/components/motion/WaxPattern";
import {
  buildWhatsAppUrl,
  formatFCFA,
  getDirectionsUrl,
  RESTAURANT_CONFIG,
} from "@/lib/config";
import { getPublicSettings } from "@/lib/settings";
import { createPublicClient } from "@/lib/supabase/public";

// Revalidation ISR toutes les 60 secondes : toute modification dans /admin/menu
// apparaît automatiquement sur l'accueil en <= 60s.
export const revalidate = 60;

type PublicCategory = {
  id: number;
  name: string;
  slug: string;
  position: number;
};

type PublicMenuItem = {
  id: string;
  category_id: number;
  name: string;
  description: string | null;
  price_fcfa: number;
  is_available: boolean;
  is_dish_of_day: boolean;
  tags: string[];
};

const FALLBACK_MARQUEE_ITEMS = [
  "Poisson braisé (Carpe)",
  "Kedjenou de poulet",
  "Garba revisité",
  "Choukouya de mouton",
  "Poulet braisé entier",
  "Bissap maison",
];

export default async function HomePage() {
  const supabase = createPublicClient();
  const settings = await getPublicSettings();

  let categories: PublicCategory[] = [];
  let menuItems: PublicMenuItem[] = [];
  let whatsappNumber: string = RESTAURANT_CONFIG.defaultWhatsapp;
  let dbConnected = false;

  if (supabase) {
    const [catRes, itemsRes, settingsRes] = await Promise.all([
      supabase
        .from("categories")
        .select("id, name, slug, position")
        .order("position", { ascending: true }),
      supabase
        .from("menu_items")
        .select(
          "id, category_id, name, description, price_fcfa, is_available, is_dish_of_day, tags"
        )
        .order("category_id", { ascending: true })
        .order("position", { ascending: true })
        .order("name", { ascending: true }),
      supabase
        .from("settings")
        .select("whatsapp_number")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    if (!catRes.error && !itemsRes.error) {
      dbConnected = true;
      categories = (catRes.data ?? []) as PublicCategory[];
      menuItems = (itemsRes.data ?? []) as PublicMenuItem[];
    }
    if (settingsRes.data?.whatsapp_number) {
      whatsappNumber = settingsRes.data.whatsapp_number;
    }
  }

  const dishOfDay = menuItems.find((item) => item.is_dish_of_day) ?? null;

  const specialties = menuItems.filter((item) =>
    item.tags.includes("specialite")
  );
  const marqueeLabels =
    specialties.length > 0
      ? specialties.map((s) => s.name)
      : FALLBACK_MARQUEE_ITEMS;

  const previewItems = menuItems.slice(0, 6);
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const whatsappReserveUrl = buildWhatsAppUrl(
    whatsappNumber,
    "Bonjour Le Maquis Moderne, je souhaite réserver une table."
  );

  return (
    <main className="bg-[#1A120B] text-[#F5EBDD]">
      {/* 1. HERO PLEIN ÉCRAN (100svh) AVEC DIAPORAMA KEN BURNS & PARALLAXES */}
      <HeroSlideshow
        whatsappReserveUrl={whatsappReserveUrl}
        landmark={RESTAURANT_CONFIG.landmark}
        city={RESTAURANT_CONFIG.city}
      />

      {/* 2. BANDEAU DÉFILANT DES SPÉCIALITÉS */}
      <div className="overflow-hidden border-y border-[#F5EBDD]/15 bg-[#241A11] py-4 text-[#F5EBDD]">
        <div className="animate-maquis-marquee">
          {[...marqueeLabels, ...marqueeLabels].map((label, idx) => (
            <span
              key={idx}
              className="mx-8 inline-flex items-center gap-6 text-sm font-medium uppercase tracking-wider whitespace-nowrap"
            >
              <span>{label}</span>
              <span className="text-[#E8742C]" aria-hidden="true">
                ✦
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* 3. PLAT DU JOUR (Connecté à Supabase) */}
      <section
        id="plat-du-jour"
        className="relative mx-auto max-w-[1440px] px-5 py-24 sm:px-10"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center rounded-md bg-[#2F6B3A] px-3 py-1 text-xs font-medium uppercase tracking-wider text-[#F5EBDD]">
              Aujourd’hui
            </span>
            <h2
              className="mt-4 font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold uppercase leading-[0.92] tracking-[-0.03em] text-[#F5EBDD]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Le Plat{" "}
              <span
                className="italic font-normal text-[#E8742C] lowercase"
                style={{ fontFamily: "var(--font-accent)" }}
              >
                du jour
              </span>
            </h2>

            {dishOfDay ? (
              <div className="mt-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#F5EBDD]/15 pb-4">
                  <h3 className="text-2xl font-medium text-[#F5EBDD]">
                    {dishOfDay.name}
                  </h3>
                  <span className="text-xl font-bold text-[#E8742C]">
                    {formatFCFA(dishOfDay.price_fcfa)}
                  </span>
                </div>
                {dishOfDay.description && (
                  <p className="mt-4 text-base text-[#CBBBA8] leading-[1.6]">
                    {dishOfDay.description}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-6 text-base text-[#CBBBA8]">
                {dbConnected
                  ? "Aucun plat du jour n'est encore sélectionné dans l'administration."
                  : "Connectez Supabase dans .env.local pour afficher le plat du jour en direct."}
              </p>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#F5EBDD]/15 bg-[#241A11]">
              <Image
                src="/images/backgrounds/hero-2.jpg"
                alt="Plat du jour préparé sur la braise"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. APERÇU DU MENU (Connecté à Supabase) */}
      <section className="relative overflow-hidden border-y border-[#F5EBDD]/15 bg-[#241A11] px-5 py-24 sm:px-10">
        <WaxPattern />
        <div className="relative z-10 mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#F5EBDD]/15 pb-8">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[#E8742C]">
                Synchronisé avec Supabase
              </p>
              <h2
                className="mt-2 font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold uppercase leading-[0.92] tracking-[-0.03em] text-[#F5EBDD]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                La Carte
              </h2>
            </div>

            <Link
              href="/menu"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#F5EBDD]/40 px-6 py-3 text-sm font-medium text-[#F5EBDD] transition-colors hover:border-[#E8742C] hover:text-[#E8742C]"
            >
              Explorer toute la carte →
            </Link>
          </div>

          {previewItems.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {previewItems.map((item) => (
                <article
                  key={item.id}
                  className={`rounded-xl border border-[#F5EBDD]/10 bg-[#1A120B]/70 p-6 ${
                    item.is_available ? "" : "opacity-60"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-lg font-medium text-[#F5EBDD]">
                      {item.name}
                    </h3>
                    <span className="text-base font-bold whitespace-nowrap text-[#E8742C]">
                      {formatFCFA(item.price_fcfa)}
                    </span>
                  </div>
                  {item.description && (
                    <p className="mt-2 text-sm text-[#CBBBA8]">
                      {item.description}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-[#CBBBA8]/80">
                      {categoryMap.get(item.category_id) ?? "Plat"}
                    </span>
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-[#2F6B3A]/40 px-2 py-0.5 text-[#F5EBDD]"
                      >
                        {tag}
                      </span>
                    ))}
                    {!item.is_available && (
                      <span className="rounded bg-[#E8742C]/25 px-2 py-0.5 text-[#E8742C]">
                        Indisponible
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-xl border border-[#F5EBDD]/15 bg-[#1A120B] p-8">
              <p className="text-base text-[#CBBBA8]">
                {dbConnected
                  ? "Votre carte est actuellement vide. Ajoutez vos premiers plats depuis l'espace Admin."
                  : "La carte s'affichera ici automatiquement dès que Supabase sera configuré dans .env.local."}
              </p>
              <Link
                href="/admin/menu"
                className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-[#E8742C] px-5 py-2.5 text-sm font-medium text-[#1A120B]"
              >
                Ouvrir l’espace Admin
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 5. INFOS PRATIQUES */}
      <section
        id="venir"
        className="mx-auto max-w-[1440px] px-5 py-24 sm:px-10"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-widest text-[#E8742C]">
              {RESTAURANT_CONFIG.city}
            </p>
            <h2
              className="mt-3 font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold uppercase leading-[0.92] tracking-[-0.03em] text-[#F5EBDD]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Venir nous voir
            </h2>
            <p className="mt-4 max-w-lg text-base text-[#CBBBA8]">
              {RESTAURANT_CONFIG.address} — {RESTAURANT_CONFIG.landmark}.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap gap-4 lg:justify-end">
            <Link
              href="/reserver"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#E8742C]/55 bg-[#E8742C]/25 px-6 py-3 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#E8742C]/40 transition-all"
            >
              Réserver
            </Link>
            <a
              href={getDirectionsUrl(settings.map_lat, settings.map_lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#F5EBDD]/40 bg-[#F5EBDD]/5 px-6 py-3 text-sm font-medium text-[#F5EBDD] backdrop-blur-md hover:border-[#E8742C] hover:bg-[#F5EBDD]/10 transition-all"
            >
              Itinéraire
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
