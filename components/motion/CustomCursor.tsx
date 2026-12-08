"use client";

import { useEffect, useRef } from "react";

/**
 * Curseur personnalisé discret (cercle orange braise #E8742C).
 * Actif uniquement sur ordinateur avec souris (`pointer: fine`) et hors `prefers-reduced-motion`.
 * N'utilise que `transform` et `opacity` pour rester à 60 fps.
 */
export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    if (prefersReduced || !isFinePointer) {
      return;
    }

    let mouseX = -100;
    let mouseY = -100;
    let currentX = -100;
    let currentY = -100;
    let isHoveringInteractive = false;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      const target = e.target as HTMLElement | null;
      isHoveringInteractive = Boolean(
        target?.closest("a, button, input, select, textarea, [role='button']")
      );
    };

    const render = () => {
      // Interpolation douce pour éviter tout mouvement saccadé
      currentX += (mouseX - currentX) * 0.22;
      currentY += (mouseY - currentY) * 0.22;

      if (cursorRef.current) {
        const scale = isHoveringInteractive ? 1.8 : 1;
        cursorRef.current.style.transform = `translate3d(${currentX - 10}px, ${currentY - 10}px, 0) scale(${scale})`;
        cursorRef.current.style.opacity = mouseX < 0 ? "0" : "1";
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 hidden md:block h-5 w-5 rounded-full border border-[#E8742C] bg-[#E8742C]/20 opacity-0 transition-[background-color] duration-200 will-change-transform"
    />
  );
}
