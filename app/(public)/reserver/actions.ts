"use server";

import { createPublicClient } from "@/lib/supabase/public";
import { reservationSchema } from "@/lib/validation/reservation";

export type ReservationActionState = {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  summary?: {
    customer_name: string;
    party_size: number;
    date: string;
    time: string;
    occasion?: string;
  };
};

/**
 * Server Action publique pour enregistrer une réservation dans `public.reservations`.
 * - Honeypot anti-bot
 * - Validation zod + normalisation téléphone ivoirien +225
 * - Anti-abus via RPC `reservations_count_for_phone` (max 3/jour)
 * - Insertion sans .select() (respect strict de la politique RLS)
 */
export async function createReservationAction(
  _prevState: ReservationActionState,
  formData: FormData
): Promise<ReservationActionState> {
  // 1. Honeypot : si le champ caché est rempli, on simule un succès sans rien enregistrer
  const honeypot = String(formData.get("website") ?? "").trim();
  if (honeypot.length > 0) {
    return {
      success: true,
      summary: {
        customer_name: String(formData.get("customer_name") ?? "Client"),
        party_size: Number(formData.get("party_size") ?? 2),
        date: String(formData.get("date") ?? ""),
        time: String(formData.get("time") ?? ""),
      },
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
    };
  }

  // Vérification basique : pas le lundi (fermé) et dans le futur (Africa/Abidjan = UTC+0)
  const reservedIso = `${parsed.data.date}T${parsed.data.time}:00Z`;
  const reservedDate = new Date(reservedIso);
  if (Number.isNaN(reservedDate.getTime())) {
    return { error: "Date ou heure invalide." };
  }
  if (reservedDate.getUTCDay() === 1) {
    return {
      error: "Le restaurant est fermé le lundi.",
      fieldErrors: { date: "Le Maquis Moderne est fermé le lundi." },
    };
  }
  if (reservedDate.getTime() < Date.now() + 60 * 60 * 1000) {
    return {
      error: "Merci de choisir un créneau au moins 1 heure à l'avance.",
      fieldErrors: { time: "Choisissez un créneau plus tardif." },
    };
  }

  const supabase = createPublicClient();
  if (!supabase) {
    return {
      error:
        "La base de données n'est pas encore connectée (.env.local manquant). Contactez-nous directement sur WhatsApp.",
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
        "Vous avez déjà effectué plusieurs demandes aujourd'hui avec ce numéro. Écrivez-nous directement sur WhatsApp.",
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
      error:
        "Impossible d'enregistrer votre demande pour le moment. Vous pouvez réserver via WhatsApp.",
    };
  }

  // 5. E-mail optionnel via Resend (si configuré dans .env.local et e-mail fourni)
  const resendKey = process.env.RESEND_API_KEY;
  const resendFrom = process.env.RESEND_FROM;
  if (resendKey && resendFrom && parsed.data.email) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [parsed.data.email],
          subject: "Demande de réservation reçue — Le Maquis Moderne",
          text: `Bonjour ${parsed.data.customer_name},\n\nNous avons bien reçu votre demande de table pour ${parsed.data.party_size} personne(s) le ${parsed.data.date} à ${parsed.data.time} (heure d'Abidjan).\nNous vous confirmerons votre table très rapidement par WhatsApp.\n\nLe Maquis Moderne — Cocody Riviera 3, Abidjan`,
        }),
      });
    } catch {
      // Ne jamais faire échouer la réservation si l'envoi d'e-mail échoue
    }
  }

  return {
    success: true,
    summary: {
      customer_name: parsed.data.customer_name,
      party_size: parsed.data.party_size,
      date: parsed.data.date,
      time: parsed.data.time,
      occasion: parsed.data.occasion,
    },
  };
}
