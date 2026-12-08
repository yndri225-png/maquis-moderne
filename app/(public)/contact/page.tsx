import type { Metadata } from "next";
import { PageHero } from "@/components/motion/PageHero";
import { ContactForm } from "@/components/public/ContactForm";
import { JsonLd } from "@/components/public/JsonLd";
import { RestaurantMap } from "@/components/public/RestaurantMap";
import { SocialButtons } from "@/components/public/SocialButtons";
import { PAGE_HERO_BACKGROUNDS } from "@/lib/backgrounds";
import { buildWhatsAppUrl, RESTAURANT_CONFIG } from "@/lib/config";
import { getPublicSettings } from "@/lib/settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Venez nous voir — Contact & Accès | Le Maquis Moderne",
  description:
    "Contactez Le Maquis Moderne à Cocody Riviera 3, Abidjan : WhatsApp, réseaux sociaux, itinéraire Google Maps, horaires et message direct.",
};

/**
 * Détermine si le restaurant est actuellement ouvert à l'heure d'Abidjan (GMT+0).
 */
function isOpenNowAbidjan(): { open: boolean; label: string } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Abidjan",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Tue";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 12);

  if (weekday === "Mon") {
    return { open: false, label: "Fermé aujourd’hui (lundi)" };
  }
  if (weekday === "Sun") {
    const open = hour >= 12 && hour < 22;
    return { open, label: open ? "Ouvert maintenant" : "Fermé actuellement" };
  }
  if (weekday === "Fri" || weekday === "Sat") {
    const open = hour >= 12;
    return { open, label: open ? "Ouvert maintenant" : "Fermé actuellement" };
  }
  const open = hour >= 12 && hour < 23;
  return { open, label: open ? "Ouvert maintenant" : "Fermé actuellement" };
}

export default async function ContactPage() {
  const settings = await getPublicSettings();
  const status = isOpenNowAbidjan();

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${settings.map_lat},${settings.map_lng}`;
  const sharePositionUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Voici la position du Maquis Moderne (${settings.map_label}) : https://maps.google.com/?q=${settings.map_lat},${settings.map_lng}`
  );
  const heroBg = PAGE_HERO_BACKGROUNDS.contact;

  return (
    <main className="bg-[#1A120B] text-[#F5EBDD]">
      <JsonLd settings={settings} />

      <PageHero
        image={heroBg.src}
        alt={heroBg.alt}
        blurDataURL={heroBg.blurDataURL}
        effect={heroBg.effect}
        title="Venez nous voir"
        italicWord="voir"
        subtitle={`${RESTAURANT_CONFIG.address} — ${RESTAURANT_CONFIG.landmark}.`}
      />

      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 space-y-16">
        {/* Bloc "Nous joindre" + Bloc "Nous trouver" */}
        <div className="grid gap-10 lg:grid-cols-12">
          <section className="lg:col-span-6 space-y-6 rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] p-6 sm:p-8">
            <h2
              className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Nous joindre
            </h2>
            <p className="text-sm text-[#CBBBA8]">
              Écrivez-nous directement sur WhatsApp ou retrouvez-nous sur nos
              réseaux officiels.
            </p>

            <SocialButtons settings={settings} />

            <div className="flex flex-wrap gap-4 border-t border-[#F5EBDD]/15 pt-5 text-sm">
              {settings.phone && (
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex min-h-[44px] items-center text-[#F5EBDD] hover:text-[#E8742C]"
                >
                  📞 {settings.phone}
                </a>
              )}
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex min-h-[44px] items-center text-[#CBBBA8] hover:text-[#E8742C]"
                >
                  ✉️ {settings.email}
                </a>
              )}
            </div>
          </section>

          <section className="lg:col-span-6 space-y-6 rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Nous trouver
              </h2>
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider ${
                  status.open
                    ? "bg-[#2F6B3A] text-[#F5EBDD]"
                    : "bg-[#1A120B] border border-[#F5EBDD]/20 text-[#CBBBA8]"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    status.open ? "bg-[#86efac]" : "bg-[#E8742C]"
                  }`}
                />
                {status.label}
              </span>
            </div>

            <div>
              <p className="text-base font-medium text-[#F5EBDD]">
                {RESTAURANT_CONFIG.address}
              </p>
              <p className="mt-1 text-sm text-[#E8742C]">
                Repère : {RESTAURANT_CONFIG.landmark}
              </p>
            </div>

            <ul className="space-y-2 border-t border-[#F5EBDD]/15 pt-4 text-sm">
              {RESTAURANT_CONFIG.hours.map((h) => (
                <li key={h.day} className="flex justify-between max-w-sm">
                  <span className="text-[#CBBBA8]">{h.day}</span>
                  <span className="font-medium text-[#F5EBDD]">{h.value}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Carte Google Maps + Boutons Itinéraire */}
        <section className="space-y-5">
          <RestaurantMap
            lat={settings.map_lat}
            lng={settings.map_lng}
            label={settings.map_label}
            directionsUrl={directionsUrl}
          />

          <div className="flex flex-wrap gap-4">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center rounded-xl bg-[#E8742C] px-6 py-3 text-sm font-medium text-[#1A120B] hover:bg-[#f28744]"
            >
              Itinéraire Google Maps
            </a>
            <a
              href={sharePositionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center rounded-xl border border-[#F5EBDD]/30 px-6 py-3 text-sm font-medium text-[#F5EBDD] hover:border-[#E8742C]"
            >
              Partager la position sur WhatsApp
            </a>
          </div>
        </section>

        {/* Formulaire de contact simple */}
        <section>
          <ContactForm />
        </section>
      </div>
    </main>
  );
}
