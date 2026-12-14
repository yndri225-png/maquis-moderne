"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  SiFacebook,
  SiInstagram,
  SiTelegram,
  SiWhatsapp,
  SiX,
} from "react-icons/si";
import { buildWhatsAppUrl } from "@/lib/config";
import type { PublicSettings } from "@/lib/settings";

type SocialItem = {
  id: string;
  label: string;
  href: string;
  ariaLabel: string;
  hoverClass: string;
  isPrimary?: boolean;
  icon: React.ReactNode;
};

/**
 * Affiche les boutons des réseaux sociaux renseignés dans `settings`.
 * Un réseau sans lien n'est jamais affiché (aucun bouton mort).
 */
export function SocialButtons({
  settings,
  compact = false,
}: {
  settings: PublicSettings;
  compact?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();

  const items: SocialItem[] = [];

  if (settings.whatsapp_number) {
    items.push({
      id: "whatsapp",
      label: "WhatsApp",
      href: buildWhatsAppUrl(
        settings.whatsapp_number,
        "Bonjour Le Maquis Moderne, je souhaite avoir un renseignement."
      ),
      ariaLabel: "Nous écrire sur WhatsApp",
      hoverClass:
        "hover:bg-[#25D366] hover:border-[#25D366] hover:text-[#1A120B]",
      isPrimary: true,
      icon: <SiWhatsapp className="h-5 w-5 shrink-0" aria-hidden="true" />,
    });
  }

  if (settings.facebook_url) {
    items.push({
      id: "facebook",
      label: "Facebook",
      href: settings.facebook_url,
      ariaLabel: "Suivre Le Maquis Moderne sur Facebook",
      hoverClass: "hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white",
      icon: <SiFacebook className="h-4 w-4 shrink-0" aria-hidden="true" />,
    });
  }

  if (settings.instagram_url) {
    items.push({
      id: "instagram",
      label: "Instagram",
      href: settings.instagram_url,
      ariaLabel: "Suivre Le Maquis Moderne sur Instagram",
      hoverClass:
        "hover:bg-gradient-to-r hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:border-transparent hover:text-white",
      icon: <SiInstagram className="h-4 w-4 shrink-0" aria-hidden="true" />,
    });
  }

  if (settings.x_url) {
    items.push({
      id: "x",
      label: "X",
      href: settings.x_url,
      ariaLabel: "Suivre Le Maquis Moderne sur X",
      hoverClass: "hover:bg-black hover:border-white/40 hover:text-white",
      icon: <SiX className="h-4 w-4 shrink-0" aria-hidden="true" />,
    });
  }

  if (settings.telegram_url) {
    items.push({
      id: "telegram",
      label: "Telegram",
      href: settings.telegram_url,
      ariaLabel: "Rejoindre Le Maquis Moderne sur Telegram",
      hoverClass: "hover:bg-[#26A5E4] hover:border-[#26A5E4] hover:text-white",
      icon: <SiTelegram className="h-4 w-4 shrink-0" aria-hidden="true" />,
    });
  }

  if (settings.email) {
    items.push({
      id: "email",
      label: "E-mail",
      href: `mailto:${settings.email}?subject=${encodeURIComponent("Demande d'information")}`,
      ariaLabel: "Nous envoyer un e-mail",
      hoverClass:
        "hover:bg-[#E8742C] hover:border-[#E8742C] hover:text-[#1A120B]",
      icon: (
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      ),
    });
  }

  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {items.map((item, idx) => {
        const isExternal = item.href.startsWith("http");
        return (
          <motion.a
            key={item.id}
            href={item.href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            aria-label={item.ariaLabel}
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.02 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            transition={{
              duration: 0.35,
              delay: shouldReduceMotion ? 0 : idx * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`inline-flex items-center justify-center gap-2.5 rounded-xl border backdrop-blur-md transition-all duration-300 ${
              item.isPrimary && !compact
                ? "min-h-[52px] border-[#25D366]/50 bg-[#25D366]/20 px-6 py-3 text-base font-semibold text-[#F5EBDD]"
                : item.isPrimary
                  ? "min-h-[48px] border-[#25D366]/50 bg-[#25D366]/20 px-4 py-2.5 text-sm font-semibold text-[#F5EBDD]"
                  : "min-h-[48px] border-[#F5EBDD]/25 bg-[#241A11]/80 px-4 py-2.5 text-sm font-medium text-[#F5EBDD]"
            } ${item.hoverClass}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </motion.a>
        );
      })}
    </div>
  );
}
