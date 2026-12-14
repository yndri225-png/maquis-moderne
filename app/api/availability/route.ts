import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * GET /api/availability?date=YYYY-MM-DD
 * Retourne la capacité maximale par créneau et les couverts déjà réservés
 * via la RPC sécurisée `get_slot_occupancy_for_date` (aucune donnée client exposée).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") ?? "";

  if (!DATE_RE.test(date)) {
    return NextResponse.json(
      { error: "Paramètre date invalide (format YYYY-MM-DD)." },
      { status: 400 }
    );
  }

  const supabase = createPublicClient();
  if (!supabase) {
    return NextResponse.json({ capacity: 100, occupancy: {} });
  }

  const [{ data: settingsRow }, { data: rpcRows, error: rpcError }] =
    await Promise.all([
      supabase
        .from("settings")
        .select("capacity_per_slot")
        .eq("id", 1)
        .maybeSingle(),
      supabase.rpc("get_slot_occupancy_for_date", { p_date: date }),
    ]);

  const capacity = Number(settingsRow?.capacity_per_slot ?? 100) || 100;
  const occupancy: Record<string, number> = {};

  if (!rpcError && Array.isArray(rpcRows)) {
    for (const row of rpcRows as { slot_time: string; booked_covers: number }[]) {
      if (row.slot_time) {
        occupancy[row.slot_time] = Number(row.booked_covers ?? 0);
      }
    }
  }

  return NextResponse.json(
    { capacity, occupancy },
    { headers: { "Cache-Control": "no-store" } }
  );
}
