"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  sendContactMessageAction,
  type ContactFormState,
} from "@/app/(public)/contact/actions";

const initialState: ContactFormState = {};

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(
    sendContactMessageAction,
    initialState
  );
  const fe = state.fieldErrors ?? {};

  if (state.success) {
    return (
      <div className="rounded-2xl border border-[#2F6B3A] bg-[#2F6B3A]/20 p-6 text-[#F5EBDD]">
        <p className="text-lg font-medium">Message envoyé ✓</p>
        <p className="mt-2 text-sm text-[#CBBBA8]">
          Merci ! Notre équipe vous répondra très vite par téléphone ou WhatsApp.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-[#F5EBDD]/15 bg-[#241A11] p-6 sm:p-8"
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Site</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <h2
        className="font-display text-2xl font-bold uppercase tracking-[-0.02em] text-[#F5EBDD]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Envoyer un message
      </h2>

      {state.error && (
        <div
          role="alert"
          className="rounded-lg border border-[#E8742C] bg-[#E8742C]/15 px-4 py-3 text-sm text-[#F5EBDD]"
        >
          {state.error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs uppercase tracking-wider text-[#CBBBA8] mb-1.5"
          >
            Votre nom *
          </label>
          <input
            id="contact-name"
            name="sender_name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            placeholder="Ex : Kouassi Yao"
            className="w-full min-h-[48px] rounded-xl border border-[#F5EBDD]/20 bg-[#1A120B] px-3.5 py-2 text-sm text-[#F5EBDD] focus:border-[#E8742C] focus:outline-none"
          />
          {fe.sender_name && (
            <p className="mt-1 text-xs text-[#E8742C]">{fe.sender_name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="block text-xs uppercase tracking-wider text-[#CBBBA8] mb-1.5"
          >
            Téléphone (WhatsApp) *
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            placeholder="07 07 12 34 56"
            className="w-full min-h-[48px] rounded-xl border border-[#F5EBDD]/20 bg-[#1A120B] px-3.5 py-2 text-sm text-[#F5EBDD] focus:border-[#E8742C] focus:outline-none"
          />
          {fe.phone && (
            <p className="mt-1 text-xs text-[#E8742C]">{fe.phone}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs uppercase tracking-wider text-[#CBBBA8] mb-1.5"
        >
          Message *
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          required
          minLength={5}
          maxLength={1000}
          placeholder="Privatisation, question sur le menu, groupe…"
          className="w-full rounded-xl border border-[#F5EBDD]/20 bg-[#1A120B] px-3.5 py-2 text-sm text-[#F5EBDD] focus:border-[#E8742C] focus:outline-none"
        />
        {fe.message && (
          <p className="mt-1 text-xs text-[#E8742C]">{fe.message}</p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-3 min-h-[44px] cursor-pointer text-xs text-[#CBBBA8]">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-1 h-4 w-4 accent-[#E8742C]"
          />
          <span>
            J’accepte que mes informations soient utilisées pour me répondre,
            conformément à la{" "}
            <Link
              href="/mentions-legales#confidentialite"
              className="underline text-[#F5EBDD]"
            >
              politique de confidentialité
            </Link>
            .
          </span>
        </label>
        {fe.consent && (
          <p className="mt-1 text-xs text-[#E8742C]">{fe.consent}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="min-h-[48px] rounded-xl bg-[#E8742C] px-7 py-3 text-sm font-medium text-[#1A120B] hover:bg-[#f28744] disabled:opacity-60 cursor-pointer"
      >
        {isPending ? "Envoi en cours…" : "Envoyer le message"}
      </button>
    </form>
  );
}
