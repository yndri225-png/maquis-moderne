"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { RESTAURANT_CONFIG } from "@/lib/config";

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/menu", label: "Menu" },
  { href: "/galerie", label: "Galerie" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [mobileOpen, setMobileOpen] = useState(false);

  const headerPosition = isHome
    ? "absolute inset-x-0 top-0 z-30 bg-transparent"
    : "relative z-30 bg-[#1A120B] border-b border-[#F5EBDD]/15";

  return (
    <header className={headerPosition}>
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-4 sm:px-10 sm:py-5">
        <Link
          href="/"
          className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#F5EBDD] transition-colors duration-300 hover:text-[#E8742C]"
        >
          {RESTAURANT_CONFIG.name}
        </Link>

        {/* Navigation desktop */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-2 rounded-full border border-[#F5EBDD]/20 bg-[#1A120B]/65 p-1.5 backdrop-blur-md"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`inline-flex min-h-[38px] items-center rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-[#E8742C] text-[#1A120B] shadow-sm"
                    : "text-[#F5EBDD] hover:bg-[#F5EBDD]/10 hover:text-[#E8742C]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/login"
            className="hidden sm:inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#F5EBDD]/30 bg-[#F5EBDD]/10 px-4 py-2 text-xs font-semibold text-[#F5EBDD] backdrop-blur-md transition-all duration-300 hover:border-[#E8742C] hover:bg-[#E8742C]/20"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5 text-[#E8742C]"
              aria-hidden="true"
            >
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Admin
          </Link>

          <MagneticButton>
            <Link
              href="/reserver"
              className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#E8742C]/55 bg-[#E8742C]/25 px-4 sm:px-6 py-2 text-xs sm:text-sm font-semibold text-[#F5EBDD] backdrop-blur-md transition-all duration-300 hover:bg-[#E8742C]/40 hover:border-[#E8742C]/85"
            >
              Réserver
            </Link>
          </MagneticButton>

          {/* Bouton menu hamburger sur mobile (360px+) */}
          <button
            type="button"
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex h-[42px] w-[42px] items-center justify-center rounded-full border border-[#F5EBDD]/25 bg-[#1A120B]/75 text-[#F5EBDD] backdrop-blur-md cursor-pointer"
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Menu déroulant mobile responsive */}
      {mobileOpen && (
        <nav
          aria-label="Navigation mobile"
          className="md:hidden mx-4 mb-4 rounded-2xl border border-[#F5EBDD]/20 bg-[#1A120B]/95 p-3 backdrop-blur-xl shadow-2xl space-y-1"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-[44px] items-center rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#E8742C]/30 text-[#F5EBDD] border border-[#E8742C]/60"
                    : "text-[#F5EBDD] hover:bg-[#F5EBDD]/10"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/admin/login"
            onClick={() => setMobileOpen(false)}
            className="mt-1 flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E8742C]/50 bg-[#E8742C]/15 px-4 py-2.5 text-sm font-semibold text-[#F5EBDD] hover:bg-[#E8742C]/30 transition-colors"
          >
            🔒 Espace Admin (Connexion)
          </Link>
        </nav>
      )}
    </header>
  );
}
