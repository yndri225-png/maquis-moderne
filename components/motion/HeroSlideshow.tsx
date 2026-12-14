"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { HERO_SLIDES } from "@/lib/backgrounds";

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// RÉGLAGES MODIFIABLES DU DIAPORAMA HERO
// ============================================================================
const SLIDE_DURATION_MS = 7000;        // Durée d'affichage par image (7 s)
const REDUCED_SLIDE_DURATION_MS = 10000; // Durée en mode prefers-reduced-motion (10 s)
const TRANSITION_DURATION_S = 1.2;     // Durée du fondu enchaîné + flou (1.2 s)
const KEN_BURNS_SCALE = 1.12;          // Intensité du zoom Ken Burns (1 -> 1.12)
const SCROLL_PARALLAX_SPEED = 0.4;     // Vitesse de parallaxe au scroll sur desktop
const MOUSE_PARALLAX_MAX_PX = 14;      // Amplitude max à la souris (10 à 15 px)
const COURBE_EASE = [0.22, 1, 0.36, 1] as const;

type NetworkInfo = {
  saveData?: boolean;
  effectiveType?: string;
};

export function HeroSlideshow({
  whatsappReserveUrl,
  landmark,
  city,
}: {
  whatsappReserveUrl: string;
  landmark: string;
  city: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollLayerRef = useRef<HTMLDivElement>(null);
  const mouseLayerRef = useRef<HTMLDivElement>(null);
  const darkenOverlayRef = useRef<HTMLDivElement>(null);

  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isStaticNetwork, setIsStaticNetwork] = useState(false);

  // 1. Détection connexion lente (2g/3g) ou économiseur de données (saveData)
  // Dans ce cas, on affiche une seule image fixe pour économiser la data.
  useEffect(() => {
    const nav = navigator as Navigator & { connection?: NetworkInfo };
    const conn = nav.connection;
    if (
      conn?.saveData ||
      conn?.effectiveType === "2g" ||
      conn?.effectiveType === "3g"
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsStaticNetwork(true);
    }
  }, []);

  // 2. Pause automatique quand l'onglet n'est plus visible (économie batterie/CPU)
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsPaused(document.visibilityState !== "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // 3. Avancement automatique du diaporama
  useEffect(() => {
    if (isStaticNetwork || isPaused) return;

    const delay = shouldReduceMotion
      ? REDUCED_SLIDE_DURATION_MS
      : SLIDE_DURATION_MS;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, delay);

    return () => window.clearInterval(timer);
  }, [isStaticNetwork, isPaused, shouldReduceMotion]);

  // 4. Parallaxe au scroll (GSAP ScrollTrigger scrub) :
  // L'image monte plus lentement que le texte (vitesse 0.4, réduite de moitié sur mobile),
  // zoome légèrement et s'assombrit progressivement.
  useEffect(() => {
    if (shouldReduceMotion || !sectionRef.current || !scrollLayerRef.current) {
      return;
    }

    const isMobile = window.innerWidth < 768;
    const speed = isMobile ? SCROLL_PARALLAX_SPEED / 2 : SCROLL_PARALLAX_SPEED;

    const ctx = gsap.context(() => {
      gsap.to(scrollLayerRef.current, {
        yPercent: speed * 30,
        scale: 1.06,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      if (darkenOverlayRef.current) {
        gsap.to(darkenOverlayRef.current, {
          opacity: 0.75,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [shouldReduceMotion]);

  // 5. Parallaxe à la souris sur desktop uniquement (amorti lerp 60 fps)
  useEffect(() => {
    if (shouldReduceMotion || isStaticNetwork) return;
    const isDesktopPointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!isDesktopPointer || window.innerWidth < 768) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      // Position normalisée entre -1 et +1, inversée pour aller à l'opposé du curseur
      const normX = (e.clientX / window.innerWidth - 0.5) * -2;
      const normY = (e.clientY / window.innerHeight - 0.5) * -2;
      targetX = normX * MOUSE_PARALLAX_MAX_PX;
      targetY = normY * MOUSE_PARALLAX_MAX_PX;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      if (mouseLayerRef.current) {
        mouseLayerRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, [shouldReduceMotion, isStaticNetwork]);

  const currentSlide = HERO_SLIDES[activeIndex];
  const nextIndex = (activeIndex + 1) % HERO_SLIDES.length;
  const nextSlide = HERO_SLIDES[nextIndex];

  const headlineWords = [
    { text: "Le", italic: false },
    { text: "goût", italic: false },
    { text: "d’ici,", italic: true },
    { text: "braisé", italic: false },
    { text: "moderne.", italic: false },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#1A120B] px-5 pt-28 pb-10 text-[#F5EBDD] sm:px-10"
    >
      {/* ====================================================================
          COUCHE FOND : Parallaxe scroll + Parallaxe souris + Diaporama
          ==================================================================== */}
      <div
        ref={scrollLayerRef}
        className="pointer-events-none absolute inset-[-4%] will-change-transform"
      >
        <div
          ref={mouseLayerRef}
          className="relative h-full w-full will-change-transform"
        >
          {/* Mode connexion lente / saveData : une seule image fixe en priorité */}
          {isStaticNetwork ? (
            <Image
              src={HERO_SLIDES[0].src}
              alt={HERO_SLIDES[0].alt}
              fill
              priority
              sizes="100vw"
              placeholder="blur"
              blurDataURL={HERO_SLIDES[0].blurDataURL}
              className="object-cover"
            />
          ) : (
            <AnimatePresence mode="sync">
              <motion.div
                key={currentSlide.id}
                // Fondu enchaîné + flou entrant (désactivés si prefers-reduced-motion)
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        scale: 1,
                        x: "0%",
                        y: "0%",
                        filter: "blur(8px)",
                      }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : {
                        opacity: 1,
                        scale: KEN_BURNS_SCALE,
                        x: currentSlide.panX,
                        y: currentSlide.panY,
                        filter: "blur(0px)",
                      }
                }
                exit={{ opacity: 0 }}
                transition={{
                  opacity: {
                    duration: TRANSITION_DURATION_S,
                    ease: COURBE_EASE,
                  },
                  filter: {
                    duration: TRANSITION_DURATION_S,
                    ease: COURBE_EASE,
                  },
                  scale: {
                    duration: SLIDE_DURATION_MS / 1000,
                    ease: "linear",
                  },
                  x: { duration: SLIDE_DURATION_MS / 1000, ease: "linear" },
                  y: { duration: SLIDE_DURATION_MS / 1000, ease: "linear" },
                }}
                className="absolute inset-0 will-change-transform"
              >
                <Image
                  src={currentSlide.src}
                  alt={currentSlide.alt}
                  fill
                  priority={activeIndex === 0}
                  sizes="100vw"
                  placeholder="blur"
                  blurDataURL={currentSlide.blurDataURL}
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
          )}

          {/* Préchargement discret de la diapositive suivante juste avant son tour */}
          {!isStaticNetwork && (
            <div className="sr-only" aria-hidden="true">
              <Image
                src={nextSlide.src}
                alt=""
                width={1920}
                height={1080}
                loading="eager"
              />
            </div>
          )}
        </div>
      </div>

      {/* Dégradé sombre de bas en haut (#1A120B à 85 % -> transparent) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A120B]/85 via-[#1A120B]/40 to-[#1A120B]/55"
      />

      {/* Voile d'assombrissement progressif au scroll */}
      <div
        ref={darkenOverlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#1A120B] opacity-0"
      />

      {/* Grain de film très léger (texture SVG noise, opacité 6 %) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06]"
      >
        <filter id="hero-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#hero-film-grain)" />
      </svg>

      {/* ====================================================================
          CONTENU DU HERO (Au-dessus des calques visuels)
          ==================================================================== */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 text-xs font-medium uppercase tracking-widest text-[#F5EBDD]/80">
        <span>{city}</span>
        <span>Cuisine Ivoirienne</span>
      </div>

      <div className="relative z-10 mx-auto my-auto w-full max-w-[1440px] py-10 text-center">
        {/* Titre géant centré, révélé mot par mot (masque de bas en haut) */}
        <h1
          className="font-display font-extrabold uppercase text-[#F5EBDD] leading-[0.9] tracking-[-0.03em] text-center"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(3rem, 10vw, 9rem)",
          }}
        >
          {headlineWords.map((word, idx) => (
            <span
              key={word.text}
              className="inline-block overflow-hidden align-bottom mr-[0.22em]"
            >
              <motion.span
                initial={
                  shouldReduceMotion ? { opacity: 0 } : { y: "110%", opacity: 0 }
                }
                animate={{ y: "0%", opacity: 1 }}
                transition={{
                  duration: shouldReduceMotion ? 0.2 : 0.45,
                  delay: shouldReduceMotion ? 0 : idx * 0.04,
                  ease: COURBE_EASE,
                }}
                className={`inline-block ${
                  word.italic
                    ? "italic font-normal text-[#E8742C] lowercase"
                    : ""
                }`}
                style={
                  word.italic ? { fontFamily: "var(--font-accent)" } : undefined
                }
              >
                {word.text}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12, ease: COURBE_EASE }}
          className="mx-auto mt-6 max-w-xl text-base sm:text-lg text-[#F5EBDD]/90 leading-[1.6] text-center"
        >
          Le Maquis Moderne — Braise nocturne, kedjenou en canari et accueil
          chaleureux à Cocody Riviera 3.
        </motion.p>

        {/* 2 Boutons d'action principaux centrés */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18, ease: COURBE_EASE }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <MagneticButton>
            <Link
              href="/reserver"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#E8742C]/55 bg-[#E8742C]/25 px-7 py-3.5 text-base font-semibold text-[#F5EBDD] backdrop-blur-md transition-all duration-300 hover:bg-[#E8742C]/40 hover:border-[#E8742C]/85"
            >
              Réserver une table
            </Link>
          </MagneticButton>

          <MagneticButton>
            <a
              href={whatsappReserveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#25D366]/50 bg-[#25D366]/20 px-7 py-3.5 text-base font-semibold text-[#F5EBDD] backdrop-blur-md transition-all duration-300 hover:bg-[#25D366]/35 hover:border-[#25D366]/80"
            >
              Écrire sur WhatsApp
            </a>
          </MagneticButton>
        </motion.div>
      </div>

      {/* ====================================================================
          BARRES DE PROGRESSION CLIQUABLES + REPÈRE
          ==================================================================== */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs uppercase tracking-wider text-[#CBBBA8]">
          {landmark}
        </p>

        {!isStaticNetwork && (
          <div
            role="tablist"
            aria-label="Choisir l'image de fond du diaporama"
            className="flex items-center gap-2"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Image ${idx + 1} sur ${HERO_SLIDES.length} : ${slide.alt}`}
                  onClick={() => setActiveIndex(idx)}
                  className="group relative h-6 w-10 sm:w-14 flex items-center cursor-pointer focus:outline-none"
                >
                  <span className="block h-[3px] w-full overflow-hidden rounded-full bg-[#F5EBDD]/25">
                    {isCurrent && (
                      <motion.span
                        key={`${activeIndex}-${isPaused}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: isPaused ? 0 : 1 }}
                        transition={{
                          duration: shouldReduceMotion
                            ? REDUCED_SLIDE_DURATION_MS / 1000
                            : SLIDE_DURATION_MS / 1000,
                          ease: "linear",
                        }}
                        style={{ transformOrigin: "left" }}
                        className="block h-full w-full bg-[#E8742C]"
                      />
                    )}
                    {idx < activeIndex && (
                      <span className="block h-full w-full bg-[#F5EBDD]/70" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
