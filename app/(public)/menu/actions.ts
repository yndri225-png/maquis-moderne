"use server";

import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { createPublicClient } from "@/lib/supabase/public";

const reviewSchema = z.object({
  author_name: z
    .string()
    .trim()
    .min(2, "Votre nom doit contenir au moins 2 caractères.")
    .max(60, "Votre nom ne doit pas dépasser 60 caractères."),
  rating: z.coerce
    .number()
    .int("Note invalide.")
    .min(1, "Veuillez choisir une note de 1 à 5.")
    .max(5, "La note maximale est 5."),
  comment: z
    .string()
    .trim()
    .min(10, "Votre avis doit contenir au moins 10 caractères.")
    .max(600, "Votre avis ne doit pas dépasser 600 caractères."),
  menu_item_id: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null))
    .pipe(z.string().uuid("Plat invalide.").nullable()),
  visit_date: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  consent: z.literal(true, {
    message:
      "Veuillez accepter le traitement de vos données pour envoyer votre avis.",
  }),
});

export type ReviewActionState = {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

/**
 * Server Action publique pour soumettre un avis client.
 * - Honeypot anti-bot
 * - Validation Zod + consentement loi 2013-450
 * - Anti-spam : max 2 avis par nom et par jour (Abidjan)
 * - Insertion forcée en status = 'pending', is_demo = false, sans .select() (RLS)
 */
export async function submitReviewAction(
  _prevState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  // Honeypot anti-bot
  const honeypot = String(formData.get("website") ?? "").trim();
  if (honeypot.length > 0) {
    return { success: true };
  }

  // Rate limiting anti-spam : 4 avis max / 15 min par IP
  const rl = await checkRateLimit("public:review", 4, 15 * 60 * 1000);
  if (!rl.allowed) {
    return {
      error: "Trop d'avis envoyés récemment. Veuillez patienter quelques minutes.",
    };
  }

  const parsed = reviewSchema.safeParse({
    author_name: formData.get("author_name"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
    menu_item_id: formData.get("menu_item_id") ?? undefined,
    visit_date: formData.get("visit_date") ?? undefined,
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
      error: "Veuillez vérifier les champs ci-dessous.",
      fieldErrors,
    };
  }

  const supabase = createPublicClient();
  if (!supabase) {
    return {
      error:
        "La base de données n'est pas encore connectée (.env.local manquant).",
    };
  }

  // Anti-spam : maximum 2 avis par nom et par jour à Abidjan
  const todayAbidjan = new Date().toISOString().slice(0, 10);
  const { data: countData } = await supabase.rpc(
    "reviews_count_for_name_today",
    {
      p_author_name: parsed.data.author_name,
      p_day: todayAbidjan,
    }
  );

  if (typeof countData === "number" && countData >= 2) {
    return {
      error:
        "Vous avez déjà envoyé 2 avis aujourd'hui. Merci pour votre enthousiasme !",
    };
  }

  // Insertion sans .select() (le public ne peut pas relire un avis 'pending')
  const { error: insertError } = await supabase.from("reviews").insert({
    author_name: parsed.data.author_name,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    menu_item_id: parsed.data.menu_item_id,
    visit_date: parsed.data.visit_date,
    status: "pending",
    is_demo: false,
    consent: true,
  });

  if (insertError) {
    return {
      error: "Impossible d'enregistrer votre avis pour le moment.",
    };
  }

  return { success: true };
}
