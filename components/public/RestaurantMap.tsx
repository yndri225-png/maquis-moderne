"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type NetworkInfo = {
  saveData?: boolean;
};

/**
 * Carte Google Maps Embed avec chargement différé (IntersectionObserver),
 * mode économie de données (saveData -> clic pour charger) et carte de secours
 * si NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY est absente.
 */
export function RestaurantMap({
  lat,
  lng,
  label,
  directionsUrl,
}: {
  lat: number;
  lng: number;
  label: string;
  directionsUrl: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [userRequestedMap, setUserRequestedMap] = useState(false);
  const [isSaveData, setIsSaveData] = useState(false);

  const mapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;

  useEffect(() => {
    const nav = navigator as Navigator & { connection?: NetworkInfo };
    if (nav.connection?.saveData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsSaveData(true);
    }

    if (!mapsKey && process.env.NODE_ENV === "development") {
      console.info(
        "[Le Maquis Moderne] NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY est absente dans .env.local : affichage de la carte de secours."
      );
    }

    if (!containerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [mapsKey]);

  const shouldRenderIframe =
    Boolean(mapsKey) && isVisible && (!isSaveData || userRequestedMap);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] shadow-lg"
    >
      {/* Repère animé + accès direct Google Maps mobile */}
      <div className="flex items-center justify-between gap-3 border-b border-[#F5EBDD]/15 bg-[#1A120B]/90 px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#F5EBDD]">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E8742C] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#E8742C]" />
          </span>
          <span className="truncate">Nous sommes ici · {label}</span>
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[#E8742C]/50 bg-[#E8742C]/20 px-3 py-1 text-[11px] font-semibold text-[#F5EBDD] hover:bg-[#E8742C]/35 transition"
        >
          Ouvrir Maps ↗
        </a>
      </div>

      {shouldRenderIframe ? (
        <iframe
          title={`Carte Google Maps — ${label}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://www.google.com/maps/embed/v1/place?key=${mapsKey}&q=${lat},${lng}&zoom=16&language=fr&region=CI`}
          className="h-[400px] w-full border-0 filter saturate-[0.9]"
          allowFullScreen
        />
      ) : (
        <div className="relative flex h-[400px] flex-col items-center justify-center p-6 text-center">
          <Image
            src="/images/backgrounds/contact-bg.jpg"
            alt="Aperçu du quartier Cocody Riviera 3"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover opacity-30"
          />
          <div className="relative z-10 max-w-md space-y-4">
            <p className="text-base font-medium text-[#F5EBDD]">{label}</p>
            {mapsKey && isSaveData && !userRequestedMap ? (
              <button
                type="button"
                onClick={() => setUserRequestedMap(true)}
                className="min-h-[48px] rounded-xl bg-[#E8742C] px-6 py-3 text-sm font-medium text-[#1A120B] hover:bg-[#f28744] cursor-pointer"
              >
                Afficher la carte interactive
              </button>
            ) : (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#E8742C] px-6 py-3 text-sm font-medium text-[#1A120B] hover:bg-[#f28744]"
              >
                Ouvrir dans Google Maps
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
