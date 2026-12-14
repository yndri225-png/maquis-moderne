"use client";

import { useMemo, useState } from "react";
import type { AdminOrderRow } from "@/components/admin/OrdersAdminList";
import type { AdminReservationRow } from "@/components/admin/ReservationsAdminList";
import {
  exportAnalyticsToExcel,
  exportOrdersToCsv,
  exportReservationsToCsv,
  type AnalyticsMessageRow,
  type AnalyticsReviewRow,
  type DailyBucket,
} from "@/lib/analytics-export";
import { formatFCFA } from "@/lib/config";

type PresetKey = "today" | "7d" | "30d" | "month" | "prev_month" | "all" | "custom";

function toLocalYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getPresetRange(preset: Exclude<PresetKey, "custom">): {
  start: string;
  end: string;
  label: string;
} {
  const now = new Date();
  const today = toLocalYmd(now);

  switch (preset) {
    case "today":
      return { start: today, end: today, label: "Aujourd'hui" };
    case "7d": {
      const d = new Date(now);
      d.setDate(d.getDate() - 6);
      return { start: toLocalYmd(d), end: today, label: "7 derniers jours" };
    }
    case "30d": {
      const d = new Date(now);
      d.setDate(d.getDate() - 29);
      return { start: toLocalYmd(d), end: today, label: "30 derniers jours" };
    }
    case "month": {
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      return { start: toLocalYmd(first), end: today, label: "Ce mois-ci" };
    }
    case "prev_month": {
      const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const last = new Date(now.getFullYear(), now.getMonth(), 0);
      return {
        start: toLocalYmd(first),
        end: toLocalYmd(last),
        label: "Mois dernier",
      };
    }
    case "all":
      return { start: "", end: "", label: "Depuis le début" };
  }
}

function inDateRange(isoTimestamp: string, start: string, end: string): boolean {
  const day = isoTimestamp.slice(0, 10);
  if (start && day < start) return false;
  if (end && day > end) return false;
  return true;
}

