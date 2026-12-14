"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  createReservationAction,
  type ReservationActionState,
} from "@/app/(public)/reserver/actions";
import { GlassDatePicker } from "@/components/public/GlassDatePicker";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { normalizeCIPhone } from "@/lib/phone";
import { buildWhatsAppUrl, RESTAURANT_CONFIG } from "@/lib/config";
import { RESERVATION_OCCASIONS } from "@/lib/validation/reservation";

const TIME_SLOTS = [
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
  "22:00",
];

const COURBE_EASE = [0.22, 1, 0.36, 1] as const;
const initialState: ReservationActionState = {};

export function ReservationForm({
  whatsappNumber,
  minDate,
  maxDate,
  currentAbidjanMinutes,
}: {
  whatsappNumber: string;
  minDate: string;
  maxDate: string;
  currentAbidjanMinutes: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [partySize, setPartySize] = useState(2);
  const [selectedTime, setSelectedTime] = useState("20:00");
  const [selectedOccasion, setSelectedOccasion] = useState<string>(
    RESERVATION_OCCASIONS[0]
  );
  const [selectedDate, setSelectedDate] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [noteLength, setNoteLength] = useState(0);
  const [slotCapacity, setSlotCapacity] = useState<number>(100);
  const [slotOccupancy, setSlotOccupancy] = useState<Record<string, number>>(
    {}
  );

  // Charge la disponibilité réelle des créneaux dès qu'une date est sélectionnée
  useEffect(() => {
    if (selectedDate.length !== 10) return;
    const dayOfWeek = new Date(`${selectedDate}T12:00:00Z`).getUTCDay();
    if (dayOfWeek === 1) return;

    let cancelled = false;
    fetch(`/api/availability?date=${encodeURIComponent(selectedDate)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { capacity?: number; occupancy?: Record<string, number> } | null) => {
        if (cancelled || !json) return;
        if (typeof json.capacity === "number") setSlotCapacity(json.capacity);
        if (json.occupancy) setSlotOccupancy(json.occupancy);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  const [state, formAction, isPending] = useActionState(
    createReservationAction,
    initialState
  );

  const normalizedPhonePreview =
    phoneInput.trim().length > 0 ? normalizeCIPhone(phoneInput) : null;
  const isPhoneInvalid =
    phoneInput.trim().length > 0 && normalizedPhonePreview === null;

  const isMonday =
    selectedDate.length === 10 &&
    new Date(`${selectedDate}T12:00:00Z`).getUTCDay() === 1;

  const isToday = selectedDate === minDate;

  function getRemainingForSlot(slot: string): number {
    const booked = slotOccupancy[slot] ?? 0;
    return Math.max(0, slotCapacity - booked);
  }

  function isSlotFull(slot: string): boolean {
    if (selectedDate.length !== 10) return false;
    return getRemainingForSlot(slot) < partySize;
  }

  function isSlotDisabled(slot: string): boolean {
    if (isSlotFull(slot)) return true;
    if (!isToday) return false;
    const [hh, mm] = slot.split(":").map(Number);
    const slotMinutes = hh * 60 + mm;
    // Impose un créneau au moins 60 minutes après l'heure actuelle d'Abidjan
    return slotMinutes < currentAbidjanMinutes + 60;
  }

  const availableSlotsToday = TIME_SLOTS.filter((s) => !isSlotDisabled(s));
  const noSlotsLeftToday = isToday && availableSlotsToday.length === 0;
  const effectiveTime = isSlotDisabled(selectedTime)
    ? (availableSlotsToday[0] ?? "")
    : selectedTime;

  if (state.success && state.summary) {
    const waUrl = buildWhatsAppUrl(
      whatsappNumber,
      `Bonjour Le Maquis Moderne, je viens d'envoyer une demande de réservation pour ${state.summary.party_size} personne(s) le ${state.summary.date} à ${state.summary.time} au nom de ${state.summary.customer_name}.`
    );

    return (
      <motion.div
        initial={
          shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }
        }
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: COURBE_EASE }}
        className="rounded-2xl border border-[#25D366]/50 bg-[#241A11]/75 p-8 sm:p-10 backdrop-blur-xl shadow-2xl"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-[#2F6B3A] px-3.5 py-1 text-xs font-medium uppercase tracking-wider text-[#F5EBDD]">
          ✓ Demande enregistrée
        </span>
        <h2
          className="mt-4 font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.02em] text-[#F5EBDD]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Merci,{" "}
          <span
            className="italic font-normal text-[#E8742C]"
            style={{ fontFamily: "var(--font-accent)" }}
          >
            {state.summary.customer_name}
          </span>
        </h2>
        <p className="mt-4 text-base text-[#F5EBDD] leading-[1.6]">
          Votre table pour{" "}
          <strong>{state.summary.party_size} personne(s)</strong> le{" "}
          <strong>{state.summary.date}</strong> à{" "}
          <strong>{state.summary.time}</strong> (heure d’Abidjan) est en attente
          de confirmation.
        </p>
        <p className="mt-1.5 text-sm text-[#F5EBDD]/90">
          Numéro WhatsApp enregistré :{" "}
          <strong className="text-[#4ade80]">{state.summary.phone}</strong>
        </p>

        {state.summary.emailSent && state.summary.email && (
          <p className="mt-2 rounded-lg border border-[#2F6B3A]/60 bg-[#2F6B3A]/20 px-4 py-2.5 text-sm text-[#F5EBDD]">
            Un e-mail récapitulatif vient d’être envoyé à{" "}
            <strong>{state.summary.email}</strong>.
          </p>
        )}

        {!state.summary.emailSent && state.summary.emailError && (
          <p className="mt-2 rounded-lg border border-[#E8742C]/50 bg-[#E8742C]/15 px-4 py-2.5 text-sm text-[#F5EBDD]">
            L’e-mail récapitulatif n’a pas pu être envoyé, mais votre réservation est bien enregistrée.
          </p>
        )}

        <p className="mt-3 text-sm text-[#CBBBA8]">
          Nous vous confirmons votre table très rapidement par WhatsApp. Repère :{" "}
          {RESTAURANT_CONFIG.landmark}.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#25D366]/50 bg-[#25D366]/20 px-6 py-3 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#25D366]/35 transition-all"
          >
            Écrire au restaurant sur WhatsApp
          </a>
          <Link
            href="/menu"
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#F5EBDD]/30 bg-[#1A120B]/50 px-6 py-3 text-sm font-medium text-[#F5EBDD] backdrop-blur-md hover:border-[#E8742C] transition-colors"
          >
            Consulter la carte
          </Link>
        </div>
      </motion.div>
    );
  }

  const fe = state.fieldErrors ?? {};
  const vals = state.values ?? {};

  return (
    <motion.form
      action={formAction}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: COURBE_EASE }}
      className="space-y-7 rounded-2xl border border-[#F5EBDD]/20 bg-[#241A11]/65 p-6 sm:p-10 backdrop-blur-xl shadow-2xl"
    >
      {/* Honeypot caché */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Site web</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="border-b border-[#F5EBDD]/15 pb-5">
        <p className="text-xs font-medium uppercase tracking-widest text-[#E8742C]">
          Réservation en 30 secondes
        </p>
        <h2
          className="mt-1 font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em] text-[#F5EBDD]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Votre{" "}
          <span
            className="italic font-normal text-[#E8742C] lowercase"
            style={{ fontFamily: "var(--font-accent)" }}
          >
            table
          </span>
        </h2>
      </div>

      {state.error && (
        <div
          role="alert"
          className="rounded-xl border border-[#E8742C] bg-[#E8742C]/20 px-4 py-3 text-sm font-medium text-[#F5EBDD]"
        >
          {state.error}
        </div>
      )}

      {/* 1. Date & Nombre de personnes */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="date"
            className="block text-xs font-medium uppercase tracking-wider text-[#CBBBA8] mb-2"
          >
            Date souhaitée *
          </label>
          <GlassDatePicker
            name="date"
            minDate={minDate}
            maxDate={maxDate}
            value={selectedDate || vals.date || ""}
            onChange={(nextDate) => setSelectedDate(nextDate)}
            hasError={Boolean(fe.date || isMonday)}
          />
          <p id="hint-date" className="mt-1.5 text-[11px] text-[#CBBBA8]/75">
            Fermé le lundi · Ouvert du mardi au dimanche (jusqu’à 60 jours)
          </p>
          {(fe.date || isMonday) && (
            <p id="err-date" className="mt-1 text-xs text-[#E8742C]">
              {fe.date ?? "Le Maquis Moderne est fermé le lundi."}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <label
              htmlFor="party_size"
              className="block text-xs font-medium uppercase tracking-wider text-[#CBBBA8]"
            >
              Nombre de personnes *
            </label>
            <span className="text-[11px] font-medium text-[#E8742C]">
              Max. 100 places
            </span>
          </div>

          <div className="flex min-h-[48px] items-center justify-between rounded-xl border border-[#F5EBDD]/20 bg-[#1A120B]/60 px-2 backdrop-blur-sm focus-within:border-[#E8742C]">
            <motion.button
              type="button"
              aria-label="Diminuer le nombre de personnes"
              whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
              onClick={() => setPartySize((p) => Math.max(1, p - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F5EBDD]/15 bg-[#241A11]/80 text-base font-semibold text-[#F5EBDD] hover:border-[#E8742C] hover:text-[#E8742C] transition-colors cursor-pointer"
            >
              −
            </motion.button>

            <input
              id="party_size"
              name="party_size"
              type="number"
              min={1}
              max={100}
              required
              value={partySize}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isNaN(v)) {
                  setPartySize(Math.max(1, Math.min(100, v)));
                }
              }}
              aria-invalid={Boolean(fe.party_size)}
              className="w-20 bg-transparent text-center text-base font-semibold text-[#F5EBDD] focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />

            <motion.button
              type="button"
              aria-label="Augmenter le nombre de personnes"
              whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
              onClick={() => setPartySize((p) => Math.min(100, p + 1))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F5EBDD]/15 bg-[#241A11]/80 text-base font-semibold text-[#F5EBDD] hover:border-[#E8742C] hover:text-[#E8742C] transition-colors cursor-pointer"
            >
              +
            </motion.button>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {[2, 4, 6, 10, 20].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPartySize(preset)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    partySize === preset
                      ? "bg-[#E8742C]/30 text-[#F5EBDD] border border-[#E8742C]/60"
                      : "bg-[#1A120B]/50 text-[#CBBBA8] border border-[#F5EBDD]/10 hover:border-[#F5EBDD]/30"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-[#CBBBA8]/80">
              Capacité du restaurant : 100 pers.
            </span>
          </div>

          {fe.party_size && (
            <p className="mt-1.5 text-xs text-[#E8742C]">{fe.party_size}</p>
          )}
        </div>
      </div>

      {/* 2. Créneaux horaires cliquables */}
      <div>
        <input type="hidden" name="time" value={effectiveTime} />
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <p className="block text-xs font-medium uppercase tracking-wider text-[#CBBBA8]">
            Heure d’arrivée (Abidjan) *
          </p>
          {isToday && (
            <span className="text-[11px] text-[#E8742C]">
              Créneaux passés désactivés (min. +1h)
            </span>
          )}
        </div>

        {noSlotsLeftToday ? (
          <p className="rounded-xl border border-[#E8742C]/50 bg-[#E8742C]/15 px-4 py-3 text-xs text-[#F5EBDD]">
            Tous les créneaux d’aujourd’hui sont déjà passés. Veuillez choisir
            une date à partir de demain.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {TIME_SLOTS.map((slot) => {
              const full = isSlotFull(slot);
              const remaining = getRemainingForSlot(slot);
              const disabled = isSlotDisabled(slot);
              const active = !disabled && effectiveTime === slot;
              return (
                <motion.button
                  key={slot}
                  type="button"
                  disabled={disabled}
                  title={
                    full
                      ? `Créneau complet (${remaining} place(s) restante(s))`
                      : disabled
                        ? "Créneau déjà passé ou trop proche"
                        : `Choisir ${slot} (${remaining} places disponibles)`
                  }
                  whileTap={
                    shouldReduceMotion || disabled ? undefined : { scale: 0.96 }
                  }
                  onClick={() => setSelectedTime(slot)}
                  className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-xs font-medium transition-all ${
                    disabled
                      ? "border-[#F5EBDD]/5 bg-[#1A120B]/30 text-[#CBBBA8]/25 line-through cursor-not-allowed"
                      : active
                        ? "border-[#E8742C]/80 bg-[#E8742C]/30 text-[#F5EBDD] backdrop-blur-md cursor-pointer"
                        : "border-[#F5EBDD]/15 bg-[#1A120B]/50 text-[#CBBBA8] hover:border-[#E8742C]/50 hover:text-[#F5EBDD] cursor-pointer"
                  }`}
                >
                  <span>{slot}</span>
                  {selectedDate.length === 10 && full && (
                    <span className="ml-1 text-[10px] no-underline text-[#E8742C]">
                      Complet
                    </span>
                  )}
                  {selectedDate.length === 10 && !full && !disabled && remaining <= 15 && (
                    <span className="ml-1 text-[10px] text-[#E8742C]">
                      ({remaining} pl.)
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}
        {fe.time && <p className="mt-1.5 text-xs text-[#E8742C]">{fe.time}</p>}
      </div>

      {/* 3. Occasion */}
      <div>
        <input type="hidden" name="occasion" value={selectedOccasion} />
        <p className="block text-xs font-medium uppercase tracking-wider text-[#CBBBA8] mb-2.5">
          Occasion
        </p>
        <div className="flex flex-wrap gap-2">
          {RESERVATION_OCCASIONS.map((occ) => {
            const active = selectedOccasion === occ;
            return (
              <motion.button
                key={occ}
                type="button"
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                onClick={() => setSelectedOccasion(occ)}
                className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "border-[#2F6B3A] bg-[#2F6B3A]/60 text-[#F5EBDD]"
                    : "border-[#F5EBDD]/15 bg-[#1A120B]/50 text-[#CBBBA8] hover:border-[#F5EBDD]/40"
                }`}
              >
                {occ}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* 4. Coordonnées */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="customer_name"
            className="block text-xs font-medium uppercase tracking-wider text-[#CBBBA8] mb-2"
          >
            Nom complet *
          </label>
          <input
            id="customer_name"
            name="customer_name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            defaultValue={vals.customer_name ?? ""}
            placeholder="Ex : Kouassi Yao"
            aria-invalid={Boolean(fe.customer_name)}
            className="w-full min-h-[48px] rounded-xl border border-[#F5EBDD]/20 bg-[#1A120B]/60 px-4 py-2.5 text-sm text-[#F5EBDD] placeholder:text-[#CBBBA8]/45 backdrop-blur-sm focus:border-[#E8742C] focus:outline-none"
          />
          {fe.customer_name && (
            <p className="mt-1.5 text-xs text-[#E8742C]">{fe.customer_name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block text-xs font-medium uppercase tracking-wider text-[#CBBBA8] mb-2"
          >
            Téléphone (WhatsApp) *
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={phoneInput || vals.phone || ""}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="07 07 12 34 56"
            aria-invalid={Boolean(fe.phone || isPhoneInvalid)}
            className="w-full min-h-[48px] rounded-xl border border-[#F5EBDD]/20 bg-[#1A120B]/60 px-4 py-2.5 text-sm text-[#F5EBDD] placeholder:text-[#CBBBA8]/45 backdrop-blur-sm focus:border-[#E8742C] focus:outline-none"
          />
          {normalizedPhonePreview ? (
            <p className="mt-1.5 text-[11px] font-medium text-[#4ade80]">
              ✓ Numéro ivoirien valide ({normalizedPhonePreview})
            </p>
          ) : isPhoneInvalid ? (
            <p className="mt-1.5 text-xs text-[#E8742C]">
              Format invalide : saisissez 10 chiffres commençant par 01, 05, 07,
              21, 25 ou 27 (ex. 07 07 12 34 56).
            </p>
          ) : (
            <p className="mt-1.5 text-[11px] text-[#CBBBA8]/75">
              Obligatoire · Format Côte d’Ivoire : 01 / 05 / 07 / 25 / 27 (10
              chiffres)
            </p>
          )}
          {fe.phone && (
            <p className="mt-1 text-xs text-[#E8742C]">{fe.phone}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-xs font-medium uppercase tracking-wider text-[#CBBBA8] mb-2"
        >
          E-mail * (obligatoire — accusé de réception)
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={vals.email ?? ""}
          placeholder="vous@exemple.com"
          aria-invalid={Boolean(fe.email)}
          className="w-full min-h-[48px] rounded-xl border border-[#F5EBDD]/20 bg-[#1A120B]/60 px-4 py-2.5 text-sm text-[#F5EBDD] placeholder:text-[#CBBBA8]/45 backdrop-blur-sm focus:border-[#E8742C] focus:outline-none"
        />
        {fe.email && (
          <p className="mt-1.5 text-xs text-[#E8742C]">{fe.email}</p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label
            htmlFor="note"
            className="block text-xs font-medium uppercase tracking-wider text-[#CBBBA8]"
          >
            Demande spéciale (allergies, terrasse, gâteau…)
          </label>
          <span className="text-[11px] text-[#CBBBA8]/75">
            {noteLength} / 500
          </span>
        </div>
        <textarea
          id="note"
          name="note"
          rows={3}
          maxLength={500}
          defaultValue={vals.note ?? ""}
          onChange={(e) => setNoteLength(e.target.value.length)}
          placeholder="Précisez toute attention particulière (500 caractères max)..."
          aria-invalid={Boolean(fe.note)}
          className="w-full rounded-xl border border-[#F5EBDD]/20 bg-[#1A120B]/60 px-4 py-3 text-sm text-[#F5EBDD] placeholder:text-[#CBBBA8]/45 backdrop-blur-sm focus:border-[#E8742C] focus:outline-none"
        />
        {fe.note && (
          <p className="mt-1.5 text-xs text-[#E8742C]">{fe.note}</p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-3 min-h-[44px] cursor-pointer text-xs leading-[1.5] text-[#CBBBA8]">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-1 h-4 w-4 accent-[#E8742C]"
          />
          <span>
            J’accepte que mes informations soient utilisées pour gérer ma
            réservation, conformément à la{" "}
            <Link
              href="/mentions-legales#confidentialite"
              className="underline text-[#F5EBDD] hover:text-[#E8742C]"
            >
              politique de confidentialité
            </Link>
            .
          </span>
        </label>
        {fe.consent && (
          <p className="mt-1.5 text-xs text-[#E8742C]">{fe.consent}</p>
        )}
      </div>

      <MagneticButton>
        <button
          type="submit"
          disabled={isPending || isMonday || isPhoneInvalid || noSlotsLeftToday}
          className="w-full sm:w-auto min-h-[50px] rounded-xl border border-[#E8742C]/60 bg-[#E8742C]/25 px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-[#F5EBDD] backdrop-blur-md transition-all duration-300 hover:bg-[#E8742C]/40 hover:border-[#E8742C] disabled:opacity-60 cursor-pointer"
        >
          {isPending ? "Envoi en cours…" : "Confirmer la demande"}
        </button>
      </MagneticButton>
    </motion.form>
  );
}
