"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { RESTAURANT_CONFIG } from "@/lib/config";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const headerPosition = isHome
    ? "absolute inset-x-0 top-0 z-30 bg-transparent"
    : "relative z-30 bg-[#1A120B] border-b border-[#F5EBDD]/15";

  return (
    <header className={headerPosition}>
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-5 sm:px-10">
        <Link
          href="/"
          className="text-sm font-medium uppercase tracking-wider text-[#F5EBDD] transition-opacity duration-300 hover:text-[#E8742C]"
        >
          {RESTAURANT_CONFIG.name}
        </Link>

        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-7"
        >
          <Link
            href="/"
            className="text-sm font-medium text-[#F5EBDD]/90 hover:text-[#E8742C] transition-colors"
          >
            Accueil
          </Link>
          <Link
            href="/menu"
            className="text-sm font-medium text-[#F5EBDD]/90 hover:text-[#E8742C] transition-colors"
          >
            Menu
          </Link>
          <Link
            href="/galerie"
            className="text-sm font-medium text-[#F5EBDD]/90 hover:text-[#E8742C] transition-colors"
          >
            Galerie
          </Link>
          <Link
            href="/contact"
            className="text-sm font-medium text-[#F5EBDD]/90 hover:text-[#E8742C] transition-colors"
          >
            Contact
          </Link>
          <Link
            href="/admin/menu"
            className="text-xs font-medium uppercase tracking-wider text-[#CBBBA8]/70 hover:text-[#F5EBDD] transition-colors"
          >
            Admin
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/menu"
            className="md:hidden text-sm font-medium text-[#F5EBDD] px-2 py-2"
          >
            Menu
          </Link>
          <MagneticButton>
            <Link
              href="/reserver"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#E8742C] px-5 py-2.5 text-sm font-medium text-[#1A120B] transition-colors duration-300 hover:bg-[#f28744]"
            >
              Réserver
            </Link>
          </MagneticButton>
        </div>
      </div>
    </header>
  );
}
