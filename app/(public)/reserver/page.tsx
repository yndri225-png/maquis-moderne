import type { Metadata } from "next";
import { ReservationForm } from "@/components/public/ReservationForm";
import { RESTAURANT_CONFIG } from "@/lib/config";
import { createPublicClient } from "@/lib/supabase/public";

export const metadata: Metadata = {
  title: "Réserver une table — Le Maquis Moderne",
  description:
    "Réservez votre table en ligne au Maquis Moderne à Cocody Riviera 3, Abidjan. Confirmation rapide par WhatsApp.",
};

export default async function ReserverPage() {
  let whatsappNumber: string = RESTAURANT_CONFIG.defaultWhatsapp;
  const supabase = createPublicClient();
  if (supabase) {
    const { data } = await supabase
      .from("settings")
      .select("whatsapp_number")
      .eq("id", 1)
      .maybeSingle();
    if (data?.whatsapp_number) {
      whatsappNumber = data.whatsapp_number;
    }
  }

  const now = new Date();
  const minDate = now.toISOString().slice(0, 10);
  const maxDate = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-[12px] font-medium uppercase tracking-[-0.012em] text-[#978e81]">
            {RESTAURANT_CONFIG.city}
          </p>
          <h1
            className="mt-3 font-display text-[clamp(3.25rem,6vw,5rem)] font-light uppercase leading-[0.85] tracking-[-0.04em] text-[#2c2c2c]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Réserver
            <br />
            une Table
          </h1>
          <p className="mt-6 text-[15px] font-medium leading-[1.45] text-[#615b53]">
            Indiquez votre créneau et vos préférences. Notre équipe confirme
            chaque réservation par WhatsApp.
          </p>

          <div className="mt-10 border-t border-[#b6ab9c] pt-6 space-y-3 text-[13px] text-[#615b53]">
            <p className="font-medium uppercase tracking-[-0.012em] text-[#2c2c2c]">
              Horaires d’ouverture
            </p>
            {RESTAURANT_CONFIG.hours.map((h) => (
              <div key={h.day} className="flex justify-between max-w-xs">
                <span>{h.day}</span>
                <span className="text-[#2c2c2c]">{h.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <ReservationForm
            whatsappNumber={whatsappNumber}
            minDate={minDate}
            maxDate={maxDate}
          />
        </div>
      </div>
    </main>
  );
}
