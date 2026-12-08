"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";

const awardSchema = z.object({
  title: z.string().trim().min(2, "Titre requis.").max(120),
  issuer: z.string().trim().min(2, "Organisme requis.").max(120),
  year: z.coerce.number().int().min(1990).max(2100),
  description: z
    .string()
    .trim()
    .max(300)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  proof_url: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export type AwardAdminState = {
  error?: string;
  success?: string;
};

function revalidateAwards() {
  revalidatePath("/admin/distinctions");
  revalidatePath("/galerie");
}

export async function createAwardAction(
  _prevState: AwardAdminState,
  formData: FormData
): Promise<AwardAdminState> {
  const { supabase } = await requireAdmin();

  const parsed = awardSchema.safeParse({
    title: formData.get("title"),
    issuer: formData.get("issuer"),
    year: formData.get("year"),
    description: formData.get("description") ?? undefined,
    proof_url: formData.get("proof_url") ?? undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }

  const { error } = await supabase.from("awards").insert({
    title: parsed.data.title,
    issuer: parsed.data.issuer,
    year: parsed.data.year,
    description: parsed.data.description,
    proof_url: parsed.data.proof_url,
    is_demo: false,
  });

  if (error) return { error: error.message };
  revalidateAwards();
  return { success: "Distinction ajoutée ✓" };
}

export async function deleteAwardAction(id: string): Promise<AwardAdminState> {
  const { supabase } = await requireAdmin();
  const idOk = z.string().uuid().safeParse(id);
  if (!idOk.success) return { error: "Identifiant invalide." };

  const { error } = await supabase.from("awards").delete().eq("id", idOk.data);
  if (error) return { error: error.message };
  revalidateAwards();
  return { success: "Distinction supprimée ✓" };
}

export async function deleteAllDemoAwardsAction(): Promise<AwardAdminState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("awards").delete().eq("is_demo", true);
  if (error) return { error: error.message };
  revalidateAwards();
  return { success: "Distinctions de démonstration supprimées ✓" };
}
