import type { Metadata } from "next";
import { RESTAURANT_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Mentions légales — Le Maquis Moderne",
  description:
    "Mentions légales et politique de confidentialité du site de démonstration Le Maquis Moderne (Abidjan, Côte d'Ivoire).",
};

export default function MentionsLegalesPage() {
  return (
    <main className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 sm:py-24">
      <div className="max-w-3xl space-y-10">
        <div className="border-b border-[#b6ab9c] pb-8">
          <p className="text-[12px] font-medium uppercase tracking-[-0.012em] text-[#978e81]">
            Informations réglementaires
          </p>
          <h1
            className="mt-3 font-display text-[clamp(2.75rem,6vw,4.5rem)] font-light uppercase leading-[0.88] tracking-[-0.04em] text-[#2c2c2c]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Mentions Légales
          </h1>
        </div>

        <section className="space-y-3 border-b border-[#b6ab9c] pb-8">
          <h2 className="text-[16px] font-medium uppercase tracking-[-0.01em] text-[#2c2c2c]">
            1. Éditeur du site
          </h2>
          <p className="text-[14px] leading-[1.5] text-[#615b53]">
            Ce site est un <strong>projet de démonstration — restaurant fictif</strong>{" "}
            présentant « {RESTAURANT_CONFIG.name} », situé à{" "}
            {RESTAURANT_CONFIG.address}.
          </p>
        </section>

        <section id="confidentialite" className="space-y-3">
          <h2 className="text-[16px] font-medium uppercase tracking-[-0.01em] text-[#2c2c2c]">
            2. Données personnelles (Loi ivoirienne n° 2013-450 / ARTCI)
          </h2>
          <p className="text-[14px] leading-[1.5] text-[#615b53]">
            Les informations saisies dans le formulaire de réservation (nom,
            numéro de téléphone, adresse e-mail facultative, demande spéciale)
            sont collectées uniquement pour traiter votre demande de table.
            Elles ne sont ni vendues ni cédées à des tiers. Vous pouvez demander
            leur suppression à tout moment par WhatsApp ou e-mail (
            {RESTAURANT_CONFIG.email}).
          </p>
        </section>
      </div>
    </main>
  );
}
