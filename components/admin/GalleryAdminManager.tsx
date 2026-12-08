"use client";

import Image from "next/image";
import { useActionState, useState, useTransition } from "react";
import {
  deleteGalleryImageAction,
  toggleFeaturedGalleryAction,
  updateGalleryOrderAction,
  uploadGalleryImagesAction,
  type GalleryAdminState,
} from "@/app/admin/(protected)/galerie/actions";
import type { PublicGalleryImage } from "@/components/public/GalleryClient";

const CATEGORY_OPTIONS = [
  { value: "festivites", label: "Festivités" },
  { value: "interieur", label: "Intérieur" },
  { value: "exterieur", label: "Extérieur" },
  { value: "cuisine", label: "Cuisine" },
  { value: "equipe", label: "Équipe" },
  { value: "distinctions", label: "Distinctions" },
] as const;

export function GalleryAdminManager({
  images,
}: {
  images: PublicGalleryImage[];
}) {
  const [category, setCategory] = useState<string>("festivites");
  const [feedback, setFeedback] = useState<GalleryAdminState | null>(null);
  const [isPending, startTransition] = useTransition();

  const [state, formAction, isUploading] = useActionState<
    GalleryAdminState,
    FormData
  >(async (prev, fd) => {
    const res = await uploadGalleryImagesAction(prev, fd);
    if (res.success) setFeedback(res);
    return res;
  }, {});

  function handleToggleFeatured(img: PublicGalleryImage) {
    startTransition(async () => {
      const res = await toggleFeaturedGalleryAction(img.id, !img.is_featured);
      setFeedback(res);
    });
  }

  function handleMove(img: PublicGalleryImage, delta: number) {
    startTransition(async () => {
      const res = await updateGalleryOrderAction(img.id, img.sort_order + delta);
      setFeedback(res);
    });
  }

  function handleDelete(img: PublicGalleryImage) {
    if (!window.confirm(`Supprimer « ${img.title} » de la galerie ?`)) return;
    startTransition(async () => {
      const res = await deleteGalleryImageAction(img.id, img.image_path);
      setFeedback(res);
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#2A2420]">
          Gestion de la galerie ({images.length} photos)
        </h1>
        <p className="text-sm text-[#2A2420]/70">
          Envoyez plusieurs photos (JPEG, PNG ou WebP, max 5 Mo), classez-les et
          gérez la mise en avant.
        </p>
      </div>

      {feedback?.success && (
        <div
          role="status"
          className="rounded-xl border border-[#2F5D3A]/40 bg-[#2F5D3A]/10 px-4 py-3 text-sm font-medium text-[#2F5D3A]"
        >
          {feedback.success}
        </div>
      )}

      {(feedback?.error || state.error) && (
        <div
          role="alert"
          className="rounded-xl border border-[#B5523B] bg-[#B5523B]/10 px-4 py-3 text-sm font-medium text-[#8C3320]"
        >
          {feedback?.error || state.error}
        </div>
      )}

      <form
        action={formAction}
        className="rounded-2xl border border-[#C9973A]/40 bg-white p-6 shadow-sm space-y-4"
      >
        <h2 className="text-lg font-bold text-[#2A2420]">
          Ajouter des photos
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="gal-cat" className="block text-sm font-medium mb-1">
              Catégorie *
            </label>
            <select
              id="gal-cat"
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 bg-white px-3.5 py-2 text-sm"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="gal-title" className="block text-sm font-medium mb-1">
              Titre *
            </label>
            <input
              id="gal-title"
              name="title"
              type="text"
              required
              placeholder="Ex : Soirée acoustique à Riviera 3"
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="gal-alt" className="block text-sm font-medium mb-1">
              Description alternative (accessibilité) *
            </label>
            <input
              id="gal-alt"
              name="alt"
              type="text"
              required
              placeholder="Ex : Convives autour d'un poisson braisé"
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="gal-caption" className="block text-sm font-medium mb-1">
              Légende (optionnel)
            </label>
            <input
              id="gal-caption"
              name="caption"
              type="text"
              placeholder="Ex : Chaque vendredi dès 20h"
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          {category === "festivites" && (
            <>
              <div>
                <label htmlFor="gal-ev-name" className="block text-sm font-medium mb-1">
                  Nom de l’événement
                </label>
                <input
                  id="gal-ev-name"
                  name="event_name"
                  type="text"
                  placeholder="Ex : Soirée Saint-Sylvestre 2025"
                  className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="gal-ev-date" className="block text-sm font-medium mb-1">
                  Date de l’événement
                </label>
                <input
                  id="gal-ev-date"
                  name="event_date"
                  type="date"
                  className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
                />
              </div>
            </>
          )}
        </div>

        <div>
          <label htmlFor="gal-files" className="block text-sm font-medium mb-1">
            Fichiers photos (sélection multiple possible, max 5 Mo/photo) *
          </label>
          <input
            id="gal-files"
            name="files"
            type="file"
            multiple
            required
            accept="image/jpeg,image/png,image/webp"
            className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3 py-2 text-sm"
          />
        </div>

        {category === "equipe" && (
          <label className="flex items-start gap-3 min-h-[44px] rounded-xl border border-[#B5523B]/40 bg-[#B5523B]/5 p-3 text-sm text-[#2A2420] cursor-pointer">
            <input
              type="checkbox"
              name="rights_consent"
              required
              className="mt-1 h-4 w-4 accent-[#E8792B]"
            />
            <span>
              J’ai l’accord écrit des personnes visibles sur la photo (droit à
              l’image).
            </span>
          </label>
        )}

        <button
          type="submit"
          disabled={isUploading}
          className="min-h-[44px] rounded-xl bg-[#E8792B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#d4691d] disabled:opacity-60 cursor-pointer"
        >
          {isUploading ? "Envoi en cours…" : "Envoyer dans la galerie"}
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img) => (
          <article
            key={img.id}
            className="overflow-hidden rounded-2xl border border-[#2A2420]/10 bg-white shadow-sm"
          >
            <div className="relative aspect-[16/10] w-full bg-[#141110]">
              <Image
                src={img.image_path}
                alt={img.alt}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="p-4 space-y-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E8792B]">
                  {img.category} · Ordre {img.sort_order}
                </span>
                <h3 className="font-semibold text-[#2A2420]">{img.title}</h3>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggleFeatured(img)}
                  className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    img.is_featured
                      ? "bg-[#C9973A]/20 text-[#8a6318]"
                      : "border border-[#2A2420]/20 text-[#2A2420]"
                  }`}
                >
                  {img.is_featured ? "★ En vedette" : "Mettre en avant"}
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleMove(img, -1)}
                  className="min-h-[36px] rounded-lg border border-[#2A2420]/20 px-2.5 py-1 text-xs cursor-pointer"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleMove(img, 1)}
                  className="min-h-[36px] rounded-lg border border-[#2A2420]/20 px-2.5 py-1 text-xs cursor-pointer"
                >
                  ↓
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(img)}
                  className="min-h-[36px] rounded-lg border border-[#B5523B]/40 px-2.5 py-1 text-xs font-medium text-[#8C3320] cursor-pointer"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
