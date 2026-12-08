"use client";

import { useState, useTransition } from "react";
import {
  deleteAllDemoReviewsAction,
  deleteReviewAction,
  updateReviewStatusAction,
  type ReviewAdminActionState,
} from "@/app/admin/(protected)/avis/actions";

export type AdminReviewRow = {
  id: string;
  author_name: string;
  rating: number;
  comment: string;
  status: "pending" | "approved" | "rejected";
  is_demo: boolean;
  created_at: string;
};

export function ReviewsAdminList({ reviews }: { reviews: AdminReviewRow[] }) {
  const [filter, setFilter] = useState<
    "all" | "pending" | "approved" | "rejected" | "demo"
  >("all");
  const [feedback, setFeedback] = useState<ReviewAdminActionState | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = reviews.filter((r) => {
    if (filter === "demo") return r.is_demo;
    if (filter === "all") return true;
    return r.status === filter;
  });

  const demoCount = reviews.filter((r) => r.is_demo).length;

  function handleStatus(id: string, status: "approved" | "rejected") {
    startTransition(async () => {
      const res = await updateReviewStatusAction(id, status);
      setFeedback(res);
    });
  }

  function handleDelete(id: string) {
    if (!window.confirm("Supprimer définitivement cet avis ?")) return;
    startTransition(async () => {
      const res = await deleteReviewAction(id);
      setFeedback(res);
    });
  }

  function handleDeleteAllDemo() {
    if (
      !window.confirm(
        `Supprimer les ${demoCount} avis de démonstration ? Cette action est irréversible.`
      )
    ) {
      return;
    }
    startTransition(async () => {
      const res = await deleteAllDemoReviewsAction();
      setFeedback(res);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2A2420]">
            Modération des avis ({reviews.length})
          </h1>
          <p className="text-sm text-[#2A2420]/70">
            Aucun avis client n’apparaît sur le site sans votre validation.
          </p>
        </div>

        {demoCount > 0 && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleDeleteAllDemo}
            className="min-h-[44px] rounded-xl border border-[#B5523B] px-4 py-2 text-sm font-semibold text-[#8C3320] hover:bg-[#B5523B]/10 cursor-pointer"
          >
            Supprimer tous les avis de démo ({demoCount})
          </button>
        )}
      </div>

      {feedback?.success && (
        <div
          role="status"
          className="rounded-xl border border-[#2F5D3A]/40 bg-[#2F5D3A]/10 px-4 py-3 text-sm font-medium text-[#2F5D3A]"
        >
          {feedback.success}
        </div>
      )}

      {feedback?.error && (
        <div
          role="alert"
          className="rounded-xl border border-[#B5523B] bg-[#B5523B]/10 px-4 py-3 text-sm font-medium text-[#8C3320]"
        >
          {feedback.error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: "Tous" },
            { key: "pending", label: "En attente" },
            { key: "approved", label: "Approuvés" },
            { key: "rejected", label: "Rejetés" },
            { key: "demo", label: "Démo" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-medium cursor-pointer ${
              filter === tab.key
                ? "bg-[#141110] text-[#F6EFE4]"
                : "bg-white border border-[#2A2420]/15 text-[#2A2420]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#2A2420]/10 bg-white p-8 text-center text-sm text-[#2A2420]/70">
          Aucun avis dans cette catégorie.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((rev) => (
            <article
              key={rev.id}
              className="rounded-2xl border border-[#2A2420]/10 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-[#2A2420]">
                    {rev.author_name}
                  </span>
                  <span className="text-[#E8792B]">
                    {"★".repeat(rev.rating)}
                  </span>
                  {rev.is_demo && (
                    <span className="rounded-full bg-[#C9973A]/20 px-2.5 py-0.5 text-xs font-medium text-[#8a6318]">
                      Démo
                    </span>
                  )}
                </div>
                <span className="rounded-full bg-[#F6EFE4] px-3 py-1 text-xs font-semibold text-[#2A2420]">
                  {rev.status === "pending"
                    ? "En attente"
                    : rev.status === "approved"
                      ? "Approuvé"
                      : "Rejeté"}
                </span>
              </div>

              <p className="mt-3 text-sm text-[#2A2420]/85">{rev.comment}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {rev.status !== "approved" && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleStatus(rev.id, "approved")}
                    className="min-h-[38px] rounded-lg bg-[#2F5D3A] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Approuver
                  </button>
                )}
                {rev.status !== "rejected" && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleStatus(rev.id, "rejected")}
                    className="min-h-[38px] rounded-lg border border-[#2A2420]/20 px-3.5 py-1.5 text-xs font-medium text-[#2A2420] cursor-pointer"
                  >
                    Rejeter
                  </button>
                )}
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(rev.id)}
                  className="min-h-[38px] rounded-lg border border-[#B5523B]/40 px-3.5 py-1.5 text-xs font-medium text-[#8C3320] cursor-pointer"
                >
                  Supprimer
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
