"use client";

import { useOptimistic, useState, useTransition } from "react";
import {
  deleteOrderAction,
  updateOrderStatusAction,
  type OrderStatus,
} from "@/app/admin/(protected)/commandes/actions";
import { buildWhatsAppUrl, formatFCFA, RESTAURANT_CONFIG } from "@/lib/config";

export interface AdminOrderRow {
  id: string;
  item_name: string;
  quantity: number;
  unit_price_fcfa: number;
  total_fcfa: number;
  delivery_mode: string;
  delivery_address: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  note: string | null;
  status: OrderStatus;
  created_at: string;
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "En attente",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
  },
  preparing: {
    label: "En préparation",
    badgeClass: "bg-[#E8792B]/15 text-[#b55414] border-[#E8792B]/40",
  },
  ready: {
    label: "Prête",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-300",
  },
  delivered: {
    label: "Livrée / Servie",
    badgeClass: "bg-[#2F5D3A]/15 text-[#2F5D3A] border-[#2F5D3A]/35",
  },
  cancelled: {
    label: "Annulée",
    badgeClass: "bg-[#B5523B]/15 text-[#8C3320] border-[#B5523B]/35",
  },
};

const DELIVERY_LABELS: Record<string, string> = {
  sur_place: "Sur place",
  a_emporter: "À emporter",
  livraison: "Livraison",
};

type OptimisticOrderAction =
  | { type: "status"; id: string; status: OrderStatus }
  | { type: "delete"; id: string };

export function OrdersAdminList({
  initialOrders,
}: {
  initialOrders: AdminOrderRow[];
}) {
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  const [optimisticOrders, applyOptimistic] = useOptimistic(
    initialOrders,
    (state: AdminOrderRow[], action: OptimisticOrderAction) => {
      switch (action.type) {
        case "status":
          return state.map((o) =>
            o.id === action.id ? { ...o, status: action.status } : o
          );
        case "delete":
          return state.filter((o) => o.id !== action.id);
      }
    }
  );

  const filtered =
    filter === "all"
      ? optimisticOrders
      : optimisticOrders.filter((o) => o.status === filter);

  const handleStatusChange = (id: string, status: OrderStatus) => {
    setFeedback(null);
    startTransition(async () => {
      applyOptimistic({ type: "status", id, status });
      const res = await updateOrderStatusAction(id, status);
      if (!res.ok && res.error) setFeedback(res.error);
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Supprimer définitivement cette commande ?")) return;
    setFeedback(null);
    startTransition(async () => {
      applyOptimistic({ type: "delete", id });
      const res = await deleteOrderAction(id);
      if (!res.ok && res.error) setFeedback(res.error);
    });
  };

  return (
    <div className="space-y-5">
      {/* Filtres par statut */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#2A2420]/10 bg-white p-3 shadow-sm">
        {(
          [
            { key: "all", label: `Toutes (${optimisticOrders.length})` },
            { key: "pending", label: "En attente" },
            { key: "preparing", label: "En préparation" },
            { key: "ready", label: "Prêtes" },
            { key: "delivered", label: "Livrées" },
            { key: "cancelled", label: "Annulées" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              filter === tab.key
                ? "bg-[#141110] text-white"
                : "bg-[#2A2420]/5 text-[#2A2420]/75 hover:bg-[#2A2420]/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#B5523B]/40 bg-[#B5523B]/10 px-4 py-2.5 text-sm font-medium text-[#8C3320]">
          {feedback}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#2A2420]/10 bg-white p-10 text-center text-sm text-[#2A2420]/65 shadow-sm">
          Aucune commande dans cette catégorie pour le moment.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((order) => {
            const meta = STATUS_META[order.status] ?? STATUS_META.pending;
            const waClientUrl = buildWhatsAppUrl(
              order.customer_phone,
              `Bonjour ${order.customer_name}, ici ${RESTAURANT_CONFIG.name} concernant votre commande de ${order.quantity}x ${order.item_name} (${formatFCFA(order.total_fcfa)}).`
            );

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-[#2A2420]/10 bg-white p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-[#2A2420]">
                        {order.quantity}× {order.item_name}
                      </h3>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="rounded-full border border-[#2A2420]/15 bg-[#F6EFE4] px-2.5 py-0.5 text-[11px] font-medium text-[#2A2420]/80">
                        {DELIVERY_LABELS[order.delivery_mode] ??
                          order.delivery_mode}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#2A2420]/55">
                      Reçue le{" "}
                      {new Date(order.created_at).toLocaleString("fr-FR", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-lg font-bold text-[#E8792B]">
                      {formatFCFA(order.total_fcfa)}
                    </span>
                    <p className="text-[11px] text-[#2A2420]/55">
                      ({formatFCFA(order.unit_price_fcfa)} / u.)
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 text-sm text-[#2A2420] sm:grid-cols-3 border-t border-[#2A2420]/10 pt-3">
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#2A2420]/50">
                      Client
                    </span>
                    <span className="font-medium">{order.customer_name}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#2A2420]/50">
                      WhatsApp
                    </span>
                    <a
                      href={waClientUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#1b8a44] hover:underline"
                    >
                      {order.customer_phone}
                    </a>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#2A2420]/50">
                      E-mail
                    </span>
                    <span className="break-all text-[#2A2420]/80">
                      {order.customer_email}
                    </span>
                  </div>
                </div>

                {(order.delivery_address || order.note) && (
                  <div className="rounded-xl border border-[#2A2420]/10 bg-[#F6EFE4]/70 px-3.5 py-2.5 text-xs text-[#2A2420]/85 space-y-1">
                    {order.delivery_address && (
                      <p>
                        <strong className="text-[#b55414]">Adresse :</strong>{" "}
                        {order.delivery_address}
                      </p>
                    )}
                    {order.note && (
                      <p>
                        <strong className="text-[#b55414]">Note :</strong>{" "}
                        {order.note}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2A2420]/10 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        "pending",
                        "preparing",
                        "ready",
                        "delivered",
                        "cancelled",
                      ] as const
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={order.status === st}
                        onClick={() => handleStatusChange(order.id, st)}
                        className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                          order.status === st
                            ? "border-[#E8792B] bg-[#E8792B] text-white"
                            : "border-[#2A2420]/15 bg-white text-[#2A2420]/75 hover:border-[#E8792B]"
                        } disabled:cursor-default`}
                      >
                        {STATUS_META[st].label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={waClientUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[34px] inline-flex items-center rounded-lg bg-[#25D366]/15 border border-[#25D366]/45 px-3 py-1 text-xs font-semibold text-[#156934] hover:bg-[#25D366]/25 transition"
                    >
                      Contacter WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(order.id)}
                      className="min-h-[34px] rounded-lg border border-[#B5523B]/35 px-3 py-1 text-xs font-medium text-[#8C3320] hover:bg-[#B5523B]/10 transition cursor-pointer"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
