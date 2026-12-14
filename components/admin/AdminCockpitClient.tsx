"use client";

import { useState } from "react";
import { AdminAnalyticsDashboard } from "@/components/admin/AdminAnalyticsDashboard";
import {
  MenuAdminTable,
  type CategoryRow,
  type MenuItemRow,
} from "@/components/admin/MenuAdminTable";
import {
  OrdersAdminList,
  type AdminOrderRow,
} from "@/components/admin/OrdersAdminList";
import {
  ReservationsAdminList,
  type AdminReservationRow,
} from "@/components/admin/ReservationsAdminList";
import { SettingsAdminForm } from "@/components/admin/SettingsAdminForm";
import type {
  AnalyticsMessageRow,
  AnalyticsReviewRow,
} from "@/lib/analytics-export";
import type { PublicSettings } from "@/lib/settings";

type CockpitTab =
  | "analytique"
  | "commandes"
  | "reservations"
  | "menu"
  | "parametres";

export function AdminCockpitClient({
  categories,
  items,
  orders,
  reservations,
  reviews,
  messages,
  settings,
  capacityPerSlot,
}: {
  categories: CategoryRow[];
  items: MenuItemRow[];
  orders: AdminOrderRow[];
  reservations: AdminReservationRow[];
  reviews: AnalyticsReviewRow[];
  messages: AnalyticsMessageRow[];
  settings: PublicSettings;
  capacityPerSlot: number;
}) {
  const [activeTab, setActiveTab] = useState<CockpitTab>("analytique");

  const pendingOrdersCount = orders.filter((o) => o.status === "pending").length;
  const pendingReservationsCount = reservations.filter(
    (r) => r.status === "pending"
  ).length;

  const tabs: {
    id: CockpitTab;
    label: string;
    badge?: number;
    badgeColor?: string;
  }[] = [
    { id: "analytique", label: "📊 Analytique & Excel" },
    { id: "menu", label: "Menu", badge: items.length },
    {
      id: "commandes",
      label: "Commandes",
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : orders.length,
      badgeColor:
        pendingOrdersCount > 0
          ? "bg-[#25D366] text-[#141110]"
          : "bg-[#2A2420]/10 text-[#2A2420]",
    },
    {
      id: "reservations",
      label: "Réservations",
      badge:
        pendingReservationsCount > 0
          ? pendingReservationsCount
          : reservations.length,
      badgeColor:
        pendingReservationsCount > 0
          ? "bg-[#E8792B] text-white"
          : "bg-[#2A2420]/10 text-[#2A2420]",
    },
    { id: "parametres", label: "Paramètres & GPS" },
  ];

  return (
    <div className="space-y-5">
      {/* Barre d'onglets instantanée (0 ms côté client) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2A2420]/10 bg-white p-2 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#141110] text-white shadow-sm"
                    : "text-[#2A2420]/75 hover:bg-[#F6EFE4] hover:text-[#2A2420]"
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : tab.badgeColor ?? "bg-[#2A2420]/10 text-[#2A2420]"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 px-3 text-xs font-medium text-[#2F5D3A]">
          <span className="h-2 w-2 rounded-full bg-[#25D366]" />
          Navigation instantanée
        </span>
      </div>

      {/* Contenu affiché instantanément sans rechargement */}
      {activeTab === "analytique" && (
        <AdminAnalyticsDashboard
          orders={orders}
          reservations={reservations}
          reviews={reviews}
          messages={messages}
        />
      )}

      {activeTab === "menu" && (
        <MenuAdminTable categories={categories} items={items} />
      )}

      {activeTab === "commandes" && (
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-[#2A2420]">
              Commandes en ligne ({orders.length})
            </h1>
            <p className="text-sm text-[#2A2420]/70">
              Changez le statut en un clic et contactez le client sur WhatsApp.
            </p>
          </div>
          <OrdersAdminList initialOrders={orders} />
        </div>
      )}

      {activeTab === "reservations" && (
        <ReservationsAdminList reservations={reservations} />
      )}

      {activeTab === "parametres" && (
        <SettingsAdminForm
          settings={settings}
          capacityPerSlot={capacityPerSlot}
        />
      )}
    </div>
  );
}
