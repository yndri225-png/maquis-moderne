import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderDishButton } from "@/components/public/OrderModal";
import { buildWhatsAppUrl, formatFCFA, RESTAURANT_CONFIG } from "@/lib/config";
import { DEMO_MENU_ITEMS, DEMO_REVIEWS } from "@/lib/demo-menu";
import { createPublicClient } from "@/lib/supabase/public";

export const revalidate = 60;

const DAYS_LABELS: Record<number, string> = {
  1: "Lundi",
  2: "Mardi",
  3: "Mercredi",
  4: "Jeudi",
  5: "Vendredi",
  6: "Samedi",
  7: "Dimanche",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const demoDish = DEMO_MENU_ITEMS.find((d) => d.id === id);
  if (demoDish) {
    return {
      title: `${demoDish.name} — Le Maquis Moderne`,
      description: demoDish.description ?? undefined,
    };
  }

  const supabase = createPublicClient();
  if (!supabase) {
    return { title: "Détail du plat — Le Maquis Moderne" };
  }
  const { data } = await supabase
    .from("menu_items")
    .select("name, description")
    .eq("id", id)
    .maybeSingle();

  if (!data) {
    return { title: "Plat introuvable — Le Maquis Moderne" };
  }
  return {
    title: `${data.name} — Le Maquis Moderne`,
    description:
      data.description ?? "Découvrez ce plat au Maquis Moderne à Cocody.",
  };
}

