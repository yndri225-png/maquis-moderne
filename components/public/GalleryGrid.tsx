"use client";

import Image from "next/image";
import { useState } from "react";

export type GalleryItem = {
  src: string;
  alt: string;
  caption: string;
  category: string;
};

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2">
        {items.map((item) => (
          <button
            key={item.src}
            type="button"
            onClick={() => setSelected(item)}
            className="group relative text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2c2c2c]"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#292622]">
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-4 border-b border-[#b6ab9c] pb-3">
              <span className="text-[14px] font-medium uppercase tracking-[-0.01em] text-[#2c2c2c]">
                {item.caption}
              </span>
              <span className="text-[12px] font-medium uppercase tracking-[-0.012em] text-[#978e81]">
                {item.category}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Modale d'agrandissement au toucher / clic */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.caption}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#292622]/90 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-[#292622] border border-[#b6ab9c]/40 p-4"
          >
            <div className="relative aspect-[16/10] w-full">
              <Image
                src={selected.src}
                alt={selected.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-4 text-[#d8cbb8]">
              <p className="text-[14px] font-medium uppercase tracking-[-0.01em]">
                {selected.caption}
              </p>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="min-h-[44px] rounded-[3px] border border-[#d8cbb8] px-4 py-2 text-[12px] font-medium uppercase tracking-[-0.012em] hover:bg-[#d8cbb8] hover:text-[#292622] transition-colors cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
