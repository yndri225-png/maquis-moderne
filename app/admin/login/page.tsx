"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function AdminLoginPage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );

  const handleClose = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#1A120B] px-4 py-8 text-[#F5EBDD]">
      {/* Halos lumineux subtils pour sublimer l'effet verre dépoli */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#E8742C]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#2F6B3A]/20 blur-3xl"
      />

      <div className="relative w-full max-w-md rounded-3xl border border-[#F5EBDD]/20 bg-[#261B12]/60 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Croix rouge pour fermer et revenir en arrière */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Fermer et revenir à la page précédente"
          title="Fermer et revenir"
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-red-500/50 bg-red-500/20 text-xl font-bold text-red-400 backdrop-blur-md hover:bg-red-500 hover:text-white hover:border-red-400 transition-all cursor-pointer"
        >
          ×
        </button>

        <div className="mb-7 text-center pr-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E8742C]">
            Le Maquis Moderne
          </p>
          <h1 className="mt-1.5 font-serif text-3xl text-[#F5EBDD]">
            Espace <span className="italic text-[#E8742C]">Admin</span>
          </h1>
          <p className="mt-1.5 text-sm text-[#F5EBDD]/70">
            Connectez-vous pour gérer le menu, les commandes et les réservations.
          </p>
        </div>

        <form action={formAction} className="space-y-4">
          {state.error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-950/50 px-4 py-3 text-sm font-medium text-red-200 backdrop-blur-md"
            >
              {state.error}
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#F5EBDD]/80 mb-1.5"
            >
              Adresse e-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="admin@lemaquismoderne.ci"
              className="w-full min-h-[46px] rounded-xl border border-[#F5EBDD]/20 bg-[#1A120B]/70 px-4 py-2.5 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/35 backdrop-blur-md focus:border-[#E8742C] focus:outline-none focus:ring-2 focus:ring-[#E8742C]/30"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold uppercase tracking-wider text-[#F5EBDD]/80 mb-1.5"
            >
              Mot de passe
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className="w-full min-h-[46px] rounded-xl border border-[#F5EBDD]/20 bg-[#1A120B]/70 px-4 py-2.5 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/35 backdrop-blur-md focus:border-[#E8742C] focus:outline-none focus:ring-2 focus:ring-[#E8742C]/30"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 w-full min-h-[48px] rounded-xl border border-[#E8742C]/60 bg-[#E8742C]/25 px-4 py-3 text-sm font-semibold text-[#F5EBDD] backdrop-blur-md shadow-lg transition-all hover:bg-[#E8742C]/45 focus:outline-none focus:ring-2 focus:ring-[#E8742C]/50 disabled:opacity-60 cursor-pointer"
          >
            {isPending ? "Connexion en cours…" : "Se connecter"}
          </button>
        </form>
      </div>
    </main>
  );
}
