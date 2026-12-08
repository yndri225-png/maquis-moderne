import { requireAdmin } from "@/lib/auth";
import {
  MenuAdminTable,
  type CategoryRow,
  type MenuItemRow,
} from "@/components/admin/MenuAdminTable";

export default async function AdminMenuPage() {
  const { supabase } = await requireAdmin();

  const [{ data: categories, error: catError }, { data: items, error: itemsError }] =
    await Promise.all([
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
    ]);

  if (catError || itemsError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#B5523B] bg-[#B5523B]/10 p-6 text-sm text-[#8C3320]"
      >
        <p className="font-semibold">
          Impossible de charger le menu depuis Supabase.
        </p>
        <p className="mt-1">
          Vérifiez que <code>.env.local</code> est configuré et que les
          migrations <code>0001_init.sql</code> et{" "}
          <code>0002_menu_galerie_contact.sql</code> ont bien été exécutées.
        </p>
      </div>
    );
  }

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
    <MenuAdminTable
      categories={(categories ?? []) as CategoryRow[]}
      items={normalizedItems}
    />
  );
}
