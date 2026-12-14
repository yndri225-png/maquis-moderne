"use client";

import { useActionState, useState } from "react";
import {
  createOrderAction,
  type OrderActionState,
} from "@/app/(public)/menu/order-action";
import { buildWhatsAppUrl, formatFCFA, RESTAURANT_CONFIG } from "@/lib/config";
import { normalizeCIPhone } from "@/lib/phone";

export interface OrderableDish {
  id: string;
  name: string;
  price_fcfa: number;
}

interface OrderModalProps {
  dish: OrderableDish;
  onClose: () => void;
}

const DELIVERY_MODES = [
  { value: "sur_place", label: "Sur place" },
  { value: "a_emporter", label: "À emporter" },
  { value: "livraison", label: "Livraison Abidjan" },
] as const;

type DeliveryMode = (typeof DELIVERY_MODES)[number]["value"];

const DELIVERY_LABELS: Record<DeliveryMode, string> = {
  sur_place: "Sur place",
  a_emporter: "À emporter",
  livraison: "Livraison",
};

const initialState: OrderActionState = {};

export function OrderModal({ dish, onClose }: OrderModalProps) {
  const [state, formAction, isPending] = useActionState(
    createOrderAction,
    initialState
  );
  const [quantity, setQuantity] = useState(1);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>("a_emporter");
  const [phoneInput, setPhoneInput] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);

  const normalizedPhone = normalizeCIPhone(phoneInput);
  const showPhoneHint = phoneTouched && phoneInput.trim().length > 0 && !normalizedPhone;
  const totalFcfa = dish.price_fcfa * quantity;

  const waFallbackUrl = buildWhatsAppUrl(
    RESTAURANT_CONFIG.defaultWhatsapp,
    `Bonjour ${RESTAURANT_CONFIG.name}, je souhaite commander ${quantity}x ${dish.name} (${formatFCFA(totalFcfa)}).`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#F5EBDD]/20 bg-[#1A120B]/90 p-6 text-[#F5EBDD] shadow-2xl backdrop-blur-xl sm:p-7">
        {/* Bouton fermer */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fenêtre de commande"
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F5EBDD]/15 bg-[#F5EBDD]/5 text-lg text-[#F5EBDD]/75 hover:border-[#E8742C] hover:text-[#F5EBDD] transition-colors"
        >
          ×
        </button>

        {state.success && state.summary ? (
          <div className="space-y-5 py-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2F6B3A]/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#F5EBDD]">
              ✓ Commande enregistrée
            </span>

            <div>
              <h2
                id="order-modal-title"
                className="font-serif text-2xl text-[#F5EBDD]"
              >
                Merci, <span className="italic text-[#E8742C]">{state.summary.customer_name}</span>
              </h2>
              <p className="mt-2 text-sm text-[#F5EBDD]/80 leading-relaxed">
                Votre commande de{" "}
                <strong className="text-[#F5EBDD]">
                  {state.summary.quantity}× {state.summary.item_name}
                </strong>{" "}
                ({formatFCFA(state.summary.total_fcfa)}) en mode{" "}
                <strong className="text-[#F5EBDD]">
                  {DELIVERY_LABELS[state.summary.delivery_mode as DeliveryMode] ??
                    state.summary.delivery_mode}
                </strong>{" "}
                a bien été transmise à notre cuisine.
              </p>
              {state.summary.emailSent ? (
                <p className="mt-2 text-xs text-[#25D366]">
                  Un récapitulatif vient d&apos;être envoyé à votre adresse e-mail.
                </p>
              ) : (
                <p className="mt-2 text-xs text-[#F5EBDD]/60">
                  Nous vous contacterons très vite sur votre WhatsApp ({state.summary.phone}).
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={buildWhatsAppUrl(
                  RESTAURANT_CONFIG.defaultWhatsapp,
                  `Bonjour ${RESTAURANT_CONFIG.name}, je viens de commander ${state.summary.quantity}x ${state.summary.item_name} (${formatFCFA(state.summary.total_fcfa)}) au nom de ${state.summary.customer_name}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#25D366]/50 bg-[#25D366]/20 px-4 py-2.5 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#25D366]/35 transition-all"
              >
                Suivre sur WhatsApp
              </a>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#F5EBDD]/25 px-5 py-2.5 text-sm font-medium text-[#F5EBDD] hover:border-[#E8742C] transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        ) : (
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="menu_item_id" value={dish.id} />
            <input type="hidden" name="item_name" value={dish.name} />
            <input type="hidden" name="unit_price_fcfa" value={dish.price_fcfa} />
            <input type="hidden" name="quantity" value={quantity} />
            <input type="hidden" name="delivery_mode" value={deliveryMode} />

            {/* Champ piège anti-bot */}
            <input
              type="text"
              name="website_trap"
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <div className="pr-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8742C]">
                Commande directe sur le site
              </p>
              <h2
                id="order-modal-title"
                className="mt-1 font-serif text-2xl text-[#F5EBDD]"
              >
                {dish.name}
              </h2>
              <p className="mt-0.5 text-sm font-semibold text-[#E8742C]">
                {formatFCFA(dish.price_fcfa)} / portion
              </p>
            </div>

            {state.error && (
              <div className="rounded-lg border border-red-500/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200">
                {state.error}
              </div>
            )}

            {/* Quantité + Total en direct */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-[#F5EBDD]/15 bg-[#261B12]/75 px-4 py-3">
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-[#F5EBDD]/60">
                  Quantité (max. 20)
                </span>
                <div className="mt-1.5 inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Diminuer la quantité"
                    className="h-9 w-9 rounded-lg border border-[#F5EBDD]/20 bg-[#1A120B] text-base font-bold text-[#F5EBDD] hover:border-[#E8742C] disabled:opacity-40"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-base font-bold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    disabled={quantity >= 20}
                    aria-label="Augmenter la quantité"
                    className="h-9 w-9 rounded-lg border border-[#F5EBDD]/20 bg-[#1A120B] text-base font-bold text-[#F5EBDD] hover:border-[#E8742C] disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="text-right">
                <span className="block text-[11px] uppercase tracking-wider text-[#F5EBDD]/60">
                  Total estimé
                </span>
                <span className="mt-1 block font-serif text-xl font-bold text-[#E8742C]">
                  {formatFCFA(totalFcfa)}
                </span>
              </div>
            </div>

            {/* Mode de retrait / livraison */}
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#F5EBDD]/80 mb-2">
                Mode de commande *
              </span>
              <div className="grid grid-cols-3 gap-2">
                {DELIVERY_MODES.map((mode) => {
                  const active = deliveryMode === mode.value;
                  return (
                    <button
                      key={mode.value}
                      type="button"
                      onClick={() => setDeliveryMode(mode.value)}
                      className={`min-h-[42px] rounded-lg border px-2 py-2 text-xs font-semibold transition-all ${
                        active
                          ? "border-[#E8742C] bg-[#E8742C]/25 text-[#F5EBDD]"
                          : "border-[#F5EBDD]/15 bg-[#261B12]/60 text-[#F5EBDD]/70 hover:border-[#F5EBDD]/35"
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Adresse si livraison */}
            {deliveryMode === "livraison" && (
              <div>
                <label
                  htmlFor="order-address"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#F5EBDD]/80 mb-1.5"
                >
                  Quartier &amp; repère à Abidjan *
                </label>
                <input
                  id="order-address"
                  name="delivery_address"
                  type="text"
                  required
                  placeholder="Ex : Cocody Riviera 3, rue après la pharmacie..."
                  className="w-full min-h-[44px] rounded-lg border border-[#F5EBDD]/20 bg-[#261B12] px-3.5 py-2 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#E8742C] focus:outline-none"
                />
                {state.fieldErrors?.delivery_address && (
                  <p className="mt-1 text-xs text-red-300">
                    {state.fieldErrors.delivery_address}
                  </p>
                )}
              </div>
            )}

            {/* Nom + WhatsApp */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="order-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#F5EBDD]/80 mb-1.5"
                >
                  Nom complet *
                </label>
                <input
                  id="order-name"
                  name="customer_name"
                  type="text"
                  required
                  placeholder="Ex : Kouassi Yao"
                  className="w-full min-h-[44px] rounded-lg border border-[#F5EBDD]/20 bg-[#261B12] px-3.5 py-2 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#E8742C] focus:outline-none"
                />
                {state.fieldErrors?.customer_name && (
                  <p className="mt-1 text-xs text-red-300">
                    {state.fieldErrors.customer_name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="order-phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#F5EBDD]/80 mb-1.5"
                >
                  WhatsApp (CI 10 chiffres) *
                </label>
                <input
                  id="order-phone"
                  name="customer_phone"
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  onBlur={() => setPhoneTouched(true)}
                  placeholder="07 07 12 34 56"
                  className={`w-full min-h-[44px] rounded-lg border bg-[#261B12] px-3.5 py-2 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:outline-none ${
                    showPhoneHint
                      ? "border-red-400 focus:border-red-400"
                      : "border-[#F5EBDD]/20 focus:border-[#E8742C]"
                  }`}
                />
                {showPhoneHint && (
                  <p className="mt-1 text-xs text-red-300">
                    Format ivoirien à 10 chiffres (ex: 07 07 12 34 56).
                  </p>
                )}
                {state.fieldErrors?.customer_phone && (
                  <p className="mt-1 text-xs text-red-300">
                    {state.fieldErrors.customer_phone}
                  </p>
                )}
              </div>
            </div>

            {/* E-mail obligatoire */}
            <div>
              <label
                htmlFor="order-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#F5EBDD]/80 mb-1.5"
              >
                E-mail (reçu de commande) *
              </label>
              <input
                id="order-email"
                name="customer_email"
                type="email"
                required
                placeholder="vous@exemple.com"
                className="w-full min-h-[44px] rounded-lg border border-[#F5EBDD]/20 bg-[#261B12] px-3.5 py-2 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#E8742C] focus:outline-none"
              />
              {state.fieldErrors?.customer_email && (
                <p className="mt-1 text-xs text-red-300">
                  {state.fieldErrors.customer_email}
                </p>
              )}
            </div>

            {/* Note / Accompagnement */}
            <div>
              <label
                htmlFor="order-note"
                className="block text-xs font-semibold uppercase tracking-wider text-[#F5EBDD]/80 mb-1.5"
              >
                Précisions (piment, accompagnement, heure...)
              </label>
              <textarea
                id="order-note"
                name="note"
                rows={2}
                maxLength={400}
                placeholder="Ex : Piment à part, bien cuit, prêt pour 19h30..."
                className="w-full rounded-lg border border-[#F5EBDD]/20 bg-[#261B12] px-3.5 py-2 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#E8742C] focus:outline-none"
              />
            </div>

            {/* Consentement */}
            <label className="flex items-start gap-2.5 text-xs text-[#F5EBDD]/75 cursor-pointer">
              <input
                type="checkbox"
                name="consent"
                required
                className="mt-0.5 h-4 w-4 rounded border-[#F5EBDD]/30 bg-[#261B12] accent-[#E8742C]"
              />
              <span>
                J&apos;accepte d&apos;être recontacté sur WhatsApp ou par e-mail pour confirmer cette commande.
              </span>
            </label>
            {state.fieldErrors?.consent && (
              <p className="text-xs text-red-300">{state.fieldErrors.consent}</p>
            )}

            {/* Boutons d'action */}
            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
              <button
                type="submit"
                disabled={isPending}
                className="flex-1 min-h-[46px] inline-flex items-center justify-center rounded-lg border border-[#E8742C]/60 bg-[#E8742C]/25 px-5 py-2.5 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#E8742C]/40 disabled:opacity-50 transition-all"
              >
                {isPending
                  ? "Envoi en cours..."
                  : `Valider la commande (${formatFCFA(totalFcfa)})`}
              </button>

              <a
                href={waFallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] inline-flex items-center justify-center rounded-lg border border-[#25D366]/50 bg-[#25D366]/20 px-4 py-2.5 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#25D366]/35 transition-all"
              >
                Via WhatsApp
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/**
 * Bouton autonome utilisable dans un Server Component (ex: page détail /menu/[id])
 */
export function OrderDishButton({
  dish,
  className,
}: {
  dish: OrderableDish;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          "min-h-[48px] inline-flex items-center justify-center rounded-lg border border-[#E8742C]/60 bg-[#E8742C]/25 px-6 py-3 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md hover:bg-[#E8742C]/40 transition-all"
        }
      >
        Commander sur le site
      </button>
      {open && <OrderModal dish={dish} onClose={() => setOpen(false)} />}
    </>
  );
}
