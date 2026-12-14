"use server";

import { z } from "zod";
import { normalizeCIPhone } from "@/lib/phone";
import { checkRateLimit } from "@/lib/rate-limit";
import { createPublicClient } from "@/lib/supabase/public";

const contactSchema = z.object({
  sender_name: z
    .string()
    .trim()
    .min(2, "Veuillez saisir votre nom (min 2 caractères).")
    .max(80, "Nom trop long (max 80 caractères)."),
  phone: z
    .string()
    .trim()
    .transform((val, ctx) => {
      const normalized = normalizeCIPhone(val);
      if (!normalized) {
        ctx.addIssue({
          code: "custom",
          message: "Numéro ivoirien invalide (ex. 07 07 12 34 56).",
        });
        return z.NEVER;
      }
      return normalized;
    }),
  message: z
    .string()
    .trim()
    .min(5, "Votre message doit contenir au moins 5 caractères.")
    .max(1000, "Votre message ne doit pas dépasser 1000 caractères."),
  consent: z.literal(true, {
    message: "Veuillez accepter le traitement de vos données.",
  }),
});

export type ContactFormState = {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

export async function sendContactMessageAction(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  // Honeypot anti-bot
  const honeypot = String(formData.get("website") ?? "").trim();
  if (honeypot.length > 0) {
    return { success: true };
  }

  // Rate limiting anti-spam : 4 messages max / 10 min par IP
  const rl = await checkRateLimit("public:contact", 4, 10 * 60 * 1000);
  if (!rl.allowed) {
    return {
      error: "Trop de messages envoyés récemment. Veuillez patienter quelques minutes.",
    };
  }

  const parsed = contactSchema.safeParse({
    sender_name: formData.get("sender_name"),
    phone: formData.get("phone"),
    message: formData.get("message"),
    consent: formData.get("consent") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      error: "Veuillez vérifier les champs ci-dessous.",
      fieldErrors,
    };
  }

  const supabase = createPublicClient();
  if (!supabase) {
    return {
      error: "Base de données non configurée (.env.local manquant).",
    };
  }

  // Insertion sans .select() (respect strict de la RLS)
  const { error } = await supabase.from("contact_messages").insert({
    sender_name: parsed.data.sender_name,
    phone: parsed.data.phone,
    message: parsed.data.message,
    consent: true,
    is_read: false,
  });

  if (error) {
    return {
      error:
        "Impossible d'envoyer votre message pour le moment. Écrivez-nous sur WhatsApp.",
    };
  }

  return { success: true };
}