export function AdminAnalyticsDashboard({
  orders,
  reservations,
  reviews,
  messages,
}: {
  orders: AdminOrderRow[];
  reservations: AdminReservationRow[];
  reviews: AnalyticsReviewRow[];
  messages: AnalyticsMessageRow[];
}) {
  const initial = getPresetRange("30d");
  const [preset, setPreset] = useState<PresetKey>("30d");
  const [startDate, setStartDate] = useState(initial.start);
  const [endDate, setEndDate] = useState(initial.end);
  const [chartMetric, setChartMetric] = useState<"revenue" | "reservations">(
    "revenue"
  );
  const [hoveredDay, setHoveredDay] = useState<DailyBucket | null>(null);

  const selectPreset = (key: Exclude<PresetKey, "custom">) => {
    const r = getPresetRange(key);
    setPreset(key);
    setStartDate(r.start);
    setEndDate(r.end);
  };

  const periodLabel = useMemo(() => {
    if (preset !== "custom") {
      return getPresetRange(preset).label;
    }
    return `Du ${startDate || "début"} au ${endDate || "aujourd'hui"}`;
  }, [preset, startDate, endDate]);

  // Filtrage ultra-rapide en mémoire (0 ms)
  const filtered = useMemo(() => {
    const fOrders = orders.filter((o) =>
      inDateRange(o.created_at, startDate, endDate)
    );
    const fReservations = reservations.filter((r) =>
      inDateRange(r.reserved_at, startDate, endDate)
    );
    const fReviews = reviews.filter((rv) =>
      inDateRange(rv.created_at, startDate, endDate)
    );
    const fMessages = messages.filter((m) =>
      inDateRange(m.created_at, startDate, endDate)
    );
    return { fOrders, fReservations, fReviews, fMessages };
  }, [orders, reservations, reviews, messages, startDate, endDate]);

  // KPIs de la période sélectionnée
  const kpis = useMemo(() => {
    const activeOrders = filtered.fOrders.filter((o) => o.status !== "cancelled");
    const totalRevenueFcfa = activeOrders.reduce(
      (sum, o) => sum + (o.total_fcfa ?? 0),
      0
    );
    const deliveredOrdersCount = filtered.fOrders.filter(
      (o) => o.status === "delivered"
    ).length;
    const cancelledOrdersCount = filtered.fOrders.filter(
      (o) => o.status === "cancelled"
    ).length;
    const averageBasketFcfa =
      activeOrders.length > 0 ? totalRevenueFcfa / activeOrders.length : 0;

    const activeRes = filtered.fReservations.filter(
      (r) => r.status !== "cancelled"
    );
    const totalCovers = activeRes.reduce(
      (sum, r) => sum + (r.party_size ?? 0),
      0
    );

    const averageRating =
      filtered.fReviews.length > 0
        ? filtered.fReviews.reduce((s, r) => s + r.rating, 0) /
          filtered.fReviews.length
        : 0;

    return {
      totalRevenueFcfa,
      ordersCount: filtered.fOrders.length,
      deliveredOrdersCount,
      cancelledOrdersCount,
      averageBasketFcfa,
      reservationsCount: filtered.fReservations.length,
      totalCovers,
      reviewsCount: filtered.fReviews.length,
      averageRating,
      messagesCount: filtered.fMessages.length,
      unreadMessagesCount: filtered.fMessages.filter((m) => !m.is_read).length,
    };
  }, [filtered]);

  // Comparatifs rapides (Aujourd'hui / 7j / 30j / Ce mois)
  const quickSummaries = useMemo(() => {
    const keys: Exclude<PresetKey, "custom" | "all" | "prev_month">[] = [
      "today",
      "7d",
      "30d",
      "month",
    ];
    return keys.map((k) => {
      const r = getPresetRange(k);
      const ords = orders.filter(
        (o) =>
          o.status !== "cancelled" && inDateRange(o.created_at, r.start, r.end)
      );
      const res = reservations.filter(
        (rv) =>
          rv.status !== "cancelled" &&
          inDateRange(rv.reserved_at, r.start, r.end)
      );
      return {
        key: k,
        label: r.label,
        ordersCount: ords.length,
        revenueFcfa: ords.reduce((s, o) => s + o.total_fcfa, 0),
        reservationsCount: res.length,
        covers: res.reduce((s, rv) => s + rv.party_size, 0),
      };
    });
  }, [orders, reservations]);

  // Agrégation jour par jour pour le graphique & l'onglet Excel "Journal Quotidien"
  const dailyBuckets = useMemo(() => {
    const map = new Map<string, DailyBucket>();

    const ensure = (date: string): DailyBucket => {
      let existing = map.get(date);
      if (!existing) {
        existing = {
          date,
          ordersCount: 0,
          revenueFcfa: 0,
          reservationsCount: 0,
          coversCount: 0,
          reviewsCount: 0,
          messagesCount: 0,
        };
        map.set(date, existing);
      }
      return existing;
    };

    // Si une plage <= 45 jours est définie, on pré-remplit les jours vides pour un graphique continu
    if (startDate && endDate) {
      const s = new Date(`${startDate}T00:00:00`);
      const e = new Date(`${endDate}T00:00:00`);
      const diffDays = Math.round((e.getTime() - s.getTime()) / 86400000);
      if (diffDays >= 0 && diffDays <= 45) {
        for (let i = 0; i <= diffDays; i++) {
          const d = new Date(s);
          d.setDate(s.getDate() + i);
          ensure(toLocalYmd(d));
        }
      }
    }

    for (const o of filtered.fOrders) {
      const b = ensure(o.created_at.slice(0, 10));
      b.ordersCount += 1;
      if (o.status !== "cancelled") {
        b.revenueFcfa += o.total_fcfa;
      }
    }
    for (const r of filtered.fReservations) {
      const b = ensure(r.reserved_at.slice(0, 10));
      b.reservationsCount += 1;
      if (r.status !== "cancelled") {
        b.coversCount += r.party_size;
      }
    }
    for (const rv of filtered.fReviews) {
      ensure(rv.created_at.slice(0, 10)).reviewsCount += 1;
    }
    for (const m of filtered.fMessages) {
      ensure(m.created_at.slice(0, 10)).messagesCount += 1;
    }

    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [filtered, startDate, endDate]);

  // Top plats commandés
  const topDishes = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const o of filtered.fOrders) {
      if (o.status === "cancelled") continue;
      const cur = map.get(o.item_name) ?? {
        name: o.item_name,
        qty: 0,
        revenue: 0,
      };
      cur.qty += o.quantity;
      cur.revenue += o.total_fcfa;
      map.set(o.item_name, cur);
    }
    return Array.from(map.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6);
  }, [filtered.fOrders]);

  // Répartition par mode de commande
  const modeBreakdown = useMemo(() => {
    const counts = { sur_place: 0, a_emporter: 0, livraison: 0 };
    for (const o of filtered.fOrders) {
      if (o.status === "cancelled") continue;
      if (o.delivery_mode in counts) {
        counts[o.delivery_mode as keyof typeof counts] += 1;
      }
    }
    const total = counts.sur_place + counts.a_emporter + counts.livraison || 1;
    return [
      { label: "Sur place", count: counts.sur_place, pct: Math.round((counts.sur_place / total) * 100), color: "bg-[#141110]" },
      { label: "À emporter", count: counts.a_emporter, pct: Math.round((counts.a_emporter / total) * 100), color: "bg-[#E8792B]" },
      { label: "Livraison Abidjan", count: counts.livraison, pct: Math.round((counts.livraison / total) * 100), color: "bg-[#25D366]" },
    ];
  }, [filtered.fOrders]);

  const maxDailyRevenue = Math.max(
    1,
    ...dailyBuckets.map((d) => d.revenueFcfa)
  );
  const maxDailyReservations = Math.max(
    1,
    ...dailyBuckets.map((d) => d.reservationsCount)
  );
  const maxDishQty = Math.max(1, ...topDishes.map((d) => d.qty));

  const handleExportExcel = () => {
    exportAnalyticsToExcel({
      periodLabel,
      startDate,
      endDate,
      kpis,
      daily: dailyBuckets,
      orders: filtered.fOrders,
      reservations: filtered.fReservations,
      reviews: filtered.fReviews,
      messages: filtered.fMessages,
    });
  };

  const handleExportCsv = () => {
    exportOrdersToCsv(
      filtered.fOrders,
      `${startDate || "debut"}_au_${endDate || toLocalYmd(new Date())}`
    );
  };

  const handleExportReservationsCsv = () => {
    exportReservationsToCsv(
      filtered.fReservations,
      `${startDate || "debut"}_au_${endDate || toLocalYmd(new Date())}`
    );
  };

  return (
    <div className="space-y-6">
      {/* En-tête + Exports Excel / CSV */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E8792B]">
            Analytique &amp; Reporting
          </p>
          <h1 className="text-2xl font-bold text-[#2A2420]">
            Tableau de bord — {periodLabel}
          </h1>
          <p className="text-sm text-[#2A2420]/70">
            Commandes, réservations, avis et messages consolidés sur votre plage de dates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#2F5D3A] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#244a2d] transition cursor-pointer"
          >
            <span>📊 Exporter Excel (.xls)</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#2A2420]/20 bg-white px-4 py-2 text-sm font-semibold text-[#2A2420] shadow-sm hover:border-[#E8792B] transition cursor-pointer"
          >
            <span>📄 CSV Commandes</span>
          </button>
          <button
            type="button"
            onClick={handleExportReservationsCsv}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#2A2420]/20 bg-white px-4 py-2 text-sm font-semibold text-[#2A2420] shadow-sm hover:border-[#2F5D3A] transition cursor-pointer"
          >
            <span>📅 CSV Réservations (Power BI)</span>
          </button>
        </div>
      </div>

      {/* Sélecteur de plage de dates & raccourcis */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#2A2420]/10 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: "today", label: "Aujourd'hui" },
              { key: "7d", label: "7 jours" },
              { key: "30d", label: "30 jours" },
              { key: "month", label: "Ce mois" },
              { key: "prev_month", label: "Mois dernier" },
              { key: "all", label: "Tout" },
            ] as const
          ).map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => selectPreset(p.key)}
              className={`min-h-[36px] rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                preset === p.key
                  ? "bg-[#E8792B] text-white shadow-sm"
                  : "bg-[#2A2420]/5 text-[#2A2420]/75 hover:bg-[#2A2420]/10"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[#2A2420]/70">Créneau :</span>
          <input
            type="date"
            aria-label="Date de début"
            value={startDate}
            onChange={(e) => {
              setPreset("custom");
              setStartDate(e.target.value);
            }}
            className="min-h-[36px] rounded-lg border border-[#2A2420]/20 bg-[#F6EFE4]/50 px-2.5 py-1 text-xs font-medium text-[#2A2420] focus:border-[#E8792B] focus:outline-none"
          />
          <span className="text-[#2A2420]/50">au</span>
          <input
            type="date"
            aria-label="Date de fin"
            value={endDate}
            onChange={(e) => {
              setPreset("custom");
              setEndDate(e.target.value);
            }}
            className="min-h-[36px] rounded-lg border border-[#2A2420]/20 bg-[#F6EFE4]/50 px-2.5 py-1 text-xs font-medium text-[#2A2420] focus:border-[#E8792B] focus:outline-none"
          />
        </div>
      </div>

      {/* Comparatif instantané Jour / Semaine / Mois */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quickSummaries.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => selectPreset(s.key)}
            className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
              preset === s.key
                ? "border-[#E8792B] bg-white shadow-md ring-1 ring-[#E8792B]/30"
                : "border-[#2A2420]/10 bg-white/80 hover:bg-white shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2A2420]/55">
                {s.label}
              </span>
              <span className="text-xs font-bold text-[#E8792B]">
                {s.ordersCount} cmd
              </span>
            </div>
            <p className="mt-1.5 text-xl font-bold text-[#2A2420]">
              {formatFCFA(s.revenueFcfa)}
            </p>
            <p className="mt-1 text-xs text-[#2A2420]/65">
              {s.reservationsCount} résa · {s.covers} couverts
            </p>
          </button>
        ))}
      </div>

      {/* KPIs détaillés de la période */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#2A2420]/10 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2A2420]/55">
            Chiffre d&apos;affaires
          </span>
          <p className="mt-2 text-2xl font-bold text-[#E8792B]">
            {formatFCFA(kpis.totalRevenueFcfa)}
          </p>
          <p className="mt-1 text-xs text-[#2A2420]/65">
            Panier moyen : {formatFCFA(Math.round(kpis.averageBasketFcfa))}
          </p>
        </div>

        <div className="rounded-2xl border border-[#2A2420]/10 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2A2420]/55">
            Commandes
          </span>
          <p className="mt-2 text-2xl font-bold text-[#2A2420]">
            {kpis.ordersCount}
          </p>
          <p className="mt-1 text-xs text-[#2A2420]/65">
            {kpis.deliveredOrdersCount} livrées · {kpis.cancelledOrdersCount}{" "}
            annulées
          </p>
        </div>

        <div className="rounded-2xl border border-[#2A2420]/10 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2A2420]/55">
            Réservations &amp; Couverts
          </span>
          <p className="mt-2 text-2xl font-bold text-[#2A2420]">
            {kpis.reservationsCount}{" "}
            <span className="text-sm font-medium text-[#2A2420]/60">
              ({kpis.totalCovers} pers.)
            </span>
          </p>
          <p className="mt-1 text-xs text-[#2A2420]/65">
            Sur la plage sélectionnée
          </p>
        </div>

        <div className="rounded-2xl border border-[#2A2420]/10 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2A2420]/55">
            Avis &amp; Messages
          </span>
          <p className="mt-2 text-2xl font-bold text-[#2A2420]">
            {kpis.reviewsCount} avis{" "}
            <span className="text-sm font-semibold text-[#C9973A]">
              ★ {kpis.averageRating > 0 ? kpis.averageRating.toFixed(1) : "—"}
            </span>
          </p>
          <p className="mt-1 text-xs text-[#2A2420]/65">
            {kpis.messagesCount} messages ({kpis.unreadMessagesCount} non lus)
          </p>
        </div>
      </div>

      {/* Graphique d'évolution journalière (CA ou Réservations/jour) */}
      <div className="rounded-2xl border border-[#2A2420]/10 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#2A2420]">
              {chartMetric === "revenue"
                ? "Évolution journalière du chiffre d'affaires"
                : "Nombre de réservations par jour"}
            </h2>
            <p className="text-xs text-[#2A2420]/60">
              Survolez une barre pour voir le détail complet de la journée.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full bg-[#2A2420]/5 p-1">
              <button
                type="button"
                onClick={() => setChartMetric("revenue")}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  chartMetric === "revenue"
                    ? "bg-[#E8792B] text-white"
                    : "text-[#2A2420]/70 hover:text-[#2A2420]"
                }`}
              >
                CA (FCFA)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric("reservations")}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  chartMetric === "reservations"
                    ? "bg-[#2F5D3A] text-white"
                    : "text-[#2A2420]/70 hover:text-[#2A2420]"
                }`}
              >
                Réservations / jour
              </button>
            </div>
            {hoveredDay && (
              <div className="rounded-xl border border-[#E8792B]/30 bg-[#F6EFE4] px-3.5 py-1.5 text-xs font-medium text-[#2A2420]">
                <strong>{hoveredDay.date}</strong> :{" "}
                {formatFCFA(hoveredDay.revenueFcfa)} · {hoveredDay.ordersCount}{" "}
                cmd · {hoveredDay.reservationsCount} résa (
                {hoveredDay.coversCount} pers.)
              </div>
            )}
          </div>
        </div>

        {dailyBuckets.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#2A2420]/55">
            Aucune activité enregistrée sur cette plage de dates.
          </div>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div className="flex min-w-[520px] items-end gap-1.5 h-52 pt-4 px-1 border-b border-[#2A2420]/10">
              {dailyBuckets.map((day) => {
                const val =
                  chartMetric === "revenue"
                    ? day.revenueFcfa
                    : day.reservationsCount;
                const maxVal =
                  chartMetric === "revenue"
                    ? maxDailyRevenue
                    : maxDailyReservations;
                const heightPct = Math.max(
                  val > 0 ? 10 : 2,
                  Math.round((val / maxVal) * 100)
                );
                const activeColor =
                  chartMetric === "revenue"
                    ? "bg-[#E8792B] group-hover:bg-[#141110]"
                    : "bg-[#2F5D3A] group-hover:bg-[#141110]";
                return (
                  <div
                    key={day.date}
                    onMouseEnter={() => setHoveredDay(day)}
                    onMouseLeave={() => setHoveredDay(null)}
                    className="group flex-1 flex flex-col items-center justify-end h-full min-w-[14px] cursor-pointer"
                    title={`${day.date} : ${formatFCFA(day.revenueFcfa)} (${day.ordersCount} cmd, ${day.reservationsCount} résa)`}
                  >
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[28px] rounded-t-md transition-all ${
                        val > 0 ? activeColor : "bg-[#2A2420]/10"
                      }`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex min-w-[520px] justify-between text-[10px] text-[#2A2420]/55 mt-1.5 px-1">
              <span>{dailyBuckets[0]?.date}</span>
              {dailyBuckets.length > 2 && (
                <span>
                  {dailyBuckets[Math.floor(dailyBuckets.length / 2)]?.date}
                </span>
              )}
              <span>{dailyBuckets[dailyBuckets.length - 1]?.date}</span>
            </div>
          </div>
        )}
      </div>

      {/* Top Plats + Modes de commande */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#2A2420]/10 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#2A2420]">
            Top plats commandés
          </h2>
          {topDishes.length === 0 ? (
            <p className="text-sm text-[#2A2420]/55">
              Aucune commande sur cette période.
            </p>
          ) : (
            <div className="space-y-3">
              {topDishes.map((dish) => (
                <div key={dish.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#2A2420]">
                    <span>{dish.name}</span>
                    <span>
                      {dish.qty}× · {formatFCFA(dish.revenue)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#2A2420]/10">
                    <div
                      style={{
                        width: `${Math.round((dish.qty / maxDishQty) * 100)}%`,
                      }}
                      className="h-full rounded-full bg-[#E8792B]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#2A2420]/10 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#2A2420]">
            Modes de commande
          </h2>
          <div className="space-y-3">
            {modeBreakdown.map((m) => (
              <div key={m.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#2A2420]">
                  <span>{m.label}</span>
                  <span>
                    {m.count} ({m.pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#2A2420]/10">
                  <div
                    style={{ width: `${m.pct}%` }}
                    className={`h-full rounded-full ${m.color}`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#2A2420]/10 bg-[#F6EFE4]/70 p-3.5 text-xs text-[#2A2420]/75">
            <strong>Astuce Data Analyste :</strong> le fichier Excel (
            <code className="font-mono">.xls</code>) contient 5 onglets prêts
            pour vos tableaux croisés dynamiques (<em>Synthèse KPIs</em>,{" "}
            <em>Journal Quotidien</em>, <em>Commandes</em>,{" "}
            <em>Réservations</em>, <em>Avis &amp; Messages</em>).
          </div>
        </div>
      </div>
    </div>
  );
}
