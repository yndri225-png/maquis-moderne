import Image from "next/image";
import type { PageHeroEffect } from "@/lib/backgrounds";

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
 * En-tête réutilisable léger (Server Component pur, 0 KB GSAP / Framer Motion).
 */
export function PageHero({
  image,
  alt,
  blurDataURL,
  title,
  italicWord,
  subtitle,
}: PageHeroProps) {
  const words = title.split(" ");

  return (
    <section className="relative flex min-h-[42svh] sm:min-h-[48svh] items-end overflow-hidden bg-[#1A120B] px-6 pb-12 pt-28 sm:px-10 sm:pb-16">
      <div className="pointer-events-none absolute inset-0">
        <Image
          src={image}
          alt={alt}
          fill
          priority
          sizes="100vw"
          placeholder={blurDataURL ? "blur" : "empty"}
          blurDataURL={blurDataURL}
          className="object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#1A120B]/70 via-[#1A120B]/45 to-[#1A120B]"
        />
      </div>

      {/* Contenu centré */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] text-center">
        <h1
          className="font-display font-extrabold uppercase text-[#F5EBDD] leading-[0.92] tracking-[-0.03em] text-center"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(2.5rem, 6.5vw, 5.5rem)",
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
                className="inline-block align-bottom mr-[0.22em]"
              >
                <span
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
                </span>
              </span>
            );
          })}
        </h1>

        {subtitle && (
          <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-[#CBBBA8] leading-[1.6] text-center">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
