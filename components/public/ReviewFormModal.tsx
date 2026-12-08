"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  submitReviewAction,
  type ReviewActionState,
} from "@/app/(public)/menu/actions";

const initialState: ReviewActionState = {};

export function ReviewFormModal({
  dishes,
  onClose,
}: {
  dishes: { id: string; name: string }[];
  onClose: () => void;
}) {
  const [rating, setRating] = useState(5);
  const [state, formAction, isPending] = useActionState(
    submitReviewAction,
    initialState
  );

  const fe = state.fieldErrors ?? {};

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Laisser un avis client"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A120B]/85 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-[#F5EBDD]/20 bg-[#241A11] p-6 sm:p-8 text-[#F5EBDD] max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#F5EBDD]/15 pb-4">
          <h3
            className="font-display text-2xl font-bold uppercase tracking-[-0.02em]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Laisser un avis
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-lg border border-[#F5EBDD]/25 px-3.5 py-2 text-xs uppercase tracking-wider text-[#F5EBDD] hover:border-[#E8742C] cursor-pointer"
          >
            Fermer
          </button>
        </div>

        {state.success ? (
          <div className="mt-6 space-y-4">
            <p className="rounded-xl border border-[#2F6B3A] bg-[#2F6B3A]/20 p-4 text-base text-[#F5EBDD]">
              Merci ! Votre avis sera publié après validation.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] w-full rounded-lg bg-[#E8742C] px-5 py-3 text-sm font-medium text-[#1A120B] cursor-pointer"
            >
              Retour au menu
            </button>
          </div>
        ) : (
          <form action={formAction} className="mt-5 space-y-4">
            {/* Honeypot caché */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="review-website">Site</label>
              <input
                id="review-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {state.error && (
              <div
                role="alert"
                className="rounded-lg border border-[#E8742C] bg-[#E8742C]/15 px-4 py-3 text-sm text-[#F5EBDD]"
              >
                {state.error}
              </div>
            )}

            <div>
              <label
                htmlFor="review-author"
                className="block text-xs uppercase tracking-wider text-[#CBBBA8] mb-1.5"
              >
                Votre nom *
              </label>
              <input
                id="review-author"
                name="author_name"
                type="text"
                required
                minLength={2}
                maxLength={60}
                placeholder="Ex : Aïcha K."
                className="w-full min-h-[44px] rounded-lg border border-[#F5EBDD]/20 bg-[#1A120B] px-3.5 py-2 text-sm text-[#F5EBDD] focus:border-[#E8742C] focus:outline-none"
              />
              {fe.author_name && (
                <p className="mt-1 text-xs text-[#E8742C]">{fe.author_name}</p>
              )}
            </div>

            <div>
              <span className="block text-xs uppercase tracking-wider text-[#CBBBA8] mb-1.5">
                Votre note *
              </span>
              <input type="hidden" name="rating" value={rating} />
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} étoile${star > 1 ? "s" : ""}`}
                    onClick={() => setRating(star)}
                    className={`min-h-[44px] min-w-[44px] rounded-lg border text-lg transition-colors cursor-pointer ${
                      star <= rating
                        ? "border-[#E8742C] bg-[#E8742C]/20 text-[#E8742C]"
                        : "border-[#F5EBDD]/20 text-[#CBBBA8]/40"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
              {fe.rating && (
                <p className="mt-1 text-xs text-[#E8742C]">{fe.rating}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="review-dish"
                className="block text-xs uppercase tracking-wider text-[#CBBBA8] mb-1.5"
              >
                Plat goûté (facultatif)
              </label>
              <select
                id="review-dish"
                name="menu_item_id"
                defaultValue=""
                className="w-full min-h-[44px] rounded-lg border border-[#F5EBDD]/20 bg-[#1A120B] px-3.5 py-2 text-sm text-[#F5EBDD] focus:border-[#E8742C] focus:outline-none"
              >
                <option value="">Expérience générale au restaurant</option>
                {dishes.map((dish) => (
                  <option key={dish.id} value={dish.id}>
                    {dish.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="block text-xs uppercase tracking-wider text-[#CBBBA8] mb-1.5"
              >
                Votre commentaire *
              </label>
              <textarea
                id="review-comment"
                name="comment"
                rows={3}
                required
                minLength={10}
                maxLength={600}
                placeholder="Parlez-nous de votre plat et de l'ambiance..."
                className="w-full rounded-lg border border-[#F5EBDD]/20 bg-[#1A120B] px-3.5 py-2 text-sm text-[#F5EBDD] focus:border-[#E8742C] focus:outline-none"
              />
              {fe.comment && (
                <p className="mt-1 text-xs text-[#E8742C]">{fe.comment}</p>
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
                  J’accepte la publication de mon avis après modération,
                  conformément à la{" "}
                  <Link
                    href="/mentions-legales#confidentialite"
                    className="underline text-[#F5EBDD]"
                  >
                    politique de confidentialité
                  </Link>{" "}
                  (loi 2013-450).
                </span>
              </label>
              {fe.consent && (
                <p className="mt-1 text-xs text-[#E8742C]">{fe.consent}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="min-h-[48px] w-full rounded-lg bg-[#E8742C] px-6 py-3 text-sm font-medium text-[#1A120B] hover:bg-[#f28744] disabled:opacity-60 cursor-pointer"
            >
              {isPending ? "Envoi en cours…" : "Envoyer mon avis"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
