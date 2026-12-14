import { requireAdmin } from "@/lib/auth";
import {
  ReservationsAdminList,
  type AdminReservationRow,
} from "@/components/admin/ReservationsAdminList";

export default async function AdminReservationsPage() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("reservations")
    .select(
      "id, customer_name, phone, email, party_size, reserved_at, occasion, note, status, created_at"
    )
    .order("reserved_at", { ascending: true });

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#B5523B] bg-[#B5523B]/10 p-6 text-sm text-[#8C3320]"
      >
        Impossible de charger les réservations ({error.message}).
      </div>
    );
  }

  return (
    <ReservationsAdminList
      reservations={(data ?? []) as AdminReservationRow[]}
    />
  );
}
