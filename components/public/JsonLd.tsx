import { RESTAURANT_CONFIG } from "@/lib/config";
import type { PublicSettings } from "@/lib/settings";

export function JsonLd({ settings }: { settings: PublicSettings }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const sameAs = [
    settings.facebook_url,
    settings.instagram_url,
    settings.x_url,
    settings.telegram_url,
  ].filter((v): v is string => Boolean(v));

  const payload = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: RESTAURANT_CONFIG.name,
    url: siteUrl,
    telephone: settings.phone || settings.whatsapp_number,
    email: settings.email || RESTAURANT_CONFIG.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${RESTAURANT_CONFIG.address} (${RESTAURANT_CONFIG.landmark})`,
      addressLocality: "Abidjan",
      addressRegion: "Cocody",
      addressCountry: "CI",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: settings.map_lat,
      longitude: settings.map_lng,
    },
    servesCuisine: ["Ivoirienne", "Africaine"],
    priceRange: "$$",
    menu: `${siteUrl}/menu`,
    acceptsReservations: true,
    sameAs,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Tuesday", "Wednesday", "Thursday"],
        opens: "12:00",
        closes: "23:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Friday", "Saturday"],
        opens: "12:00",
        closes: "23:59",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Sunday"],
        opens: "12:00",
        closes: "22:00",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
