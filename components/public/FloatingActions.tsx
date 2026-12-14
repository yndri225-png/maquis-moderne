"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { buildWhatsAppUrl } from "@/lib/config";

/**
 * Éléments permanents du site public :
 * - Bouton WhatsApp flottant
 * - Barre mobile "Réserver une table" collée en bas d'écran (masquée sur /reserver)
 */
export function FloatingActions({ whatsappNumber }: { whatsappNumber: string }) {
  const pathname = usePathname();
  const isReservePage = pathname === "/reserver";
  const shouldReduceMotion = useReducedMotion();

  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    "Bonjour Le Maquis Moderne, je souhaite avoir un renseignement."
  );

  return (
    <>
      {/* Bouton Assistant IA WhatsApp flottant 24h/24 */}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Assistant IA Le Maquis Moderne sur WhatsApp 24h/24"
        className={`fixed right-4 z-40 inline-flex min-h-[46px] items-center gap-2.5 rounded-full border border-[#25D366]/55 bg-[#25D366]/20 px-4 py-2 text-xs font-semibold text-[#F5EBDD] backdrop-blur-md shadow-lg transition-all duration-300 hover:bg-[#25D366]/35 hover:border-[#25D366]/85 hover:scale-[1.02] ${
          isReservePage ? "bottom-4" : "bottom-16 md:bottom-6"
        }`}
      >
        <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366]/25 border border-[#4ade80]/50 overflow-visible">
          {/* Robot IA animé qui fait coucou */}
          <motion.svg
            viewBox="0 0 28 28"
            fill="none"
            className="h-6 w-6 text-[#4ade80] overflow-visible"
            aria-hidden="true"
            animate={
              shouldReduceMotion
                ? undefined
                : { y: [0, -1.5, 0] }
            }
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Antenne + tête qui s'incline doucement */}
            <motion.g
              style={{ transformOrigin: "14px 15px" }}
              animate={
                shouldReduceMotion
                  ? undefined
                  : { rotate: [0, -6, 6, 0] }
              }
              transition={{
                duration: 3.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <line
                x1="14"
                y1="3.5"
                x2="14"
                y2="6.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle cx="14" cy="3" r="1.3" fill="#4ade80" />
              <rect
                x="7.5"
                y="6.5"
                width="13"
                height="9.5"
                rx="3"
                stroke="currentColor"
                strokeWidth="1.7"
                fill="#1A120B"
              />
              {/* Yeux qui clignent */}
              <motion.g
                style={{ transformOrigin: "14px 11px" }}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { scaleY: [1, 1, 0.15, 1] }
                }
                transition={{
                  duration: 3.2,
                  times: [0, 0.88, 0.94, 1],
                  repeat: Infinity,
                }}
              >
                <circle cx="11.5" cy="11" r="1.2" fill="#4ade80" />
                <circle cx="16.5" cy="11" r="1.2" fill="#4ade80" />
              </motion.g>
            </motion.g>

            {/* Corps */}
            <rect
              x="9"
              y="17.2"
              width="10"
              height="6.5"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="#1A120B"
            />

            {/* Bras gauche */}
            <path
              d="M8.5 18.5 L5.5 21.5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />

            {/* Bras droit qui fait signe (coucou) */}
            <motion.g
              style={{ transformOrigin: "19.5px 18.5px" }}
              animate={
                shouldReduceMotion
                  ? undefined
                  : { rotate: [0, -35, 10, -35, 0, 0] }
              }
              transition={{
                duration: 2.2,
                times: [0, 0.18, 0.36, 0.54, 0.72, 1],
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <path
                d="M19.5 18.5 L23.5 14.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="24" cy="14" r="1.2" fill="#4ade80" />
            </motion.g>
          </motion.svg>
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#4ade80] ring-2 ring-[#1A120B] animate-pulse"
          />
        </span>
        <span className="uppercase tracking-wider">Assistant IA · WhatsApp</span>
        <span className="rounded-full border border-[#4ade80]/50 bg-[#25D366]/30 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#F5EBDD]">
          24h/24
        </span>
      </a>

      {/* Barre mobile "Réserver une table" */}
      {!isReservePage && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#b6ab9c] bg-[#292622] p-2.5 md:hidden">
          <Link
            href="/reserver"
            className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#E8742C]/55 bg-[#E8742C]/25 px-4 py-2.5 text-[13px] font-medium uppercase tracking-[-0.01em] text-[#F5EBDD] backdrop-blur-md"
          >
            Réserver une table
          </Link>
        </div>
      )}
    </>
  );
}
