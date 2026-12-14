"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { OrderModal, type OrderableDish } from "@/components/public/OrderModal";
import { ReviewFormModal } from "@/components/public/ReviewFormModal";
import { buildWhatsAppUrl, formatFCFA } from "@/lib/config";

export type PublicCategory = {
  id: number;
  name: string;
  slug: string;
  position: number;
};

export type PublicMenuItem = {
  id: string;
  category_id: number;
  name: string;
  description: string | null;
  price_fcfa: number;
  image_url: string | null;
  image_alt: string | null;
  is_available: boolean;
  is_dish_of_day: boolean;
  tags: string[];
  available_days: number[];
  spicy_level: number;
  prep_minutes: number | null;
  position: number;
};

export type DishRating = {
  menu_item_id: string;
  avg_rating: number;
  reviews_count: number;
};

export type PublicReview = {
  id: string;
  author_name: string;
  rating: number;
  comment: string;
  menu_item_id: string | null;
  is_demo: boolean;
  created_at: string;
};

const DAYS = [
  { iso: 1, short: "Lun", full: "Lundi", closed: true },
  { iso: 2, short: "Mar", full: "Mardi", closed: false },
  { iso: 3, short: "Mer", full: "Mercredi", closed: false },
  { iso: 4, short: "Jeu", full: "Jeudi", closed: false },
  { iso: 5, short: "Ven", full: "Vendredi", closed: false },
  { iso: 6, short: "Sam", full: "Samedi", closed: false },
  { iso: 7, short: "Dim", full: "Dimanche", closed: false },
] as const;

const TAG_FILTERS = [
  "végétarien",
  "spécialité maison",
  "best-seller",
  "nouveau",
] as const;

function formatDaysList(days: number[]): string {
  return DAYS.filter((d) => days.includes(d.iso))
    .map((d) => d.short.toLowerCase())
    .join(", ");
}

