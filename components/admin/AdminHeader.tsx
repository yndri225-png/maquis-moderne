"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "⚡ Tableau de bord", primary: true },
  { href: "/admin/avis", label: "Avis clients" },
  { href: "/admin/galerie", label: "Galerie" },
  { href: "/admin/distinctions", label: "Distinctions" },
  { href: "/admin/messages", label: "Messages" },
];

export function AdminHeader({
  userEmail,
  signOutAction,
}: {
  userEmail: string;
  signOutAction: () => Promise<void>;
}) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[#F5EBDD]/10 bg-[#141110]/95 text-[#F6EFE4] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex items-center gap-3 overflow-x-auto">
          <Link
            href="/admin/dashboard"
            className="shrink-0 flex items-center gap-2 text-base font-bold tracking-tight text-[#F6EFE4]"
          >
            <span>Le Maquis Moderne</span>
            <span className="rounded-full bg-[#E8792B]/20 border border-[#E8792B]/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#E8792B]">
              Admin
            </span>
          </Link>

          <nav
            aria-label="Navigation admin"
            className="flex items-center gap-1.5"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.primary &&
                  ["/admin/menu", "/admin/commandes", "/admin/reservations", "/admin/parametres"].some(
                    (p) => pathname.startsWith(p)
                  ));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={`shrink-0 min-h-[34px] inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                    isActive
                      ? "border-[#E8792B] bg-[#E8792B] text-white shadow-sm"
                      : "border-transparent bg-white/5 text-[#F6EFE4]/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="hidden sm:inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#F6EFE4]/15 bg-[#F6EFE4]/5 px-2.5 py-1 text-xs font-medium text-[#F6EFE4]/85 hover:border-[#E8792B]/60 hover:text-white transition"
          >
            Voir le site ↗
          </Link>
          <span className="hidden lg:inline text-xs text-[#F6EFE4]/55">
            {userEmail}
          </span>
          <form action={signOutAction}>
            <button
              type="submit"
              className="min-h-[34px] rounded-lg border border-[#F6EFE4]/20 px-2.5 py-1 text-xs font-medium text-[#F6EFE4] hover:border-[#E8792B] hover:bg-[#E8792B]/15 transition cursor-pointer"
            >
              Déconnexion
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
