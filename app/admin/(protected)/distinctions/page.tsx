import { requireAdmin } from "@/lib/auth";
import { AwardsAdminManager } from "@/components/admin/AwardsAdminManager";
import type { PublicAward } from "@/components/public/GalleryClient";

export default async function AdminDistinctionsPage() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("awards")
    .select("id, title, issuer, year, description, image_path, proof_url, is_demo")
    .order("year", { ascending: false });

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#B5523B] bg-[#B5523B]/10 p-6 text-sm text-[#8C3320]"
      >
        Impossible de charger les distinctions. Vérifiez que la migration{" "}
        <code>0002_menu_galerie_contact.sql</code> a bien été exécutée.
      </div>
    );
  }

  return <AwardsAdminManager awards={(data ?? []) as PublicAward[]} />;
}
