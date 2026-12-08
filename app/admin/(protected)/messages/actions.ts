"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";

const uuidSchema = z.string().uuid("Identifiant invalide.");

export type MessageAdminState = {
  error?: string;
  success?: string;
};

export async function toggleMessageReadAction(
  id: string,
  nextRead: boolean
): Promise<MessageAdminState> {
  const { supabase } = await requireAdmin();
  const parsed = uuidSchema.safeParse(id);
  if (!parsed.success) return { error: "Identifiant invalide." };

  const { error } = await supabase
    .from("contact_messages")
    .update({ is_read: nextRead })
    .eq("id", parsed.data);

  if (error) return { error: error.message };
  revalidatePath("/admin/messages");
  return { success: nextRead ? "Marqué comme lu ✓" : "Marqué non lu ✓" };
}

export async function deleteMessageAction(
  id: string
): Promise<MessageAdminState> {
  const { supabase } = await requireAdmin();
  const parsed = uuidSchema.safeParse(id);
  if (!parsed.success) return { error: "Identifiant invalide." };

  const { error } = await supabase
    .from("contact_messages")
    .delete()
    .eq("id", parsed.data);

  if (error) return { error: error.message };
  revalidatePath("/admin/messages");
  return { success: "Message supprimé ✓" };
}
