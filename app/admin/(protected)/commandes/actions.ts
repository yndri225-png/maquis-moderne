"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

const ALLOWED_STATUSES = [
  "pending",
  "preparing",
  "ready",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ALLOWED_STATUSES)[number];

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus
): Promise<{ ok: boolean; error?: string }> {
  const { supabase } = await requireAdmin();

  if (!ALLOWED_STATUSES.includes(status)) {
    return { ok: false, error: "Statut invalide." };
  }

  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId);

  if (error) {
    console.error("[admin/commandes] Erreur update status :", error);
    return { ok: false, error: "Impossible de mettre à jour le statut." };
  }

  revalidatePath("/admin/commandes");
  return { ok: true };
}

export async function deleteOrderAction(
  orderId: string
): Promise<{ ok: boolean; error?: string }> {
  const { supabase } = await requireAdmin();

  const { error } = await supabase.from("orders").delete().eq("id", orderId);

  if (error) {
    console.error("[admin/commandes] Erreur delete :", error);
    return { ok: false, error: "Impossible de supprimer la commande." };
  }

  revalidatePath("/admin/commandes");
  return { ok: true };
}
