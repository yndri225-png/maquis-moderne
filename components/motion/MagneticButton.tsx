"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

/**
 * Enveloppe interactive pour les boutons principaux :
 * - Sur ordinateur (`pointer: fine`) : léger effet magnétique au survol (±8 px max).
 * - Sur mobile : retour d'appui tactile (`scale: 0.97`).
 * - Respecte `prefers-reduced-motion`.
 */
export function MagneticButton({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const shouldReduceMotion = useReducedMotion();

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (shouldReduceMotion || !ref.current) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    const rect = ref.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);

    // Déplacement subtil limité à ±8 px
    setOffset({
      x: Math.max(-8, Math.min(8, relX * 0.18)),
      y: Math.max(-8, Math.min(8, relY * 0.18)),
    });
  }

  function handleMouseLeave() {
    setOffset({ x: 0, y: 0 });
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={shouldReduceMotion ? undefined : { x: offset.x, y: offset.y }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
