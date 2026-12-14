"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { formatFCFA } from "@/lib/config";
import { normalizeCIPhone } from "@/lib/phone";
import { checkRateLimit } from "@/lib/rate-limit";
import { createPublicClient } from "@/lib/supabase/public";

const orderSchema = z
  .object({
    menu_item_id: z.string().trim().min(1),
    item_name: z.string().trim().min(1).max(120),
    unit_price_fcfa: z.coerce.number().int().min(0),
    quantity: z.coerce
      .number()
      .int("Quantité invalide.")
      .min(1, "Minimum 1 portion.")
      .max(20, "Maximum 20 portions par commande en ligne."),
    delivery_mode: z.enum(["sur_place", "a_emporter", "livraison"]),
    delivery_address: z
      .string()
      .trim()
      .max(250, "Adresse trop longue.")
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    customer_name: z
      .string()
      .trim()
      .min(2, "Veuillez saisir votre nom (min 2 caractères).")
      .max(80, "Nom trop long."),
    phone: z
      .string()
      .trim()
      .transform((val, ctx) => {
        const normalized = normalizeCIPhone(val);
        if (!normalized) {
          ctx.addIssue({
            code: "custom",
            message:
              "Numéro ivoirien invalide (10 chiffres commençant par 01, 05, 07, 21, 25 ou 27).",
          });
          return z.NEVER;
        }
        return normalized;
      }),
    email: z
      .string()
      .trim()
      .min(1, "L'adresse e-mail est obligatoire.")
      .email("Adresse e-mail invalide."),
    note: z
      .string()
      .trim()
      .max(500, "Note trop longue (max 500 caractères).")
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    consent: z.literal(true, {
      message: "Veuillez accepter le traitement de vos données.",
    }),
  })
  .superRefine((data, ctx) => {
    if (
      data.delivery_mode === "livraison" &&
      (!data.delivery_address || data.delivery_address.length < 5)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["delivery_address"],
        message: "Veuillez indiquer votre quartier / adresse de livraison.",
      });
    }
  });

export type OrderActionState = {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  summary?: {
    item_name: string;
    quantity: number;
    total_fcfa: number;
    delivery_mode: string;
    customer_name: string;
    phone: string;
    emailSent: boolean;
  };
};

/**
 * Enregistre une commande passée directement sur le site dans `public.orders`.
 */
export async function createOrderAction(
  _prevState: OrderActionState,
  formData: FormData
): Promise<OrderActionState> {
  // Honeypot anti-bot
  const honeypot = String(
    formData.get("website") ?? formData.get("website_trap") ?? ""
  ).trim();
  if (honeypot.length > 0) {
    return { success: true };
  }

  // Rate limiting anti-spam : 6 commandes max / 10 min par IP
  const rl = await checkRateLimit("public:order", 6, 10 * 60 * 1000);
  if (!rl.allowed) {
    return {
      error: "Trop de commandes envoyées en peu de temps. Veuillez patienter quelques minutes.",
    };
  }

  const parsed = orderSchema.safeParse({
    menu_item_id: formData.get("menu_item_id"),
    item_name: formData.get("item_name"),
    unit_price_fcfa: formData.get("unit_price_fcfa"),
    quantity: formData.get("quantity"),
    delivery_mode: formData.get("delivery_mode"),
    delivery_address: formData.get("delivery_address") ?? undefined,
    customer_name: formData.get("customer_name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    note: formData.get("note") ?? undefined,
    consent: formData.get("consent") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      error: "Veuillez corriger les champs signalés.",
      fieldErrors,
    };
  }

  const totalFcfa = parsed.data.unit_price_fcfa * parsed.data.quantity;

  const supabase = createPublicClient();
  if (!supabase) {
    return {
      error: "Base de données non connectée (.env.local manquant).",
    };
  }

  const { error: insertError } = await supabase.from("orders").insert({
    menu_item_id: parsed.data.menu_item_id,
    item_name: parsed.data.item_name,
    unit_price_fcfa: parsed.data.unit_price_fcfa,
    quantity: parsed.data.quantity,
    total_fcfa: totalFcfa,
    delivery_mode: parsed.data.delivery_mode,
    delivery_address: parsed.data.delivery_address,
    customer_name: parsed.data.customer_name,
    phone: parsed.data.phone,
    email: parsed.data.email,
    note: parsed.data.note,
    consent: true,
    status: "pending",
  });

  if (insertError) {
    return {
      error: `Impossible d'enregistrer la commande (${insertError.message}). Vous pouvez commander via WhatsApp.`,
    };
  }

  revalidatePath("/admin/commandes");

  // Envoi e-mail automatique via Resend si configuré
  let emailSent = false;
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const resendFrom =
    process.env.RESEND_FROM?.trim() ||
    "Le Maquis Moderne <onboarding@resend.dev>";

  if (resendKey && parsed.data.email) {
    try {
      const modeLabel =
        parsed.data.delivery_mode === "livraison"
          ? "Livraison"
          : parsed.data.delivery_mode === "a_emporter"
            ? "À emporter"
            : "Sur place";

      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [parsed.data.email],
          subject: `Commande reçue : ${parsed.data.item_name} — Le Maquis Moderne`,
          html: `
            <div style="font-family: Arial, sans-serif; color: #1A120B; max-width: 560px; margin: 0 auto;">
              <h2 style="color: #E8742C;">Merci ${parsed.data.customer_name} !</h2>
              <p>Votre commande au <strong>Maquis Moderne</strong> a bien été enregistrée :</p>
              <ul>
                <li><strong>Plat :</strong> ${parsed.data.item_name} × ${parsed.data.quantity}</li>
                <li><strong>Total :</strong> ${formatFCFA(totalFcfa)}</li>
                <li><strong>Mode :</strong> ${modeLabel}</li>
                ${parsed.data.delivery_address ? `<li><strong>Adresse :</strong> ${parsed.data.delivery_address}</li>` : ""}
                <li><strong>Téléphone WhatsApp :</strong> ${parsed.data.phone}</li>
              </ul>
              <p>Notre équipe vous confirme la préparation très vite par WhatsApp.</p>
            </div>
          `,
        }),
      });
      emailSent = resp.ok;
    } catch {
      emailSent = false;
    }
  }

  return {
    success: true,
    summary: {
      item_name: parsed.data.item_name,
      quantity: parsed.data.quantity,
      total_fcfa: totalFcfa,
      delivery_mode: parsed.data.delivery_mode,
      customer_name: parsed.data.customer_name,
      phone: parsed.data.phone,
      emailSent,
    },
  };
}
