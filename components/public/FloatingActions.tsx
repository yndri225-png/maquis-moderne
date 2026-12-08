"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buildWhatsAppUrl } from "@/lib/config";

/**
 * Éléments permanents du site public :
 * - Bouton WhatsApp flottant
 * - Barre mobile "Réserver une table" collée en bas d'écran (masquée sur /reserver)
 */
export function FloatingActions({ whatsappNumber }: { whatsappNumber: string }) {
  const pathname = usePathname();
  const isReservePage = pathname === "/reserver";

  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    "Bonjour Le Maquis Moderne, je souhaite avoir un renseignement."
  );

  return (
    <>
      {/* Bouton WhatsApp flottant */}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contacter Le Maquis Moderne sur WhatsApp"
        className={`fixed right-4 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-[3px] border border-[#d49653] bg-[#292622] px-4 py-2.5 text-[12px] font-medium uppercase tracking-[-0.01em] text-[#d8cbb8] transition-colors duration-[400ms] hover:bg-[#d49653] hover:text-[#292622] ${
          isReservePage ? "bottom-4" : "bottom-16 md:bottom-6"
        }`}
      >
        <span className="text-[#d49653]" aria-hidden="true">
          ●
        </span>
        WhatsApp
      </a>

      {/* Barre mobile "Réserver une table" */}
      {!isReservePage && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#b6ab9c] bg-[#292622] p-2.5 md:hidden">
          <Link
            href="/reserver"
            className="flex min-h-[44px] w-full items-center justify-center rounded-[3px] border border-[#d49653] bg-[#d49653] px-4 py-2.5 text-[13px] font-medium uppercase tracking-[-0.01em] text-[#292622]"
          >
            Réserver une table
          </Link>
        </div>
      )}
    </>
  );
}
