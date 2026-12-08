"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";

const uuidSchema = z.string().uuid("Identifiant invalide.");

export type ReviewAdminActionState = {
  error?: string;
  success?: string;
};

function revalidateReviews() {
  revalidatePath("/admin/avis");
  revalidatePath("/menu");
}

export async function updateReviewStatusAction(
  id: string,
  status: "approved" | "rejected"
): Promise<ReviewAdminActionState> {
  const { supabase } = await requireAdmin();

  const parsed = uuidSchema.safeParse(id);
  if (!parsed.success) return { error: "Identifiant d'avis invalide." };

  const { error } = await supabase
    .from("reviews")
    .update({ status })
    .eq("id", parsed.data);

  if (error) return { error: error.message };

  revalidateReviews();
  return {
    success:
      status === "approved" ? "Avis approuvé et publié ✓" : "Avis rejeté ✓",
  };
}

export async function deleteReviewAction(
  id: string
): Promise<ReviewAdminActionState> {
  const { supabase } = await requireAdmin();

  const parsed = uuidSchema.safeParse(id);
  if (!parsed.success) return { error: "Identifiant d'avis invalide." };

  const { error } = await supabase
    .from("reviews")
    .delete()
    .eq("id", parsed.data);

  if (error) return { error: error.message };

  revalidateReviews();
  return { success: "Avis supprimé ✓" };
}

export async function deleteAllDemoReviewsAction(): Promise<ReviewAdminActionState> {
  const { supabase } = await requireAdmin();

  const { error } = await supabase
    .from("reviews")
    .delete()
    .eq("is_demo", true);

  if (error) return { error: error.message };

  revalidateReviews();
  return { success: "Tous les avis de démonstration ont été supprimés ✓" };
}
