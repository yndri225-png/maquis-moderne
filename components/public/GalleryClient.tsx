"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MagneticButton } from "@/components/motion/MagneticButton";

export type GalleryCategory =
  | "festivites"
  | "interieur"
  | "exterieur"
  | "cuisine"
  | "equipe"
  | "distinctions";

export type PublicGalleryImage = {
  id: string;
  category: GalleryCategory;
  title: string;
  caption: string | null;
  image_path: string;
  alt: string;
  width: number;
  height: number;
  event_name: string | null;
  event_date: string | null;
  is_featured: boolean;
  sort_order: number;
};

export type PublicAward = {
  id: string;
  title: string;
  issuer: string;
  year: number;
  description: string | null;
  image_path: string | null;
  proof_url: string | null;
  is_demo: boolean;
};

const TABS = [
  { key: "all", label: "Tout" },
  { key: "festivites", label: "Festivités" },
  { key: "interieur", label: "Intérieur" },
  { key: "exterieur", label: "Extérieur" },
  { key: "cuisine", label: "Cuisine" },
  { key: "equipe", label: "Équipe" },
  { key: "distinctions", label: "Distinctions" },
] as const;

const COURBE_EASE = [0.22, 1, 0.36, 1] as const;

export function GalleryClient({
  images,
  awards,
}: {
  images: PublicGalleryImage[];
  awards: PublicAward[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();

  const initialCat = searchParams.get("cat") ?? "all";
  const [activeTab, setActiveTab] = useState<string>(initialCat);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  function selectTab(key: string) {
    setActiveTab(key);
    const params = new URLSearchParams(searchParams.toString());
    if (key === "all") {
      params.delete("cat");
    } else {
      params.set("cat", key);
    }
    const qs = params.toString();
    router.replace(qs ? `/galerie?${qs}` : "/galerie", { scroll: false });
  }

  const filteredImages = useMemo(() => {
    if (activeTab === "all") return images;
    return images.filter((img) => img.category === activeTab);
  }, [images, activeTab]);

  // Navigation clavier dans la visionneuse (Flèches + Échap)
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredImages.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredImages.length) % filteredImages.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, filteredImages.length]);

  // Regroupement des festivités par événement ("Nos soirées")
  const eventsGrouped = useMemo(() => {
    const map = new Map<
      string,
      { eventName: string; eventDate: string | null; photos: PublicGalleryImage[] }
    >();
    for (const img of images) {
      if (img.category !== "festivites") continue;
      const key = img.event_name || img.title;
      const existing = map.get(key);
      if (existing) {
        existing.photos.push(img);
      } else {
        map.set(key, {
          eventName: key,
          eventDate: img.event_date,
          photos: [img],
        });
      }
    }
    return Array.from(map.values());
  }, [images]);

  const teamMembers = useMemo(
    () => images.filter((img) => img.category === "equipe"),
    [images]
  );

  const currentLightboxItem =
    lightboxIndex !== null ? filteredImages[lightboxIndex] : null;
  const prevItem =
    lightboxIndex !== null && filteredImages.length > 1
      ? filteredImages[
          (lightboxIndex - 1 + filteredImages.length) % filteredImages.length
        ]
      : null;
  const nextItem =
    lightboxIndex !== null && filteredImages.length > 1
      ? filteredImages[(lightboxIndex + 1) % filteredImages.length]
      : null;

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-10 space-y-20">
      {/* ====================================================================
          2. ONGLETS DE CATÉGORIES ANIMÉS (soulignement qui glisse)
          ==================================================================== */}
      <div
        role="tablist"
        aria-label="Catégories de la galerie"
        className="flex gap-2 overflow-x-auto border-b border-[#F5EBDD]/15 pb-3"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => selectTab(tab.key)}
              className={`relative min-h-[44px] whitespace-nowrap px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? "text-[#E8742C]"
                  : "text-[#CBBBA8] hover:text-[#F5EBDD]"
              }`}
            >
              {tab.label}
              {isActive && (
                <motion.span
                  layoutId="gallery-tab-underline"
                  transition={{ duration: 0.35, ease: COURBE_EASE }}
                  className="absolute inset-x-2 -bottom-3 h-[2px] bg-[#E8742C]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* ====================================================================
          3. GRILLE EN MOSAÏQUE (Masonry) avec zoom-out 1.15 -> 1 au scroll
          ==================================================================== */}
      {filteredImages.length > 0 ? (
        <section aria-label="Mosaïque de photos">
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 space-y-5">
            {filteredImages.map((img, idx) => (
              <motion.button
                key={img.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 1.08 }
                }
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.6,
                  delay: shouldReduceMotion ? 0 : (idx % 3) * 0.08,
                  ease: COURBE_EASE,
                }}
                className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] text-left cursor-pointer"
              >
                <div className="overflow-hidden">
                  <Image
                    src={img.image_path}
                    alt={img.alt}
                    width={img.width}
                    height={img.height}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-medium text-[#F5EBDD]">{img.title}</p>
                    {img.event_name && (
                      <span className="text-[11px] uppercase tracking-wider text-[#E8742C]">
                        {img.event_name}
                      </span>
                    )}
                  </div>
                  {img.caption && (
                    <p className="mt-1 text-xs text-[#CBBBA8]">{img.caption}</p>
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        </section>
      ) : (
        <p className="py-10 text-center text-sm text-[#CBBBA8]">
          Aucune photo dans cette catégorie pour le moment.
        </p>
      )}

      {/* ====================================================================
          5. SECTION "NOS SOIRÉES" (Festivités regroupées par événement)
          ==================================================================== */}
      {eventsGrouped.length > 0 && (
        <section className="space-y-8 border-t border-[#F5EBDD]/15 pt-14">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#E8742C]">
              Temps forts
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.02em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Nos{" "}
              <span
                className="italic font-normal text-[#E8742C] lowercase"
                style={{ fontFamily: "var(--font-accent)" }}
              >
                soirées
              </span>
            </h2>
          </div>

          <div className="flex gap-5 overflow-x-auto pb-4 snap-x md:grid md:grid-cols-2 lg:grid-cols-3 md:overflow-visible">
            {eventsGrouped.map((ev) => {
              const cover = ev.photos[0];
              return (
                <article
                  key={ev.eventName}
                  className="min-w-[280px] snap-start rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] overflow-hidden md:min-w-0"
                >
                  <div className="relative aspect-[16/10] w-full bg-[#1A120B]">
                    <Image
                      src={cover.image_path}
                      alt={cover.alt}
                      fill
                      sizes="(max-width: 768px) 85vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-5">
                    {ev.eventDate && (
                      <p className="text-xs uppercase tracking-wider text-[#E8742C]">
                        {new Intl.DateTimeFormat("fr-FR", {
                          timeZone: "Africa/Abidjan",
                          dateStyle: "long",
                        }).format(new Date(ev.eventDate))}
                      </p>
                    )}
                    <h3 className="mt-1 text-lg font-medium text-[#F5EBDD]">
                      {ev.eventName}
                    </h3>
                    {cover.caption && (
                      <p className="mt-1 text-sm text-[#CBBBA8]">
                        {cover.caption}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ====================================================================
          6. SECTION "L'ÉQUIPE" (Inclinaison 3D douce au survol desktop)
          ==================================================================== */}
      {teamMembers.length > 0 && (
        <section className="space-y-8 border-t border-[#F5EBDD]/15 pt-14">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#E8742C]">
              Savoir-faire & accueil
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.02em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              L’équipe
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member) => (
              <motion.article
                key={member.id}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { rotateX: 2, rotateY: -3, scale: 1.01 }
                }
                transition={{ duration: 0.4, ease: COURBE_EASE }}
                className="overflow-hidden rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11]"
              >
                <div className="relative aspect-[4/3] w-full bg-[#1A120B]">
                  <Image
                    src={member.image_path}
                    alt={member.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-medium text-[#F5EBDD]">
                    {member.title}
                  </h3>
                  {member.caption && (
                    <p className="mt-1 text-sm text-[#CBBBA8]">
                      {member.caption}
                    </p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      )}

      {/* ====================================================================
          7. SECTION "NOS DISTINCTIONS" (Masquée automatiquement si vide)
          ==================================================================== */}
      {awards.length > 0 && (
        <section className="space-y-8 border-t border-[#F5EBDD]/15 pt-14">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#E8742C]">
              Reconnaissances
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.02em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Nos{" "}
              <span
                className="italic font-normal text-[#E8742C] lowercase"
                style={{ fontFamily: "var(--font-accent)" }}
              >
                distinctions
              </span>
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {awards.map((award) => (
              <motion.article
                key={award.id}
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, rotate: -1.5, y: 20 }
                }
                whileInView={{ opacity: 1, rotate: 0, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, ease: COURBE_EASE }}
                className="flex flex-col justify-between rounded-2xl border border-[#E8742C]/35 bg-[#241A11] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-display text-4xl font-extrabold text-[#E8742C]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {award.year}
                    </span>
                    {award.is_demo && (
                      <span className="rounded bg-[#2F6B3A]/50 px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-[#F5EBDD]">
                        Exemple
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-xl font-medium text-[#F5EBDD]">
                    {award.title}
                  </h3>
                  <p className="mt-1 text-xs uppercase tracking-wider text-[#CBBBA8]">
                    {award.issuer}
                  </p>
                  {award.description && (
                    <p className="mt-3 text-sm text-[#CBBBA8]">
                      {award.description}
                    </p>
                  )}
                </div>

                {award.proof_url && (
                  <a
                    href={award.proof_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-[44px] items-center text-sm font-medium text-[#E8742C] hover:underline"
                  >
                    Voir la preuve →
                  </a>
                )}
              </motion.article>
            ))}
          </div>
        </section>
      )}

      {/* ====================================================================
          8. BAS DE PAGE
          ==================================================================== */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] p-6 sm:p-8">
        <div>
          <h3 className="text-xl font-medium text-[#F5EBDD]">
            Envie de vivre ça ?
          </h3>
          <p className="mt-1 text-sm text-[#CBBBA8]">
            Réservez votre table pour ce soir à Cocody Riviera 3.
          </p>
        </div>
        <MagneticButton>
          <Link
            href="/reserver"
            className="min-h-[48px] inline-flex items-center justify-center rounded-lg border border-[#E8742C]/55 bg-[#E8742C]/25 px-7 py-3 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#E8742C]/40 transition-all"
          >
            Réservez votre table
          </Link>
        </MagneticButton>
      </section>

      {/* ====================================================================
          4. VISIONNEUSE PLEIN ÉCRAN (Lightbox : swipe, flèches, Échap)
          ==================================================================== */}
      {currentLightboxItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentLightboxItem.title}
          onClick={() => setLightboxIndex(null)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const diff = endX - touchStartX.current;
            if (Math.abs(diff) > 45) {
              if (diff < 0) {
                setLightboxIndex((lightboxIndex + 1) % filteredImages.length);
              } else {
                setLightboxIndex(
                  (lightboxIndex - 1 + filteredImages.length) %
                    filteredImages.length
                );
              }
            }
            touchStartX.current = null;
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1A120B]/95 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl space-y-4"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#CBBBA8]">
              <span>
                {lightboxIndex + 1} / {filteredImages.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="min-h-[44px] rounded-lg border border-[#F5EBDD]/25 px-4 py-2 text-xs text-[#F5EBDD] hover:border-[#E8742C] cursor-pointer"
              >
                Fermer (Échap)
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#241A11]">
              <Image
                src={currentLightboxItem.image_path}
                alt={currentLightboxItem.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-medium text-[#F5EBDD]">
                  {currentLightboxItem.title}
                </p>
                {currentLightboxItem.caption && (
                  <p className="text-sm text-[#CBBBA8]">
                    {currentLightboxItem.caption}
                  </p>
                )}
              </div>

              {filteredImages.length > 1 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label="Image précédente"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredImages.length) %
                          filteredImages.length
                      )
                    }
                    className="min-h-[44px] rounded-lg border border-[#F5EBDD]/25 px-4 py-2 text-sm text-[#F5EBDD] hover:border-[#E8742C] cursor-pointer"
                  >
                    ← Précédent
                  </button>
                  <button
                    type="button"
                    aria-label="Image suivante"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex + 1) % filteredImages.length
                      )
                    }
                    className="min-h-[44px] rounded-lg border border-[#F5EBDD]/25 px-4 py-2 text-sm text-[#F5EBDD] hover:border-[#E8742C] cursor-pointer"
                  >
                    Suivant →
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Préchargement discret des images voisines */}
          <div className="sr-only" aria-hidden="true">
            {prevItem && (
              <Image
                src={prevItem.image_path}
                alt=""
                width={1200}
                height={800}
                loading="eager"
              />
            )}
            {nextItem && (
              <Image
                src={nextItem.image_path}
                alt=""
                width={1200}
                height={800}
                loading="eager"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
