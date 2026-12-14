"use server";

import { revalidatePath } from "next/cache";
import { checkRateLimit } from "@/lib/rate-limit";
import { createPublicClient } from "@/lib/supabase/public";
import { reservationSchema } from "@/lib/validation/reservation";

export type ReservationActionState = {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: {
    date?: string;
    customer_name?: string;
    phone?: string;
    email?: string;
    note?: string;
  };
  summary?: {
    customer_name: string;
    phone: string;
    party_size: number;
    date: string;
    time: string;
    occasion?: string;
    email?: string;
    emailSent: boolean;
    emailError?: string;
  };
};

/**
 * Server Action publique pour enregistrer une réservation dans `public.reservations`.
 * - Honeypot anti-bot
 * - Validation Zod + normalisation téléphone ivoirien +225
 * - Anti-abus via RPC `reservations_count_for_phone` (max 3/jour)
 * - Insertion sans .select() (respect strict de la politique RLS)
 * - Envoi automatique d'un accusé de réception via Resend si e-mail fourni et RESEND_API_KEY configurée
 */
export async function createReservationAction(
  _prevState: ReservationActionState,
  formData: FormData
): Promise<ReservationActionState> {
  const rawValues = {
    date: String(formData.get("date") ?? ""),
    customer_name: String(formData.get("customer_name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    note: String(formData.get("note") ?? ""),
  };

  // 1. Honeypot : si le champ caché est rempli, on simule un succès sans rien enregistrer
  const honeypot = String(formData.get("website") ?? "").trim();
  if (honeypot.length > 0) {
    return {
      success: true,
      summary: {
        customer_name: rawValues.customer_name || "Client",
        phone: rawValues.phone || "",
        party_size: Number(formData.get("party_size") ?? 2),
        date: rawValues.date,
        time: String(formData.get("time") ?? ""),
        emailSent: false,
      },
    };
  }

  // 1b. Rate limiting anti-spam : 5 réservations max / 10 min par IP
  const rl = await checkRateLimit("public:reservation", 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return {
      error: "Trop de demandes de réservation envoyées récemment. Veuillez patienter quelques minutes.",
      values: rawValues,
    };
  }

  // 2. Validation Zod
  const parsed = reservationSchema.safeParse({
    customer_name: formData.get("customer_name"),
    phone: formData.get("phone"),
    email: formData.get("email") ?? undefined,
    party_size: formData.get("party_size"),
    date: formData.get("date"),
    time: formData.get("time"),
    occasion: formData.get("occasion") ?? undefined,
    note: formData.get("note") ?? undefined,
    consent: formData.get("consent") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      error: "Veuillez corriger les champs signalés ci-dessous.",
      fieldErrors,
      values: rawValues,
    };
  }

  // Vérification : fermé le lundi et réservation au moins 1h à l'avance (Africa/Abidjan = UTC+0)
  const reservedIso = `${parsed.data.date}T${parsed.data.time}:00Z`;
  const reservedDate = new Date(reservedIso);
  if (Number.isNaN(reservedDate.getTime())) {
    return { error: "Date ou heure invalide.", values: rawValues };
  }
  if (reservedDate.getUTCDay() === 1) {
    return {
      error: "Le restaurant est fermé le lundi.",
      fieldErrors: { date: "Le Maquis Moderne est fermé le lundi." },
      values: rawValues,
    };
  }
  if (reservedDate.getTime() < Date.now() + 60 * 60 * 1000) {
    return {
      error: "Merci de choisir un créneau au moins 1 heure à l'avance.",
      fieldErrors: { time: "Choisissez un créneau plus tardif." },
      values: rawValues,
    };
  }

  const supabase = createPublicClient();
  if (!supabase) {
    return {
      error:
        "La base de données n'est pas encore connectée (.env.local manquant).",
      values: rawValues,
    };
  }

  // 3. Anti-abus : maximum 3 réservations par numéro et par jour (Abidjan)
  const todayAbidjan = new Date().toISOString().slice(0, 10);
  const { data: countData } = await supabase.rpc(
    "reservations_count_for_phone",
    {
      p_phone: parsed.data.phone,
      p_day: todayAbidjan,
    }
  );

  if (typeof countData === "number" && countData >= 3) {
    return {
      error:
        "Vous avez déjà effectué 3 demandes aujourd'hui avec ce numéro. Écrivez-nous directement sur WhatsApp.",
      values: rawValues,
    };
  }

  // 3b. Contrôle de capacité maximale par créneau (anti-surbooking)
  const [{ data: settingsRow }, { data: bookedCovers }] = await Promise.all([
    supabase
      .from("settings")
      .select("capacity_per_slot")
      .eq("id", 1)
      .maybeSingle(),
    supabase.rpc("reservations_covers_for_slot", {
      p_reserved_at: reservedIso,
    }),
  ]);

  const maxCapacity = Number(settingsRow?.capacity_per_slot ?? 100) || 100;
  const currentCovers = typeof bookedCovers === "number" ? bookedCovers : 0;
  const remainingSeats = Math.max(0, maxCapacity - currentCovers);

  if (currentCovers + parsed.data.party_size > maxCapacity) {
    return {
      error:
        remainingSeats === 0
          ? `Le créneau de ${parsed.data.time} est complet (${maxCapacity} places). Veuillez choisir un autre horaire.`
          : `Il ne reste que ${remainingSeats} place(s) disponible(s) à ${parsed.data.time}. Choisissez un autre créneau ou réduisez le nombre de personnes.`,
      fieldErrors: {
        time:
          remainingSeats === 0
            ? "Créneau complet."
            : `${remainingSeats} place(s) restante(s) sur ce créneau.`,
      },
      values: rawValues,
    };
  }

  // 4. Insertion SANS .select() (la RLS interdit au public de relire la table reservations)
  const { error: insertError } = await supabase.from("reservations").insert({
    customer_name: parsed.data.customer_name,
    phone: parsed.data.phone,
    email: parsed.data.email ?? null,
    party_size: parsed.data.party_size,
    reserved_at: reservedIso,
    occasion: parsed.data.occasion || null,
    note: parsed.data.note,
    consent: true,
    status: "pending",
  });

  if (insertError) {
    return {
      error: `Impossible d'enregistrer votre demande (${insertError.message}). Vous pouvez réserver via WhatsApp.`,
      values: rawValues,
    };
  }

  revalidatePath("/admin/reservations");

  // 5. E-mail automatique via Resend si e-mail fourni et RESEND_API_KEY présente
  let emailSent = false;
  let emailError: string | undefined;
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const resendFrom =
    process.env.RESEND_FROM?.trim() ||
    "Le Maquis Moderne <onboarding@resend.dev>";

  if (resendKey && parsed.data.email) {
    try {
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [parsed.data.email],
          subject: "Demande de réservation reçue — Le Maquis Moderne",
          html: `
            <div style="font-family: Arial, sans-serif; color: #1A120B; max-width: 560px; margin: 0 auto;">
              <h2 style="color: #E8742C;">Merci ${parsed.data.customer_name} !</h2>
              <p>Nous avons bien reçu votre demande de réservation au <strong>Maquis Moderne</strong> (Cocody Riviera 3, Abidjan).</p>
              <ul>
                <li><strong>Téléphone (WhatsApp) :</strong> ${parsed.data.phone}</li>
                <li><strong>Date :</strong> ${parsed.data.date}</li>
                <li><strong>Heure (Abidjan) :</strong> ${parsed.data.time}</li>
                <li><strong>Nombre de personnes :</strong> ${parsed.data.party_size}</li>
                ${parsed.data.occasion ? `<li><strong>Occasion :</strong> ${parsed.data.occasion}</li>` : ""}
                ${parsed.data.note ? `<li><strong>Demande spéciale :</strong> ${parsed.data.note}</li>` : ""}
              </ul>
              <p>Notre équipe vous confirmera votre table très rapidement par WhatsApp.</p>
              <p style="color: #615b53; font-size: 12px;">Projet de démonstration — Le Maquis Moderne, Cocody Riviera 3.</p>
            </div>
          `,
          text: `Bonjour ${parsed.data.customer_name},\n\nNous avons bien reçu votre demande de table pour ${parsed.data.party_size} personne(s) le ${parsed.data.date} à ${parsed.data.time} (heure d'Abidjan).\nTéléphone WhatsApp enregistré : ${parsed.data.phone}\nNous vous confirmerons votre table très rapidement par WhatsApp.\n\nLe Maquis Moderne — Cocody Riviera 3, Abidjan`,
        }),
      });
      emailSent = resp.ok;
      if (!resp.ok && process.env.NODE_ENV === "development") {
        const errBody = await resp.text();
        emailError = errBody;
      }
    } catch (err) {
      emailSent = false;
      if (process.env.NODE_ENV === "development") {
        emailError = err instanceof Error ? err.message : "Erreur réseau Resend";
      }
    }
  }

  return {
    success: true,
    summary: {
      customer_name: parsed.data.customer_name,
      phone: parsed.data.phone,
      party_size: parsed.data.party_size,
      date: parsed.data.date,
      time: parsed.data.time,
      occasion: parsed.data.occasion,
      email: parsed.data.email,
      emailSent,
      emailError,
    },
  };
}
