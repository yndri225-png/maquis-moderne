"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PageHeroEffect } from "@/lib/backgrounds";

gsap.registerPlugin(ScrollTrigger);

const COURBE_EASE = [0.22, 1, 0.36, 1] as const;

type PageHeroProps = {
  image: string;
  alt: string;
  blurDataURL?: string;
  title: string;
  /** Mot optionnel mis en italique Fraunces orange braise */
  italicWord?: string;
  subtitle?: string;
  effect?: PageHeroEffect;
};

/**
 * En-tête réutilisable (~60svh) avec image de fond animée propre à chaque page.
 * - Effet "rotate-zoom" (/menu) : rotation très lente 0 -> 3° + zoom.
 * - Effet "parallax-3layers" (/galerie) : parallaxe multi-couches au scroll.
 * - Effet "zoom-in" (/reserver) : zoom lent 1 -> 1.15 au scroll.
 * - Effet "pan-horizontal" (/contact) : glissement horizontal gauche -> droite.
 * - Effet "subtle" (/mentions-legales) : mouvement très léger.
 * À la sortie au scroll, l'image se floute et s'assombrit progressivement.
 */
export function PageHero({
  image,
  alt,
  blurDataURL,
  title,
  italicWord,
  subtitle,
  effect = "subtle",
}: PageHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const exitOverlayRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion || !sectionRef.current || !bgRef.current) return;

    const isMobile = window.innerWidth < 768;
    const factor = isMobile ? 0.5 : 1;

    const ctx = gsap.context(() => {
      // Effet spécifique au scroll selon la page
      const animProps: gsap.TweenVars = {
        ease: "none",
        filter: "blur(6px)",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      };

      if (effect === "rotate-zoom") {
        animProps.rotation = 3 * factor;
        animProps.scale = 1 + 0.12 * factor;
      } else if (effect === "zoom-in") {
        animProps.scale = 1 + 0.15 * factor;
      } else if (effect === "pan-horizontal") {
        animProps.xPercent = 4 * factor;
        animProps.scale = 1.06;
      } else if (effect === "parallax-3layers") {
        animProps.yPercent = 18 * factor;
        animProps.scale = 1.08;
      } else {
        animProps.yPercent = 6 * factor;
      }

      gsap.to(bgRef.current, animProps);

      // Assombrissement progressif à la sortie de la section
      if (exitOverlayRef.current) {
        gsap.to(exitOverlayRef.current, {
          opacity: 0.8,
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
  }, [effect, shouldReduceMotion]);

  const words = title.split(" ");

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[58svh] flex-col justify-end overflow-hidden bg-[#1A120B] px-5 pt-28 pb-12 text-[#F5EBDD] sm:px-10"
    >
      {/* Image de fond animée (apparaît en fondu derrière le rideau braise) */}
      <motion.div
        ref={bgRef}
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, ease: COURBE_EASE }}
        className="pointer-events-none absolute inset-[-6%] will-change-transform"
      >
        <Image
          src={image}
          alt={alt}
          fill
          priority
          sizes="100vw"
          placeholder={blurDataURL ? "blur" : "empty"}
          blurDataURL={blurDataURL}
          className="object-cover opacity-55"
        />
      </motion.div>

      {/* Dégradé sombre pour garantir le contraste AA du titre */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A120B] via-[#1A120B]/55 to-[#1A120B]/40"
      />

      {/* Voile d'assombrissement au scroll */}
      <div
        ref={exitOverlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#1A120B] opacity-0"
      />

      {/* Contenu */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <h1
          className="font-display font-extrabold uppercase text-[#F5EBDD] leading-[0.92] tracking-[-0.03em]"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(2.75rem, 7vw, 6rem)",
          }}
        >
          {words.map((word, idx) => {
            const isItalic =
              italicWord &&
              word.toLowerCase().replace(/[^a-zàâäéèêëïîôùûüç']/gi, "") ===
                italicWord.toLowerCase();
            return (
              <span
                key={`${word}-${idx}`}
                className="inline-block overflow-hidden align-bottom mr-[0.22em]"
              >
                <motion.span
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { y: "105%", opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.2 : 0.4,
                    delay: shouldReduceMotion ? 0 : idx * 0.04,
                    ease: COURBE_EASE,
                  }}
                  className={`inline-block ${
                    isItalic
                      ? "italic font-normal text-[#E8742C] lowercase"
                      : ""
                  }`}
                  style={
                    isItalic ? { fontFamily: "var(--font-accent)" } : undefined
                  }
                >
                  {word}
                </motion.span>
              </span>
            );
          })}
        </h1>

        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1, ease: COURBE_EASE }}
            className="mt-4 max-w-2xl text-base sm:text-lg text-[#CBBBA8] leading-[1.6]"
          >
            {subtitle}
          </motion.p>
        )}
      </div>
    </section>
  );
}
