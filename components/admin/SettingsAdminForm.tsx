"use client";

import { useActionState } from "react";
import {
  updateSettingsAction,
  type SettingsAdminState,
} from "@/app/admin/(protected)/parametres/actions";
import type { PublicSettings } from "@/lib/settings";

const initialState: SettingsAdminState = {};

export function SettingsAdminForm({
  settings,
  capacityPerSlot,
}: {
  settings: PublicSettings;
  capacityPerSlot: number;
}) {
  const [state, formAction, isSaving] = useActionState(
    updateSettingsAction,
    initialState
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2A2420]">
          Paramètres, Réseaux & Carte
        </h1>
        <p className="text-sm text-[#2A2420]/70">
          Laissez un réseau vide pour masquer son bouton sur le site.
        </p>
      </div>

      {state.success && (
        <div className="rounded-xl border border-[#2F5D3A]/40 bg-[#2F5D3A]/10 px-4 py-3 text-sm font-medium text-[#2F5D3A]">
          {state.success}
        </div>
      )}
      {state.error && (
        <div className="rounded-xl border border-[#B5523B] bg-[#B5523B]/10 px-4 py-3 text-sm font-medium text-[#8C3320]">
          {state.error}
        </div>
      )}

      <form
        action={formAction}
        className="rounded-2xl border border-[#C9973A]/40 bg-white p-6 shadow-sm space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-wa" className="block text-sm font-medium mb-1">
              Numéro WhatsApp *
            </label>
            <input
              id="st-wa"
              name="whatsapp_number"
              type="tel"
              required
              defaultValue={settings.whatsapp_number}
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="st-phone" className="block text-sm font-medium mb-1">
              Téléphone affiché
            </label>
            <input
              id="st-phone"
              name="phone"
              type="tel"
              defaultValue={settings.phone ?? ""}
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="st-email" className="block text-sm font-medium mb-1">
              E-mail de contact
            </label>
            <input
              id="st-email"
              name="email"
              type="email"
              defaultValue={settings.email ?? ""}
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="st-cap" className="block text-sm font-medium mb-1">
              Capacité par créneau (couverts)
            </label>
            <input
              id="st-cap"
              name="capacity_per_slot"
              type="number"
              min={1}
              max={500}
              defaultValue={capacityPerSlot}
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="st-fb" className="block text-sm font-medium mb-1">
              Facebook (URL complète)
            </label>
            <input
              id="st-fb"
              name="facebook_url"
              type="url"
              defaultValue={settings.facebook_url ?? ""}
              placeholder="https://www.facebook.com/..."
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="st-ig" className="block text-sm font-medium mb-1">
              Instagram (URL complète)
            </label>
            <input
              id="st-ig"
              name="instagram_url"
              type="url"
              defaultValue={settings.instagram_url ?? ""}
              placeholder="https://www.instagram.com/..."
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="st-x" className="block text-sm font-medium mb-1">
              X / Twitter (URL complète)
            </label>
            <input
              id="st-x"
              name="x_url"
              type="url"
              defaultValue={settings.x_url ?? ""}
              placeholder="https://x.com/..."
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="st-tg" className="block text-sm font-medium mb-1">
              Telegram (URL complète)
            </label>
            <input
              id="st-tg"
              name="telegram_url"
              type="url"
              defaultValue={settings.telegram_url ?? ""}
              placeholder="https://t.me/..."
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="st-lat" className="block text-sm font-medium mb-1">
              Latitude Google Maps
            </label>
            <input
              id="st-lat"
              name="map_lat"
              type="number"
              step="any"
              required
              defaultValue={settings.map_lat}
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="st-lng" className="block text-sm font-medium mb-1">
              Longitude Google Maps
            </label>
            <input
              id="st-lng"
              name="map_lng"
              type="number"
              step="any"
              required
              defaultValue={settings.map_lng}
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="st-label" className="block text-sm font-medium mb-1">
            Libellé du repère sur la carte
          </label>
          <input
            id="st-label"
            name="map_label"
            type="text"
            required
            defaultValue={settings.map_label}
            className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="min-h-[44px] rounded-xl bg-[#E8792B] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          {isSaving ? "Enregistrement…" : "Enregistrer les paramètres"}
        </button>
      </form>
    </div>
  );
}
