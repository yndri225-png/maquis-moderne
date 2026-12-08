import Link from "next/link";
import { SocialButtons } from "@/components/public/SocialButtons";
import { getDirectionsUrl, RESTAURANT_CONFIG } from "@/lib/config";
import type { PublicSettings } from "@/lib/settings";

export function SiteFooter({ settings }: { settings: PublicSettings }) {
  return (
    <footer className="bg-[#1A120B] text-[#F5EBDD] border-t border-[#F5EBDD]/15 pb-16 md:pb-0">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10">
        <div className="grid gap-10 md:grid-cols-3 border-b border-[#F5EBDD]/15 pb-12">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#E8742C]">
              {RESTAURANT_CONFIG.city}
            </p>
            <p className="mt-3 text-sm text-[#CBBBA8] leading-[1.6]">
              {RESTAURANT_CONFIG.address}
              <br />
              {RESTAURANT_CONFIG.landmark}
            </p>
            <div className="mt-5">
              <SocialButtons settings={settings} compact />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#CBBBA8]/70">
              Horaires
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-[#CBBBA8]">
              {RESTAURANT_CONFIG.hours.map((item) => (
                <li key={item.day} className="flex justify-between max-w-xs">
                  <span>{item.day}</span>
                  <span className="text-[#F5EBDD]">{item.value}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col items-start gap-2.5 text-sm">
            <p className="text-xs font-medium uppercase tracking-widest text-[#CBBBA8]/70">
              Navigation
            </p>
            <Link href="/menu" className="hover:text-[#E8742C]">
              La Carte complète
            </Link>
            <Link href="/reserver" className="hover:text-[#E8742C]">
              Réserver une table
            </Link>
            <Link href="/galerie" className="hover:text-[#E8742C]">
              Galerie photos
            </Link>
            <Link href="/contact" className="hover:text-[#E8742C]">
              Contact & Accès
            </Link>
            <a
              href={getDirectionsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#E8742C]"
            >
              Itinéraire Google Maps
            </a>
            <Link
              href="/admin/menu"
              className="mt-2 text-xs uppercase tracking-wider text-[#CBBBA8]/70 hover:text-[#F5EBDD]"
            >
              Espace Administration →
            </Link>
          </div>
        </div>

        {/* Très grand nom du restaurant en bas de page (typographie XXL) */}
        <p
          className="mt-10 font-display font-extrabold uppercase leading-[0.88] tracking-[-0.03em] text-[#F5EBDD]/12 select-none"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(2.5rem, 9vw, 8.5rem)",
          }}
        >
          {RESTAURANT_CONFIG.name}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs uppercase tracking-wider text-[#CBBBA8]/70">
          <p>Projet de démonstration — restaurant fictif</p>
          <div className="flex items-center gap-6">
            <Link href="/mentions-legales" className="hover:text-[#F5EBDD]">
              Mentions légales
            </Link>
            <span>
              © {new Date().getFullYear()} {RESTAURANT_CONFIG.name}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
