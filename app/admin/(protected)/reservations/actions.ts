"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";

const uuidSchema = z.string().uuid("Identifiant invalide.");

export type ReservationAdminState = {
  error?: string;
  success?: string;
};

export async function updateReservationStatusAction(
  id: string,
  status: "confirmed" | "cancelled"
): Promise<ReservationAdminState> {
  const { supabase } = await requireAdmin();
  const parsed = uuidSchema.safeParse(id);
  if (!parsed.success) return { error: "Identifiant invalide." };

  const { error } = await supabase
    .from("reservations")
    .update({ status })
    .eq("id", parsed.data);

  if (error) return { error: error.message };
  revalidatePath("/admin/reservations");
  return {
    success:
      status === "confirmed"
        ? "Réservation confirmée ✓"
        : "Réservation annulée ✓",
  };
}

export async function deleteReservationAction(
  id: string
): Promise<ReservationAdminState> {
  const { supabase } = await requireAdmin();
  const parsed = uuidSchema.safeParse(id);
  if (!parsed.success) return { error: "Identifiant invalide." };

  const { error } = await supabase
    .from("reservations")
    .delete()
    .eq("id", parsed.data);

  if (error) return { error: error.message };
  revalidatePath("/admin/reservations");
  return { success: "Réservation supprimée ✓" };
}
