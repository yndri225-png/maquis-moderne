import { requireAdmin } from "@/lib/auth";
import { GalleryAdminManager } from "@/components/admin/GalleryAdminManager";
import type { PublicGalleryImage } from "@/components/public/GalleryClient";

export default async function AdminGaleriePage() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("gallery_images")
    .select(
      "id, category, title, caption, image_path, alt, width, height, event_name, event_date, is_featured, sort_order"
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#B5523B] bg-[#B5523B]/10 p-6 text-sm text-[#8C3320]"
      >
        Impossible de charger la galerie. Vérifiez que la migration{" "}
        <code>0002_menu_galerie_contact.sql</code> a bien été exécutée.
      </div>
    );
  }

  return (
    <GalleryAdminManager images={(data ?? []) as PublicGalleryImage[]} />
  );
}
