"use client";

import { useState, useTransition } from "react";
import {
  deleteReservationAction,
  updateReservationStatusAction,
  type ReservationAdminState,
} from "@/app/admin/(protected)/reservations/actions";
import { buildWhatsAppUrl, RESTAURANT_CONFIG } from "@/lib/config";

export type AdminReservationRow = {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  party_size: number;
  reserved_at: string;
  occasion: string | null;
  note: string | null;
  status: "pending" | "confirmed" | "cancelled";
  created_at: string;
};

export function ReservationsAdminList({
  reservations,
}: {
  reservations: AdminReservationRow[];
}) {
  const [filter, setFilter] = useState<
    "all" | "pending" | "confirmed" | "cancelled"
  >("all");
  const [feedback, setFeedback] = useState<ReservationAdminState | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = reservations.filter((r) =>
    filter === "all" ? true : r.status === filter
  );

  function handleStatus(id: string, status: "confirmed" | "cancelled") {
    startTransition(async () => {
      const res = await updateReservationStatusAction(id, status);
      setFeedback(res);
    });
  }

  function handleDelete(id: string) {
    if (!window.confirm("Supprimer définitivement cette réservation ?")) return;
    startTransition(async () => {
      const res = await deleteReservationAction(id);
      setFeedback(res);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2A2420]">
          Réservations ({reservations.length})
        </h1>
        <p className="text-sm text-[#2A2420]/70">
          Confirmez, annulez ou écrivez au client sur WhatsApp en 1 clic.
        </p>
      </div>

      {feedback?.success && (
        <div className="rounded-xl border border-[#2F5D3A]/40 bg-[#2F5D3A]/10 px-4 py-3 text-sm font-medium text-[#2F5D3A]">
          {feedback.success}
        </div>
      )}
      {feedback?.error && (
        <div className="rounded-xl border border-[#B5523B] bg-[#B5523B]/10 px-4 py-3 text-sm font-medium text-[#8C3320]">
          {feedback.error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: "Toutes" },
            { key: "pending", label: "En attente" },
            { key: "confirmed", label: "Confirmées" },
            { key: "cancelled", label: "Annulées" },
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
          Aucune réservation dans cette catégorie.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((res) => {
            const dt = new Date(res.reserved_at);
            const dateLabel = new Intl.DateTimeFormat("fr-FR", {
              timeZone: "Africa/Abidjan",
              dateStyle: "full",
            }).format(dt);
            const timeLabel = new Intl.DateTimeFormat("fr-FR", {
              timeZone: "Africa/Abidjan",
              timeStyle: "short",
            }).format(dt);

            const firstName = res.customer_name.split(" ")[0] || res.customer_name;
            const waMsg = `Bonjour ${firstName}, votre table pour ${res.party_size} personne(s) est confirmée le ${dateLabel} à ${timeLabel} au ${RESTAURANT_CONFIG.name} (${RESTAURANT_CONFIG.landmark}). À très vite !`;

            return (
              <article
                key={res.id}
                className="rounded-2xl border border-[#2A2420]/10 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-base font-semibold text-[#2A2420]">
                      {res.customer_name}
                    </span>
                    <span className="ml-3 text-sm font-medium text-[#E8792B]">
                      {res.party_size} pers.
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      res.status === "confirmed"
                        ? "bg-[#2F5D3A]/15 text-[#2F5D3A]"
                        : res.status === "cancelled"
                          ? "bg-[#B5523B]/15 text-[#8C3320]"
                          : "bg-[#C9973A]/20 text-[#8a6318]"
                    }`}
                  >
                    {res.status === "pending"
                      ? "En attente"
                      : res.status === "confirmed"
                        ? "Confirmée"
                        : "Annulée"}
                  </span>
                </div>

                <p className="mt-2 text-sm text-[#2A2420]/85">
                  📅 <strong>{dateLabel}</strong> à <strong>{timeLabel}</strong>
                  {res.occasion && ` · ${res.occasion}`}
                </p>
                <p className="mt-1 text-xs text-[#2A2420]/70">
                  📞 {res.phone}
                  {res.email && ` · ✉️ ${res.email}`}
                </p>
                {res.note && (
                  <p className="mt-2 rounded-lg bg-[#F6EFE4] px-3 py-2 text-xs text-[#2A2420]">
                    Note : {res.note}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={buildWhatsAppUrl(res.phone, waMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[38px] inline-flex items-center rounded-lg bg-[#25D366] px-3.5 py-1.5 text-xs font-semibold text-[#141110]"
                  >
                    Confirmer par WhatsApp
                  </a>
                  {res.status !== "confirmed" && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleStatus(res.id, "confirmed")}
                      className="min-h-[38px] rounded-lg bg-[#2F5D3A] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Confirmer
                    </button>
                  )}
                  {res.status !== "cancelled" && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleStatus(res.id, "cancelled")}
                      className="min-h-[38px] rounded-lg border border-[#2A2420]/20 px-3.5 py-1.5 text-xs font-medium text-[#2A2420] cursor-pointer"
                    >
                      Annuler
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(res.id)}
                    className="min-h-[38px] rounded-lg border border-[#B5523B]/40 px-3.5 py-1.5 text-xs font-medium text-[#8C3320] cursor-pointer"
                  >
                    Supprimer
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
