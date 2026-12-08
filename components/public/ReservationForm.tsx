"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  createReservationAction,
  type ReservationActionState,
} from "@/app/(public)/reserver/actions";
import { buildWhatsAppUrl, RESTAURANT_CONFIG } from "@/lib/config";
import { RESERVATION_OCCASIONS } from "@/lib/validation/reservation";

const TIME_SLOTS = [
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00",
];

const initialState: ReservationActionState = {};

export function ReservationForm({
  whatsappNumber,
  minDate,
  maxDate,
}: {
  whatsappNumber: string;
  minDate: string;
  maxDate: string;
}) {
  const [state, formAction, isPending] = useActionState(
    createReservationAction,
    initialState
  );

  if (state.success && state.summary) {
    const waUrl = buildWhatsAppUrl(
      whatsappNumber,
      `Bonjour Le Maquis Moderne, je viens d'envoyer une demande de réservation pour ${state.summary.party_size} personne(s) le ${state.summary.date} à ${state.summary.time} au nom de ${state.summary.customer_name}.`
    );

    return (
      <div className="border border-[#d49653] bg-[#bfb4a3]/40 p-8 sm:p-10">
        <p className="text-[12px] font-medium uppercase tracking-[-0.012em] text-[#2c2c2c]">
          <span className="text-[#d49653]">✦</span> Demande enregistrée
        </p>
        <h2
          className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] font-light uppercase leading-[0.9] tracking-[-0.03em] text-[#2c2c2c]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Merci, {state.summary.customer_name}
        </h2>
        <p className="mt-4 text-[15px] font-medium leading-[1.4] text-[#2c2c2c]">
          Votre table pour <strong>{state.summary.party_size} personne(s)</strong>{" "}
          le <strong>{state.summary.date}</strong> à{" "}
          <strong>{state.summary.time}</strong> (heure d’Abidjan) est en attente
          de confirmation.
        </p>
        <p className="mt-2 text-[14px] text-[#615b53]">
          Nous vous confirmons votre table très rapidement par WhatsApp. Repère :{" "}
          {RESTAURANT_CONFIG.landmark}.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[3px] border border-[#2c2c2c] bg-[#2c2c2c] px-6 py-3.5 text-[13px] font-medium uppercase tracking-[-0.01em] text-[#d8cbb8] hover:bg-[#d49653] hover:border-[#d49653] hover:text-[#292622] transition-colors"
          >
            Écrire au restaurant sur WhatsApp
          </a>
          <Link
            href="/menu"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[3px] border border-[#2c2c2c] px-6 py-3.5 text-[13px] font-medium uppercase tracking-[-0.01em] text-[#2c2c2c] hover:bg-[#2c2c2c] hover:text-[#d8cbb8] transition-colors"
          >
            Consulter la carte
          </Link>
        </div>
      </div>
    );
  }

  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-6 border border-[#b6ab9c] bg-[#d8cbb8] p-6 sm:p-10">
      {/* Honeypot anti-bot caché */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Site web</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.error && (
        <div
          role="alert"
          className="border border-[#2c2c2c] bg-[#2c2c2c] px-4 py-3 text-[13px] font-medium text-[#d8cbb8]"
        >
          {state.error}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="date" className="block text-[12px] font-medium uppercase tracking-[-0.012em] text-[#615b53] mb-2">
            Date *
          </label>
          <input
            id="date"
            name="date"
            type="date"
            required
            min={minDate}
            max={maxDate}
            className="w-full min-h-[44px] rounded-[3px] border border-[#b6ab9c] bg-[#f6efe4]/60 px-3.5 py-2.5 text-[14px] text-[#2c2c2c] focus:border-[#2c2c2c] focus:outline-none"
          />
          {fe.date && <p className="mt-1 text-[12px] text-[#8C3320]">{fe.date}</p>}
        </div>

        <div>
          <label htmlFor="time" className="block text-[12px] font-medium uppercase tracking-[-0.012em] text-[#615b53] mb-2">
            Heure (Abidjan) *
          </label>
          <select
            id="time"
            name="time"
            required
            defaultValue="20:00"
            className="w-full min-h-[44px] rounded-[3px] border border-[#b6ab9c] bg-[#f6efe4]/60 px-3.5 py-2.5 text-[14px] text-[#2c2c2c] focus:border-[#2c2c2c] focus:outline-none"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          {fe.time && <p className="mt-1 text-[12px] text-[#8C3320]">{fe.time}</p>}
        </div>

        <div>
          <label htmlFor="party_size" className="block text-[12px] font-medium uppercase tracking-[-0.012em] text-[#615b53] mb-2">
            Nombre de personnes (1–30) *
          </label>
          <input
            id="party_size"
            name="party_size"
            type="number"
            min={1}
            max={30}
            required
            defaultValue={2}
            className="w-full min-h-[44px] rounded-[3px] border border-[#b6ab9c] bg-[#f6efe4]/60 px-3.5 py-2.5 text-[14px] text-[#2c2c2c] focus:border-[#2c2c2c] focus:outline-none"
          />
          {fe.party_size && <p className="mt-1 text-[12px] text-[#8C3320]">{fe.party_size}</p>}
        </div>

        <div>
          <label htmlFor="occasion" className="block text-[12px] font-medium uppercase tracking-[-0.012em] text-[#615b53] mb-2">
            Occasion
          </label>
          <select
            id="occasion"
            name="occasion"
            defaultValue="Repas entre amis"
            className="w-full min-h-[44px] rounded-[3px] border border-[#b6ab9c] bg-[#f6efe4]/60 px-3.5 py-2.5 text-[14px] text-[#2c2c2c] focus:border-[#2c2c2c] focus:outline-none"
          >
            {RESERVATION_OCCASIONS.map((occ) => (
              <option key={occ} value={occ}>
                {occ}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="customer_name" className="block text-[12px] font-medium uppercase tracking-[-0.012em] text-[#615b53] mb-2">
            Nom complet *
          </label>
          <input
            id="customer_name"
            name="customer_name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            placeholder="Ex : Kouassi Yao"
            className="w-full min-h-[44px] rounded-[3px] border border-[#b6ab9c] bg-[#f6efe4]/60 px-3.5 py-2.5 text-[14px] text-[#2c2c2c] placeholder:text-[#978e81] focus:border-[#2c2c2c] focus:outline-none"
          />
          {fe.customer_name && <p className="mt-1 text-[12px] text-[#8C3320]">{fe.customer_name}</p>}
        </div>

        <div>
          <label htmlFor="phone" className="block text-[12px] font-medium uppercase tracking-[-0.012em] text-[#615b53] mb-2">
            Téléphone (WhatsApp) *
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            placeholder="07 07 12 34 56"
            className="w-full min-h-[44px] rounded-[3px] border border-[#b6ab9c] bg-[#f6efe4]/60 px-3.5 py-2.5 text-[14px] text-[#2c2c2c] placeholder:text-[#978e81] focus:border-[#2c2c2c] focus:outline-none"
          />
          {fe.phone && <p className="mt-1 text-[12px] text-[#8C3320]">{fe.phone}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="email" className="block text-[12px] font-medium uppercase tracking-[-0.012em] text-[#615b53] mb-2">
          E-mail (facultatif — pour recevoir un accusé de réception)
        </label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="vous@exemple.com"
          className="w-full min-h-[44px] rounded-[3px] border border-[#b6ab9c] bg-[#f6efe4]/60 px-3.5 py-2.5 text-[14px] text-[#2c2c2c] placeholder:text-[#978e81] focus:border-[#2c2c2c] focus:outline-none"
        />
        {fe.email && <p className="mt-1 text-[12px] text-[#8C3320]">{fe.email}</p>}
      </div>

      <div>
        <label htmlFor="note" className="block text-[12px] font-medium uppercase tracking-[-0.012em] text-[#615b53] mb-2">
          Demande spéciale (allergies, table en terrasse, gâteau…)
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          maxLength={500}
          placeholder="Précisez toute attention particulière (500 caractères max)..."
          className="w-full rounded-[3px] border border-[#b6ab9c] bg-[#f6efe4]/60 px-3.5 py-2.5 text-[14px] text-[#2c2c2c] placeholder:text-[#978e81] focus:border-[#2c2c2c] focus:outline-none"
        />
        {fe.note && <p className="mt-1 text-[12px] text-[#8C3320]">{fe.note}</p>}
      </div>

      <div>
        <label className="flex items-start gap-3 min-h-[44px] cursor-pointer text-[13px] leading-[1.4] text-[#2c2c2c]">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-1 h-4 w-4 accent-[#2c2c2c]"
          />
          <span>
            J’accepte que mes informations soient utilisées pour gérer ma
            réservation, conformément à la{" "}
            <Link
              href="/mentions-legales#confidentialite"
              className="underline underline-offset-4 hover:text-[#615b53]"
            >
              politique de confidentialité
            </Link>
            .
          </span>
        </label>
        {fe.consent && <p className="mt-1 text-[12px] text-[#8C3320]">{fe.consent}</p>}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full sm:w-auto min-h-[44px] rounded-[3px] border border-[#2c2c2c] bg-[#2c2c2c] px-8 py-4 text-[14px] font-medium uppercase tracking-[-0.01em] text-[#d8cbb8] transition-colors duration-[400ms] hover:bg-[#d49653] hover:border-[#d49653] hover:text-[#292622] disabled:opacity-60 cursor-pointer"
      >
        {isPending ? "Envoi en cours…" : "Confirmer la demande"}
      </button>
    </form>
  );
}
