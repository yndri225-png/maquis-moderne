"use client";

import { useActionState, useState, useTransition } from "react";
import {
  createAwardAction,
  deleteAllDemoAwardsAction,
  deleteAwardAction,
  type AwardAdminState,
} from "@/app/admin/(protected)/distinctions/actions";
import type { PublicAward } from "@/components/public/GalleryClient";

export function AwardsAdminManager({ awards }: { awards: PublicAward[] }) {
  const [feedback, setFeedback] = useState<AwardAdminState | null>(null);
  const [isPending, startTransition] = useTransition();

  const [state, formAction, isSaving] = useActionState<AwardAdminState, FormData>(
    async (prev, fd) => {
      const res = await createAwardAction(prev, fd);
      if (res.success) setFeedback(res);
      return res;
    },
    {}
  );

  const demoCount = awards.filter((a) => a.is_demo).length;

  function handleDelete(id: string) {
    if (!window.confirm("Supprimer cette distinction ?")) return;
    startTransition(async () => {
      const res = await deleteAwardAction(id);
      setFeedback(res);
    });
  }

  function handleDeleteAllDemo() {
    if (!window.confirm("Supprimer toutes les distinctions de démo ?")) return;
    startTransition(async () => {
      const res = await deleteAllDemoAwardsAction();
      setFeedback(res);
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2A2420]">
            Gestion des distinctions ({awards.length})
          </h1>
          <p className="text-sm text-[#2A2420]/70">
            Ajoutez uniquement vos distinctions réellement obtenues. Si la liste
            est vide, la section est masquée sur le site.
          </p>
        </div>

        {demoCount > 0 && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleDeleteAllDemo}
            className="min-h-[44px] rounded-xl border border-[#B5523B] px-4 py-2 text-sm font-semibold text-[#8C3320] cursor-pointer"
          >
            Supprimer les démos ({demoCount})
          </button>
        )}
      </div>

      {feedback?.success && (
        <div className="rounded-xl border border-[#2F5D3A]/40 bg-[#2F5D3A]/10 px-4 py-3 text-sm font-medium text-[#2F5D3A]">
          {feedback.success}
        </div>
      )}
      {(feedback?.error || state.error) && (
        <div className="rounded-xl border border-[#B5523B] bg-[#B5523B]/10 px-4 py-3 text-sm font-medium text-[#8C3320]">
          {feedback?.error || state.error}
        </div>
      )}

      <form
        action={formAction}
        className="rounded-2xl border border-[#C9973A]/40 bg-white p-6 shadow-sm space-y-4"
      >
        <h2 className="text-lg font-bold text-[#2A2420]">
          Ajouter une distinction
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="aw-title" className="block text-sm font-medium mb-1">
              Titre *
            </label>
            <input
              id="aw-title"
              name="title"
              type="text"
              required
              placeholder="Ex : Meilleur maquis de Cocody"
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="aw-issuer" className="block text-sm font-medium mb-1">
              Organisme *
            </label>
            <input
              id="aw-issuer"
              name="issuer"
              type="text"
              required
              placeholder="Ex : Guide Abidjan"
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="aw-year" className="block text-sm font-medium mb-1">
              Année *
            </label>
            <input
              id="aw-year"
              name="year"
              type="number"
              min={1990}
              max={2100}
              required
              defaultValue={2026}
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="aw-proof" className="block text-sm font-medium mb-1">
              Lien vers la preuve (article, certificat)
            </label>
            <input
              id="aw-proof"
              name="proof_url"
              type="url"
              placeholder="https://..."
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="aw-desc" className="block text-sm font-medium mb-1">
              Description courte
            </label>
            <input
              id="aw-desc"
              name="description"
              type="text"
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="min-h-[44px] rounded-xl bg-[#E8792B] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          {isSaving ? "Enregistrement…" : "Ajouter"}
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {awards.map((a) => (
          <article
            key={a.id}
            className="rounded-2xl border border-[#2A2420]/10 bg-white p-5 shadow-sm flex justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#E8792B]">{a.year}</span>
                {a.is_demo && (
                  <span className="rounded-full bg-[#C9973A]/20 px-2 py-0.5 text-xs text-[#8a6318]">
                    Démo
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-[#2A2420]">{a.title}</h3>
              <p className="text-xs text-[#2A2420]/70">{a.issuer}</p>
            </div>
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleDelete(a.id)}
              className="self-start min-h-[36px] rounded-lg border border-[#B5523B]/40 px-3 py-1 text-xs font-medium text-[#8C3320] cursor-pointer"
            >
              Supprimer
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
