"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { normalizeCIPhone } from "@/lib/phone";

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null));

const settingsSchema = z.object({
  whatsapp_number: z
    .string()
    .trim()
    .transform((v, ctx) => {
      const normalized = normalizeCIPhone(v);
      if (!normalized) {
        ctx.addIssue({
          code: "custom",
          message: "Numéro WhatsApp ivoirien invalide (+225XXXXXXXXXX).",
        });
        return z.NEVER;
      }
      return normalized;
    }),
  phone: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? normalizeCIPhone(v) ?? v : null)),
  email: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  facebook_url: optionalUrl,
  instagram_url: optionalUrl,
  x_url: optionalUrl,
  telegram_url: optionalUrl,
  map_lat: z.coerce.number().min(-90).max(90),
  map_lng: z.coerce.number().min(-180).max(180),
  map_label: z.string().trim().min(2).max(150),
  capacity_per_slot: z.coerce.number().int().min(1).max(500),
});

export type SettingsAdminState = {
  error?: string;
  success?: string;
};

export async function updateSettingsAction(
  _prevState: SettingsAdminState,
  formData: FormData
): Promise<SettingsAdminState> {
  const { supabase } = await requireAdmin();

  const parsed = settingsSchema.safeParse({
    whatsapp_number: formData.get("whatsapp_number"),
    phone: formData.get("phone") ?? undefined,
    email: formData.get("email") ?? undefined,
    facebook_url: formData.get("facebook_url") ?? undefined,
    instagram_url: formData.get("instagram_url") ?? undefined,
    x_url: formData.get("x_url") ?? undefined,
    telegram_url: formData.get("telegram_url") ?? undefined,
    map_lat: formData.get("map_lat"),
    map_lng: formData.get("map_lng"),
    map_label: formData.get("map_label"),
    capacity_per_slot: formData.get("capacity_per_slot"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }

  const { error } = await supabase
    .from("settings")
    .update(parsed.data)
    .eq("id", 1);

  if (error) {
    return { error: `Impossible d'enregistrer : ${error.message}` };
  }

  revalidatePath("/admin/parametres");
  revalidatePath("/contact");
  revalidatePath("/");
  return { success: "Paramètres enregistrés ✓" };
}