export default async function DishDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const demoDish = DEMO_MENU_ITEMS.find((d) => d.id === id) ?? null;

  let dish = demoDish;
  let reviews = DEMO_REVIEWS.filter((r) => r.menu_item_id === id);
  let suggestions = DEMO_MENU_ITEMS.filter((d) => d.id !== id).slice(0, 3);
  let whatsappNumber: string = RESTAURANT_CONFIG.defaultWhatsapp;

  if (!demoDish) {
    const supabase = createPublicClient();
    if (!supabase) notFound();

    const [dishRes, reviewsRes, suggestionsRes, settingsRes] =
      await Promise.all([
        supabase
          .from("menu_items")
          .select(
            "id, category_id, name, description, price_fcfa, image_url, image_alt, is_available, is_dish_of_day, tags, available_days, spicy_level, prep_minutes, position"
          )
          .eq("id", id)
          .maybeSingle(),
        supabase
          .from("reviews")
          .select("id, author_name, rating, comment, menu_item_id, is_demo, created_at")
          .eq("menu_item_id", id)
          .eq("status", "approved")
          .order("created_at", { ascending: false }),
        supabase
          .from("menu_items")
          .select(
            "id, category_id, name, description, price_fcfa, image_url, image_alt, is_available, is_dish_of_day, tags, available_days, spicy_level, prep_minutes, position"
          )
          .neq("id", id)
          .eq("is_available", true)
          .limit(3),
        supabase
          .from("settings")
          .select("whatsapp_number")
          .eq("id", 1)
          .maybeSingle(),
      ]);

    if (!dishRes.data) notFound();
    dish = dishRes.data;
    reviews = reviewsRes.data ?? [];
    suggestions = suggestionsRes.data ?? [];
    if (settingsRes.data?.whatsapp_number) {
      whatsappNumber = settingsRes.data.whatsapp_number;
    }
  }

  if (!dish) notFound();

  const waLink = buildWhatsAppUrl(
    whatsappNumber,
    `Bonjour, je souhaite commander : ${dish.name} (${formatFCFA(dish.price_fcfa)})`
  );

  const availableDays: number[] = dish.available_days ?? [2, 3, 4, 5, 6, 7];

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 sm:py-24 bg-[#1A120B] text-[#F5EBDD]">
      <Link
        href="/menu"
        className="inline-flex min-h-[44px] items-center text-sm text-[#CBBBA8] hover:text-[#E8742C] mb-8"
      >
        ← Retour à la carte
      </Link>

      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6 relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#F5EBDD]/15 bg-[#1A120B]">
          <Image
            src={dish.image_url || "/images/dishes/kedjenou.jpg"}
            alt={dish.image_alt || dish.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain p-3"
          />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {dish.is_dish_of_day && (
              <span className="rounded-md bg-[#2F6B3A] px-3 py-1 text-xs font-medium uppercase text-[#F5EBDD]">
                Plat du jour
              </span>
            )}
            {dish.spicy_level > 0 && (
              <span className="rounded-md bg-[#E8742C]/20 px-3 py-1 text-xs text-[#E8742C]">
                {"🌶️".repeat(dish.spicy_level)} Piment {dish.spicy_level}/3
              </span>
            )}
            {(dish.tags ?? []).map((t: string) => (
              <span
                key={t}
                className="rounded-md border border-[#F5EBDD]/20 px-2.5 py-1 text-xs text-[#CBBBA8]"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#F5EBDD]/15 pb-4">
            <h1
              className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.03em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {dish.name}
            </h1>
            <span className="text-2xl font-bold text-[#E8742C]">
              {formatFCFA(dish.price_fcfa)}
            </span>
          </div>

          {dish.description && (
            <p className="text-base text-[#CBBBA8] leading-[1.6]">
              {dish.description}
            </p>
          )}

          <div className="grid gap-4 rounded-xl border border-[#F5EBDD]/15 bg-[#241A11] p-5 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#CBBBA8]/70">
                Jours de disponibilité
              </p>
              <p className="mt-1 text-[#F5EBDD]">
                {availableDays
                  .filter((d) => d !== 1)
                  .map((d) => DAYS_LABELS[d])
                  .join(", ") || "Sur commande"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#CBBBA8]/70">
                Temps de préparation indicatif
              </p>
              <p className="mt-1 text-[#F5EBDD]">
                {dish.prep_minutes
                  ? `Environ ${dish.prep_minutes} min`
                  : "Préparé à la commande"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <OrderDishButton
              dish={{
                id: dish.id,
                name: dish.name,
                price_fcfa: dish.price_fcfa,
              }}
            />
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center rounded-lg border border-[#25D366]/50 bg-[#25D366]/20 px-6 py-3 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#25D366]/35 transition-all"
            >
              Commander sur WhatsApp
            </a>
            <Link
              href="/reserver"
              className="min-h-[48px] inline-flex items-center justify-center rounded-lg border border-[#F5EBDD]/30 px-6 py-3 text-sm font-medium text-[#F5EBDD] hover:border-[#E8742C]"
            >
              Réserver une table
            </Link>
          </div>
        </div>
      </div>

      <section className="mt-16 border-t border-[#F5EBDD]/15 pt-12">
        <h2
          className="font-display text-2xl font-bold uppercase"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Avis sur ce plat ({reviews.length})
        </h2>
        {reviews.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <article
                key={r.id}
                className="rounded-xl border border-[#F5EBDD]/15 bg-[#241A11] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[#E8742C]">{"★".repeat(r.rating)}</span>
                  {r.is_demo && (
                    <span className="rounded bg-[#2F6B3A]/50 px-2 py-0.5 text-[10px] uppercase">
                      Exemple
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm text-[#F5EBDD]">« {r.comment} »</p>
                <p className="mt-3 text-xs text-[#CBBBA8]">{r.author_name}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#CBBBA8]">
            Aucun avis spécifique sur ce plat pour le moment.
          </p>
        )}
      </section>

      {suggestions.length > 0 && (
        <section className="mt-16 border-t border-[#F5EBDD]/15 pt-12">
          <h2
            className="font-display text-2xl font-bold uppercase"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Ça se marie bien avec…
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {suggestions.map((s) => (
              <Link
                key={s.id}
                href={`/menu/${s.id}`}
                className="group rounded-xl border border-[#F5EBDD]/15 bg-[#241A11] p-4 hover:border-[#E8742C] transition-colors"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#1A120B]">
                  <Image
                    src={s.image_url || "/images/dishes/kedjenou.jpg"}
                    alt={s.image_alt || s.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="font-medium text-[#F5EBDD]">{s.name}</span>
                  <span className="text-sm font-bold text-[#E8742C]">
                    {formatFCFA(s.price_fcfa)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
