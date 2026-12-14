import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/motion/PageHero";
import { WaxPattern } from "@/components/motion/WaxPattern";
import { ReservationForm } from "@/components/public/ReservationForm";
import { PAGE_HERO_BACKGROUNDS } from "@/lib/backgrounds";
import { buildWhatsAppUrl, RESTAURANT_CONFIG } from "@/lib/config";
import { getPublicSettings } from "@/lib/settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Réserver une table — Le Maquis Moderne",
  description:
    "Réservez votre table en ligne au Maquis Moderne à Cocody Riviera 3, Abidjan. Confirmation rapide par WhatsApp.",
};

export default async function ReserverPage() {
  const settings = await getPublicSettings();
  const heroBg = PAGE_HERO_BACKGROUNDS.reserver;

  const now = new Date();
  const minDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Abidjan",
  }).format(now);
  const maxDate = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const abidjanParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Abidjan",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const abidjanHour = Number(
    abidjanParts.find((p) => p.type === "hour")?.value ?? 0
  );
  const abidjanMinute = Number(
    abidjanParts.find((p) => p.type === "minute")?.value ?? 0
  );
  const currentAbidjanMinutes = abidjanHour * 60 + abidjanMinute;

  const quickWaUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    "Bonjour Le Maquis Moderne, je souhaite réserver une table."
  );

  return (
    <main className="bg-[#1A120B] text-[#F5EBDD]">
      <PageHero
        image={heroBg.src}
        alt={heroBg.alt}
        blurDataURL={heroBg.blurDataURL}
        effect={heroBg.effect}
        title="Réserver une table"
        italicWord="table"
        subtitle="Choisissez votre créneau à Cocody Riviera 3. Confirmation rapide par WhatsApp."
      />

      {/* Section immersive avec fond atmosphérique flouté + cartes en verre dépoli */}
      <section className="relative overflow-hidden px-5 py-16 sm:px-10 sm:py-24">
        <Image
          src={heroBg.src}
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-20 blur-sm pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1A120B] via-[#1A120B]/80 to-[#1A120B]"
        />
        <WaxPattern />

        <div className="relative z-10 mx-auto max-w-[1440px] grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Colonne gauche : infos en verre dépoli */}
          <aside className="lg:col-span-4 space-y-6 rounded-2xl border border-[#F5EBDD]/20 bg-[#241A11]/60 p-6 sm:p-8 backdrop-blur-xl">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[#E8742C]">
                {RESTAURANT_CONFIG.city}
              </p>
              <h2
                className="mt-2 font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em] text-[#F5EBDD]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                À savoir{" "}
                <span
                  className="italic font-normal text-[#E8742C] lowercase"
                  style={{ fontFamily: "var(--font-accent)" }}
                >
                  avant
                </span>{" "}
                de venir
              </h2>
              <p className="mt-3 text-sm text-[#CBBBA8] leading-[1.6]">
                {RESTAURANT_CONFIG.landmark}. Vos demandes sont confirmées
                directement par WhatsApp.
              </p>
            </div>

            <div className="border-t border-[#F5EBDD]/15 pt-5 space-y-2.5 text-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-[#F5EBDD]">
                Horaires d’ouverture
              </p>
              {RESTAURANT_CONFIG.hours.map((h) => (
                <div key={h.day} className="flex justify-between gap-2">
                  <span className="text-[#CBBBA8]">{h.day}</span>
                  <span className="font-medium text-[#F5EBDD]">{h.value}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#F5EBDD]/15 pt-5">
              <p className="text-xs text-[#CBBBA8] mb-3">
                Privatisation ou événement spécial (jusqu’à 100 personnes) ?
              </p>
              <a
                href={quickWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#25D366]/50 bg-[#25D366]/20 px-4 py-2.5 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#25D366]/35 transition-all"
              >
                Écrire sur WhatsApp
              </a>
            </div>
          </aside>

          {/* Colonne droite : formulaire immersif en verre dépoli */}
          <div className="lg:col-span-8">
            <ReservationForm
              whatsappNumber={settings.whatsapp_number}
              minDate={minDate}
              maxDate={maxDate}
              currentAbidjanMinutes={currentAbidjanMinutes}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
