import { AdminCockpitClient } from "@/components/admin/AdminCockpitClient";
import type { CategoryRow, MenuItemRow } from "@/components/admin/MenuAdminTable";
import type { AdminOrderRow } from "@/components/admin/OrdersAdminList";
import type { AdminReservationRow } from "@/components/admin/ReservationsAdminList";
import type {
  AnalyticsMessageRow,
  AnalyticsReviewRow,
} from "@/lib/analytics-export";
import { requireAdmin } from "@/lib/auth";
import { getPublicSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { supabase } = await requireAdmin();

  const [
    { data: categories },
    { data: items },
    { data: orders },
    { data: reservations },
    { data: reviews },
    { data: messages },
    settings,
    { data: slotSettings },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, position")
      .order("position", { ascending: true }),
    supabase
      .from("menu_items")
      .select(
        "id, category_id, name, description, price_fcfa, image_url, image_alt, is_available, is_dish_of_day, tags, available_days, spicy_level, prep_minutes, position"
      )
      .order("category_id", { ascending: true })
      .order("position", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("orders")
      .select(
        "id, item_name, quantity, unit_price_fcfa, total_fcfa, delivery_mode, delivery_address, customer_name, customer_phone, customer_email, note, status, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("reservations")
      .select(
        "id, customer_name, phone, email, party_size, reserved_at, occasion, note, status, created_at"
      )
      .order("reserved_at", { ascending: false })
      .limit(500),
    supabase
      .from("reviews")
      .select("id, author_name, rating, dish_name, is_approved, created_at")
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("contact_messages")
      .select("id, name, subject, is_read, created_at")
      .order("created_at", { ascending: false })
      .limit(500),
    getPublicSettings(),
    supabase
      .from("settings")
      .select("capacity_per_slot")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  const normalizedItems = ((items ?? []) as Partial<MenuItemRow>[]).map(
    (row) => ({
      id: row.id!,
      category_id: row.category_id!,
      name: row.name!,
      description: row.description ?? null,
      price_fcfa: row.price_fcfa ?? 0,
      image_url: row.image_url ?? null,
      image_alt: row.image_alt ?? null,
      is_available: row.is_available ?? true,
      is_dish_of_day: row.is_dish_of_day ?? false,
      tags: row.tags ?? [],
      available_days: row.available_days ?? [2, 3, 4, 5, 6, 7],
      spicy_level: row.spicy_level ?? 0,
      prep_minutes: row.prep_minutes ?? null,
      position: row.position ?? 0,
    })
  );

  return (
    <AdminCockpitClient
      categories={(categories ?? []) as CategoryRow[]}
      items={normalizedItems}
      orders={(orders ?? []) as AdminOrderRow[]}
      reservations={(reservations ?? []) as AdminReservationRow[]}
      reviews={(reviews ?? []) as AnalyticsReviewRow[]}
      messages={(messages ?? []) as AnalyticsMessageRow[]}
      settings={settings}
      capacityPerSlot={slotSettings?.capacity_per_slot ?? 40}
    />
  );
}