export function PublicMenuClient({
  categories,
  items,
  ratings,
  reviews,
  todayIso,
  whatsappNumber,
}: {
  categories: PublicCategory[];
  items: PublicMenuItem[];
  ratings: DishRating[];
  reviews: PublicReview[];
  todayIso: number;
  whatsappNumber: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();

  const initialDayParam = Number(searchParams.get("jour"));
  const initialCat = searchParams.get("cat") ?? "all";

  // Génère les 14 prochains jours (2 semaines) en commençant toujours par le jour J (heure d'Abidjan)
  const twoWeekDays = useMemo(() => {
    const nowAbidjan = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Africa/Abidjan" })
    );
    const list: {
      index: number;
      dateKey: string;
      iso: number;
      short: string;
      dateNum: string;
      isToday: boolean;
      closed: boolean;
    }[] = [];

    for (let offset = 0; offset < 14; offset++) {
      const d = new Date(nowAbidjan);
      d.setDate(nowAbidjan.getDate() + offset);
      const jsDay = d.getDay(); // 0=Dim..6=Sam
      const iso = jsDay === 0 ? 7 : jsDay;
      const dayMeta = DAYS.find((x) => x.iso === iso) ?? DAYS[0];
      const dd = String(d.getDate()).padStart(2, "0");
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      list.push({
        index: offset,
        dateKey: `${d.getFullYear()}-${mm}-${dd}`,
        iso,
        short: dayMeta.short,
        dateNum: `${dd}/${mm}`,
        isToday: offset === 0,
        closed: dayMeta.closed,
      });
    }
    return list;
  }, []);

  const initialIndex = useMemo(() => {
    if (initialDayParam >= 1 && initialDayParam <= 7) {
      const idx = twoWeekDays.findIndex((d) => d.iso === initialDayParam);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  }, [initialDayParam, twoWeekDays]);

  const [selectedDateIndex, setSelectedDateIndex] =
    useState<number>(initialIndex);
  const selectedDay = twoWeekDays[selectedDateIndex]?.iso ?? todayIso;
  const [selectedCat, setSelectedCat] = useState<string>(initialCat);
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [selectedSpicy, setSelectedSpicy] = useState<number | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeStickyCat, setActiveStickyCat] = useState<string>(
    categories[0]?.slug ?? ""
  );
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [orderingItem, setOrderingItem] = useState<OrderableDish | null>(null);
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const [isTranslating, setIsTranslating] = useState(false);
  const [enTranslations, setEnTranslations] = useState<{
    categories: Record<string, string>;
    items: Record<string, { name: string; description: string }>;
  } | null>(null);

  async function handleSwitchLang(target: "fr" | "en") {
    if (target === "fr") {
      setLang("fr");
      return;
    }
    if (enTranslations) {
      setLang("en");
      return;
    }
    setIsTranslating(true);
    try {
      const res = await fetch("/api/translate-menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categories: categories.map((c) => ({ id: c.id, name: c.name })),
          items: items.map((i) => ({
            id: i.id,
            name: i.name,
            description: i.description,
          })),
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          categories: Record<string, string>;
          items: Record<string, { name: string; description: string }>;
        };
        setEnTranslations(data);
        setLang("en");
      }
    } catch {
      // Reste en français si erreur réseau
    } finally {
      setIsTranslating(false);
    }
  }

  const getCategoryName = (cat: PublicCategory) =>
    lang === "en" ? (enTranslations?.categories[String(cat.id)] ?? cat.name) : cat.name;
  const getItemName = (item: PublicMenuItem) =>
    lang === "en" ? (enTranslations?.items[item.id]?.name ?? item.name) : item.name;
  const getItemDescription = (item: PublicMenuItem) =>
    lang === "en"
      ? (enTranslations?.items[item.id]?.description ?? item.description)
      : item.description;

  const ratingMap = useMemo(
    () => new Map(ratings.map((r) => [r.menu_item_id, r])),
    [ratings]
  );

  // Synchronise ?jour=...&cat=... dans l'URL sans recharger la page
  function updateUrlParams(nextDay: number, nextCat: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("jour", String(nextDay));
    if (nextCat === "all") {
      params.delete("cat");
    } else {
      params.set("cat", nextCat);
    }
    router.replace(`/menu?${params.toString()}`, { scroll: false });
  }

  // Observe les sections de catégories pour mettre en évidence la barre sticky
  useEffect(() => {
    const sections = categories
      .map((c) => document.getElementById(`cat-${c.slug}`))
      .filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveStickyCat(entry.target.id.replace("cat-", ""));
          }
        }
      },
      { rootMargin: "-25% 0px -65% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [categories]);

  const dishOfDay = items.find((i) => i.is_dish_of_day) ?? null;
  const todayObj = DAYS.find((d) => d.iso === todayIso) ?? DAYS[1];
  const todayDishesCount = items.filter(
    (i) => i.is_available && i.available_days.includes(todayIso)
  ).length;

  // Filtrage combiné (catégorie, tag, piment, recherche texte)
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCat !== "all") {
        const catObj = categories.find((c) => c.slug === selectedCat);
        if (catObj && item.category_id !== catObj.id) return false;
      }
      if (selectedTag !== "all") {
        const normalizedTags = item.tags.map((t) => t.toLowerCase());
        if (!normalizedTags.includes(selectedTag.toLowerCase())) return false;
      }
      if (selectedSpicy !== "all" && item.spicy_level !== selectedSpicy) {
        return false;
      }
      if (q.length > 0) {
        const hay = `${item.name} ${item.description ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, categories, selectedCat, selectedTag, selectedSpicy, searchQuery]);

  // Statistiques globales des avis approuvés
  const reviewStats = useMemo(() => {
    if (reviews.length === 0) {
      return { avg: 0, total: 0, counts: [0, 0, 0, 0, 0] };
    }
    const counts = [0, 0, 0, 0, 0];
    let sum = 0;
    for (const r of reviews) {
      sum += r.rating;
      if (r.rating >= 1 && r.rating <= 5) counts[r.rating - 1] += 1;
    }
    return {
      avg: Number((sum / reviews.length).toFixed(1)),
      total: reviews.length,
      counts,
    };
  }, [reviews]);

  const generalWhatsApp = buildWhatsAppUrl(
    whatsappNumber,
    "Bonjour Le Maquis Moderne, je souhaite commander ou réserver."
  );

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-10 space-y-16">
      {/* ====================================================================
          2. BANDEAU "DISPONIBLE AUJOURD'HUI" (heure Africa/Abidjan)
          ==================================================================== */}
      <section className="rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-md bg-[#2F6B3A] px-3 py-1 text-xs font-medium uppercase tracking-wider text-[#F5EBDD]">
              {todayObj.closed
                ? `${todayObj.full} · Restaurant fermé`
                : `Disponible aujourd’hui (${todayObj.full}) · ${todayDishesCount} plats`}
            </span>
            {dishOfDay ? (
              <div className="mt-4">
                <p className="text-xs uppercase tracking-widest text-[#E8742C]">
                  ★ Plat du jour
                </p>
                <div className="mt-1 flex flex-wrap items-baseline gap-4">
                  <h2
                    className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em] text-[#F5EBDD]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {dishOfDay.name}
                  </h2>
                  <span className="text-lg font-bold text-[#E8742C]">
                    {formatFCFA(dishOfDay.price_fcfa)}
                  </span>
                </div>
                {dishOfDay.description && (
                  <p className="mt-1.5 max-w-2xl text-sm text-[#CBBBA8]">
                    {dishOfDay.description}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#CBBBA8]">
                Consultez nos plats du jour selon le marché d’Abidjan.
              </p>
            )}
          </div>

          {dishOfDay && (
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/menu/${dishOfDay.id}`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#F5EBDD]/30 px-5 py-2.5 text-sm font-medium text-[#F5EBDD] hover:border-[#E8742C] hover:text-[#E8742C] transition-colors"
              >
                Voir le plat
              </Link>
              <a
                href={buildWhatsAppUrl(
                  whatsappNumber,
                  `Bonjour, je souhaite commander : ${dishOfDay.name} (${formatFCFA(dishOfDay.price_fcfa)})`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#25D366]/50 bg-[#25D366]/20 px-5 py-2.5 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#25D366]/35 transition-all"
              >
                Commander sur WhatsApp
              </a>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          3. SÉLECTEUR DE JOUR + FILTRES (gardés dans l'URL)
          ==================================================================== */}
      <section className="space-y-6">
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-widest text-[#CBBBA8]">
              {lang === "en"
                ? "Choose a day (next 2 weeks — starting today)"
                : "Choisir un jour (sur 2 semaines — à partir d'aujourd'hui)"}
            </p>
            {/* Sélecteur de langue FR / EN avec traduction API automatique */}
            <div className="inline-flex items-center gap-1 rounded-full border border-[#F5EBDD]/20 bg-[#241A11] p-1">
              <button
                type="button"
                onClick={() => handleSwitchLang("fr")}
                className={`min-h-[32px] rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  lang === "fr"
                    ? "bg-[#E8742C] text-[#1A120B]"
                    : "text-[#CBBBA8] hover:text-[#F5EBDD]"
                }`}
              >
                🇫🇷 FR
              </button>
              <button
                type="button"
                disabled={isTranslating}
                onClick={() => handleSwitchLang("en")}
                className={`min-h-[32px] rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                  lang === "en"
                    ? "bg-[#E8742C] text-[#1A120B]"
                    : "text-[#CBBBA8] hover:text-[#F5EBDD]"
                }`}
              >
                {isTranslating ? "Traduction…" : "🇬🇧 EN"}
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {twoWeekDays.map((day) => {
              const isSelected = selectedDateIndex === day.index;
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => {
                    setSelectedDateIndex(day.index);
                    updateUrlParams(day.iso, selectedCat);
                  }}
                  className={`min-h-[48px] rounded-xl border px-3.5 py-2 text-left transition-colors cursor-pointer ${
                    day.closed
                      ? isSelected
                        ? "border-[#E8742C]/60 bg-[#241A11] text-[#CBBBA8]"
                        : "border-[#F5EBDD]/10 bg-[#1A120B] text-[#CBBBA8]/45"
                      : isSelected
                        ? "border-[#E8742C] bg-[#E8742C] text-[#1A120B]"
                        : "border-[#F5EBDD]/20 bg-[#241A11] text-[#F5EBDD] hover:border-[#E8742C]"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-sm font-semibold">
                    <span>{day.short}</span>
                    <span className="text-xs opacity-75">{day.dateNum}</span>
                  </div>
                  {day.isToday && (
                    <span
                      className={`block text-[10px] font-bold uppercase tracking-wider ${
                        isSelected ? "text-[#1A120B]/80" : "text-[#E8742C]"
                      }`}
                    >
                      Aujourd&apos;hui
                    </span>
                  )}
                  {!day.isToday && day.closed && (
                    <span className="block text-[10px] opacity-75">Fermé</span>
                  )}
                </button>
              );
            })}
          </div>
          {selectedDay === 1 && (
            <p className="mt-3 text-sm text-[#E8742C]">
              Le Maquis Moderne est fermé le lundi pour le repos de l’équipe et
              les courses au marché. Voici toutefois l’ensemble de la carte :
            </p>
          )}
        </div>

        {/* Barre de filtres combinés */}
        <div className="grid gap-4 rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="menu-search" className="sr-only">
              Rechercher un plat
            </label>
            <input
              id="menu-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un plat (attiéké, carpe…)"
              className="w-full min-h-[44px] rounded-lg border border-[#F5EBDD]/20 bg-[#1A120B] px-3.5 py-2 text-sm text-[#F5EBDD] placeholder:text-[#CBBBA8]/50 focus:border-[#E8742C] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="menu-cat" className="sr-only">
              Catégorie
            </label>
            <select
              id="menu-cat"
              value={selectedCat}
              onChange={(e) => {
                setSelectedCat(e.target.value);
                updateUrlParams(selectedDay, e.target.value);
              }}
              className="w-full min-h-[44px] rounded-lg border border-[#F5EBDD]/20 bg-[#1A120B] px-3.5 py-2 text-sm text-[#F5EBDD] focus:border-[#E8742C] focus:outline-none"
            >
              <option value="all">Toutes les catégories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="menu-tag" className="sr-only">
              Étiquette
            </label>
            <select
              id="menu-tag"
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-[#F5EBDD]/20 bg-[#1A120B] px-3.5 py-2 text-sm text-[#F5EBDD] focus:border-[#E8742C] focus:outline-none"
            >
              <option value="all">Toutes les envies</option>
              {TAG_FILTERS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="menu-spicy" className="sr-only">
              Niveau de piment
            </label>
            <select
              id="menu-spicy"
              value={String(selectedSpicy)}
              onChange={(e) =>
                setSelectedSpicy(
                  e.target.value === "all" ? "all" : Number(e.target.value)
                )
              }
              className="w-full min-h-[44px] rounded-lg border border-[#F5EBDD]/20 bg-[#1A120B] px-3.5 py-2 text-sm text-[#F5EBDD] focus:border-[#E8742C] focus:outline-none"
            >
              <option value="all">Tous niveaux de piment</option>
              <option value="0">Sans piment</option>
              <option value="1">🌶️ Doux</option>
              <option value="2">🌶️🌶️ Moyen</option>
              <option value="3">🌶️🌶️🌶️ Fort</option>
            </select>
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. NAVIGATION COLLANTE PAR CATÉGORIE (sticky)
          ==================================================================== */}
      <nav
        aria-label="Catégories du menu"
        className="sticky top-0 z-20 -mx-5 bg-[#1A120B]/95 px-5 py-3 backdrop-blur-md border-y border-[#F5EBDD]/15 sm:-mx-10 sm:px-10"
      >
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const isActive = activeStickyCat === cat.slug;
            return (
              <a
                key={cat.id}
                href={`#cat-${cat.slug}`}
                className={`min-h-[44px] inline-flex items-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#E8742C] text-[#1A120B]"
                    : "bg-[#241A11] text-[#CBBBA8] hover:text-[#F5EBDD]"
                }`}
              >
                {getCategoryName(cat)}
              </a>
            );
          })}
        </div>
      </nav>

      {/* ====================================================================
          6. LISTE DES PLATS GROUPÉS PAR CATÉGORIE
          ==================================================================== */}
      <div className="space-y-16">
        {categories.map((category) => {
          const catItems = filteredItems.filter(
            (item) => item.category_id === category.id
          );
          if (catItems.length === 0) return null;

          // Trie pour mettre d'abord les plats disponibles le jour sélectionné
          const sortedCatItems = [...catItems].sort((a, b) => {
            const aOk = a.is_available && a.available_days.includes(selectedDay);
            const bOk = b.is_available && b.available_days.includes(selectedDay);
            if (aOk === bOk) return 0;
            return aOk ? -1 : 1;
          });

          return (
            <section
              key={category.id}
              id={`cat-${category.slug}`}
              className="scroll-mt-24"
            >
              <h2
                className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.02em] text-[#F5EBDD] border-b border-[#F5EBDD]/15 pb-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {getCategoryName(category)}
              </h2>

              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {sortedCatItems.map((item) => {
                  const availableOnSelectedDay =
                    item.is_available &&
                    item.available_days.includes(selectedDay);
                  const rating = ratingMap.get(item.id);
                  const waLink = buildWhatsAppUrl(
                    whatsappNumber,
                    `Bonjour, je souhaite commander : ${item.name} (${formatFCFA(item.price_fcfa)})`
                  );

                  return (
                    <motion.article
                      key={item.id}
                      layout={!shouldReduceMotion}
                      transition={{
                        duration: 0.4,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`group flex flex-col overflow-hidden rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] ${
                        availableOnSelectedDay ? "" : "opacity-60"
                      }`}
                    >
                      {/* Photo 4:3 : plat entier visible dans son assiette */}
                      <Link
                        href={`/menu/${item.id}`}
                        className="relative aspect-[4/3] w-full overflow-hidden bg-[#1A120B]"
                      >
                        <Image
                          src={
                            item.image_url || "/images/backgrounds/hero-1.jpg"
                          }
                          alt={item.image_alt || item.name}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-contain p-2 transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                        {!availableOnSelectedDay && (
                          <div className="absolute inset-0 flex items-center justify-center bg-[#1A120B]/70 p-4 text-center">
                            <span className="rounded-lg bg-[#1A120B]/90 px-3 py-1.5 text-xs font-medium text-[#F5EBDD] border border-[#F5EBDD]/20">
                              {!item.is_available
                                ? "Momentanément indisponible"
                                : `Disponible : ${formatDaysList(item.available_days)}`}
                            </span>
                          </div>
                        )}
                      </Link>

                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-start justify-between gap-3">
                          <Link
                            href={`/menu/${item.id}`}
                            className="text-lg font-medium text-[#F5EBDD] hover:text-[#E8742C] transition-colors"
                          >
                            {getItemName(item)}
                          </Link>
                          <span className="text-base font-bold whitespace-nowrap text-[#E8742C]">
                            {formatFCFA(item.price_fcfa)}
                          </span>
                        </div>

                        {getItemDescription(item) && (
                          <p className="mt-2 text-sm text-[#CBBBA8] line-clamp-2">
                            {getItemDescription(item)}
                          </p>
                        )}

                        {/* Badges tags + niveau de piment */}
                        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                          {item.spicy_level > 0 && (
                            <span
                              className="rounded bg-[#E8742C]/20 px-2 py-0.5 text-[#E8742C]"
                              title={`Niveau de piment : ${item.spicy_level}/3`}
                            >
                              {"🌶️".repeat(item.spicy_level)}
                            </span>
                          )}
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded bg-[#2F6B3A]/45 px-2 py-0.5 text-[#F5EBDD]"
                            >
                              {tag}
                            </span>
                          ))}
                          {rating && (
                            <span className="ml-auto text-xs font-medium text-[#F5EBDD]">
                              ⭐ {rating.avg_rating} ({rating.reviews_count})
                            </span>
                          )}
                        </div>

                        {/* 7 petites pastilles de disponibilité */}
                        <div
                          className="mt-4 flex items-center gap-1.5"
                          aria-label={`Disponible : ${formatDaysList(item.available_days)}`}
                        >
                          {DAYS.map((d) => {
                            const ok =
                              !d.closed &&
                              item.available_days.includes(d.iso);
                            return (
                              <span
                                key={d.iso}
                                title={d.full}
                                className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-medium ${
                                  ok
                                    ? "bg-[#2F6B3A] text-[#F5EBDD]"
                                    : "bg-[#1A120B] text-[#CBBBA8]/35"
                                }`}
                              >
                                {d.short.slice(0, 1)}
                              </span>
                            );
                          })}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2 pt-3 border-t border-[#F5EBDD]/10">
                          <button
                            type="button"
                            onClick={() =>
                              setOrderingItem({
                                id: item.id,
                                name: item.name,
                                price_fcfa: item.price_fcfa,
                              })
                            }
                            className="flex-1 min-w-[130px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#E8742C]/60 bg-[#E8742C]/25 px-3 py-2 text-xs font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#E8742C]/40 transition-all"
                          >
                            Commander sur le site
                          </button>
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#25D366]/50 bg-[#25D366]/20 px-3 py-2 text-xs font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#25D366]/35 transition-all"
                          >
                            Via WhatsApp
                          </a>
                          <Link
                            href={`/menu/${item.id}`}
                            className="min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#F5EBDD]/25 px-3 py-2 text-xs font-medium text-[#F5EBDD] hover:border-[#E8742C] transition-colors"
                          >
                            Détails
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </section>
          );
        })}

        {filteredItems.length === 0 && (
          <p className="py-12 text-center text-base text-[#CBBBA8]">
            Aucun plat ne correspond à votre recherche.
          </p>
        )}
      </div>

      {/* ====================================================================
          8. SPÉCIALITÉS DE LA SEMAINE (Lundi -> Dimanche, carrousel mobile)
          ==================================================================== */}
      <section className="space-y-6 border-t border-[#F5EBDD]/15 pt-14">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#E8742C]">
            Semainier gourmand
          </p>
          <h2
            className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.02em]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Spécialités de la{" "}
            <span
              className="italic font-normal text-[#E8742C] lowercase"
              style={{ fontFamily: "var(--font-accent)" }}
            >
              semaine
            </span>
          </h2>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-3 snap-x md:grid md:grid-cols-7 md:overflow-visible">
          {DAYS.map((day) => {
            const dayDishes = day.closed
              ? []
              : items
                  .filter(
                    (i) => i.is_available && i.available_days.includes(day.iso)
                  )
                  .slice(0, 3);

            return (
              <div
                key={day.iso}
                className="min-w-[200px] snap-start rounded-xl border border-[#F5EBDD]/15 bg-[#241A11] p-4 md:min-w-0"
              >
                <p className="text-sm font-bold uppercase text-[#E8742C]">
                  {day.full}
                </p>
                {day.closed ? (
                  <p className="mt-3 text-xs text-[#CBBBA8]/60">
                    Fermé (repos hebdomadaire)
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2 text-xs text-[#F5EBDD]">
                    {dayDishes.map((d) => (
                      <li key={d.id} className="leading-snug">
                        • {d.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          9. SECTION "ILS ONT GOÛTÉ" (Avis approuvés + Modération + Marquee)
          ==================================================================== */}
      <section className="space-y-8 border-t border-[#F5EBDD]/15 pt-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#E8742C]">
              Avis vérifiés
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.02em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Ils ont{" "}
              <span
                className="italic font-normal text-[#E8742C] lowercase"
                style={{ fontFamily: "var(--font-accent)" }}
              >
                goûté
              </span>
            </h2>
          </div>

          <MagneticButton>
            <button
              type="button"
              onClick={() => setShowReviewModal(true)}
              className="min-h-[48px] rounded-lg bg-[#E8742C] px-6 py-3 text-sm font-medium text-[#1A120B] hover:bg-[#f28744] cursor-pointer"
            >
              Laisser un avis
            </button>
          </MagneticButton>
        </div>

        {/* Moyenne globale + répartition 5★ -> 1★ */}
        {reviewStats.total > 0 && (
          <div className="grid gap-8 rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] p-6 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-4 text-center sm:text-left">
              <p className="text-5xl font-bold text-[#F5EBDD]">
                {reviewStats.avg}
                <span className="text-2xl text-[#CBBBA8]">/5</span>
              </p>
              <p className="mt-1 text-sm text-[#E8742C]">★★★★★</p>
              <p className="mt-1 text-xs text-[#CBBBA8]">
                Basé sur {reviewStats.total} avis publiés
              </p>
            </div>

            <div className="sm:col-span-8 space-y-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = reviewStats.counts[star - 1];
                const pct =
                  reviewStats.total > 0
                    ? Math.round((count / reviewStats.total) * 100)
                    : 0;
                return (
                  <div key={star} className="flex items-center gap-3 text-xs">
                    <span className="w-8 text-[#CBBBA8]">{star} ★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#1A120B]">
                      <div
                        className="h-full bg-[#E8742C]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-[#CBBBA8]">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Marquee des avis approuvés (pause au survol) */}
        {reviews.length > 0 ? (
          <div className="overflow-hidden -mx-5 sm:-mx-10 py-2">
            <div className="animate-maquis-marquee gap-6 px-5">
              {[...reviews, ...reviews].map((rev, idx) => (
                <article
                  key={`${rev.id}-${idx}`}
                  className="w-[300px] sm:w-[360px] shrink-0 rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] p-6 mx-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm text-[#E8742C]">
                      {"★".repeat(rev.rating)}
                    </span>
                    {rev.is_demo && (
                      <span className="rounded bg-[#2F6B3A]/50 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#F5EBDD]">
                        Exemple
                      </span>
                    )}
                  </div>
                  <p className="mt-4 text-sm text-[#F5EBDD] leading-relaxed">
                    « {rev.comment} »
                  </p>
                  <p className="mt-4 text-xs font-medium text-[#CBBBA8]">
                    {rev.author_name}
                  </p>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#CBBBA8]">
            Soyez le premier à laisser un avis sur nos plats !
          </p>
        )}
      </section>

      {/* ====================================================================
          10. BAS DE PAGE MENU
          ==================================================================== */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] p-6 sm:p-8">
        <div>
          <h3 className="text-xl font-medium text-[#F5EBDD]">
            Prêt à passer à table ?
          </h3>
          <p className="mt-1 text-sm text-[#CBBBA8]">
            Réservez votre table en ligne ou commandez directement sur WhatsApp.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/reserver"
            className="min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#E8742C]/55 bg-[#E8742C]/25 px-6 py-3 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#E8742C]/40 transition-all"
          >
            Réserver une table
          </Link>
          <a
            href={generalWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#25D366]/50 bg-[#25D366]/20 px-6 py-3 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#25D366]/35 transition-all"
          >
            Commander sur WhatsApp
          </a>
        </div>
      </section>

      {showReviewModal && (
        <ReviewFormModal
          dishes={items.map((i) => ({ id: i.id, name: i.name }))}
          onClose={() => setShowReviewModal(false)}
        />
      )}
      {orderingItem && (
        <OrderModal
          dish={orderingItem}
          onClose={() => setOrderingItem(null)}
        />
      )}
    </div>
  );
}
