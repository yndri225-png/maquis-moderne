"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function AdminLoginPage() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#141110] px-4 py-8">
      <div className="w-full max-w-md rounded-2xl bg-[#F6EFE4] p-6 sm:p-8 shadow-xl border border-[#C9973A]/30">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B5523B]">
            Le Maquis Moderne
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#2A2420]">
            Espace Administration
          </h1>
          <p className="mt-1 text-sm text-[#2A2420]/70">
            Connectez-vous pour gérer le menu et les réservations.
          </p>
        </div>

        <form action={formAction} className="space-y-4">
          {state.error && (
            <div
              role="alert"
              className="rounded-lg bg-[#B5523B]/15 border border-[#B5523B] px-4 py-3 text-sm font-medium text-[#8C3320]"
            >
              {state.error}
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#2A2420] mb-1.5"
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
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 bg-white px-3.5 py-2.5 text-[#2A2420] placeholder:text-[#2A2420]/40 focus:border-[#E8792B] focus:outline-none focus:ring-2 focus:ring-[#E8792B]/30"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#2A2420] mb-1.5"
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
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 bg-white px-3.5 py-2.5 text-[#2A2420] placeholder:text-[#2A2420]/40 focus:border-[#E8792B] focus:outline-none focus:ring-2 focus:ring-[#E8792B]/30"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full min-h-[44px] rounded-xl bg-[#E8792B] px-4 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[#d4691d] focus:outline-none focus:ring-2 focus:ring-[#E8792B] focus:ring-offset-2 disabled:opacity-60 cursor-pointer"
          >
            {isPending ? "Connexion en cours…" : "Se connecter"}
          </button>
        </form>
      </div>
    </main>
  );
}
