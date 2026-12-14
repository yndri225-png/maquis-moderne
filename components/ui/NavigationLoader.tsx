"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Indicateur de chargement instantané (0 ms) dès qu'un utilisateur clique sur
 * un lien interne du site. Pur CSS, aucune librairie lourde.
 */
export function NavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentRouteKey = `${pathname}?${searchParams.toString()}`;
  const [navigatingFromRoute, setNavigatingFromRoute] = useState<string | null>(
    null
  );
  const timeoutRef = useRef<number | null>(null);

  // Le loader reste actif tant que la route n'a pas encore changé
  const isNavigating =
    navigatingFromRoute !== null && navigatingFromRoute === currentRouteKey;

  // Intercepte les clics sur les liens internes pour réagir immédiatement
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      try {
        const dest = new URL(anchor.href, window.location.href);
        if (dest.origin !== window.location.origin) return;
        // Ignore si on clique sur la page déjà affichée
        if (
          dest.pathname === window.location.pathname &&
          dest.search === window.location.search
        ) {
          return;
        }
      } catch {
        return;
      }

      setNavigatingFromRoute(currentRouteKey);

      // Sécurité : masque après 8 s max si la navigation est annulée
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => {
        setNavigatingFromRoute(null);
      }, 8000);
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, [currentRouteKey]);

  if (!isNavigating) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Chargement de la nouvelle page"
      className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center"
    >
      {/* Barre de progression lumineuse en haut d'écran */}
      <div className="fixed inset-x-0 top-0 h-1 overflow-hidden bg-[#1A120B]/40">
        <div className="h-full w-1/2 animate-pulse bg-gradient-to-r from-[#E8742C] via-[#F5EBDD] to-[#25D366]" />
      </div>

      {/* Icône circulaire centrale en verre dépoli (sans texte) */}
      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#F5EBDD]/20 bg-[#1A120B]/85 shadow-2xl backdrop-blur-xl">
        <div className="relative flex h-11 w-11 items-center justify-center">
          {/* Anneau rotatif braise */}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-[#F5EBDD]/15 border-t-[#E8742C] border-r-[#E8742C]/60 animate-spin"
          />
          {/* Icône cloche / flamme culinaire */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-[#E8742C]"
            aria-hidden="true"
          >
            <path d="M12 3c.5 2.5 3 3.5 3 6.5a3 3 0 1 1-6 0c0-1.5.7-2.8 1.5-3.8" />
            <path d="M4 16h16" />
            <path d="M5 16a7 7 0 0 1 14 0" />
            <path d="M3 19h18" />
          </svg>
        </div>
      </div>
    </div>
  );
}
