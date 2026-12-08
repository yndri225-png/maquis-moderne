import { requireAdmin } from "@/lib/auth";
import {
  ReviewsAdminList,
  type AdminReviewRow,
} from "@/components/admin/ReviewsAdminList";

export default async function AdminReviewsPage() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("reviews")
    .select("id, author_name, rating, comment, status, is_demo, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#B5523B] bg-[#B5523B]/10 p-6 text-sm text-[#8C3320]"
      >
        Impossible de charger les avis. Vérifiez que la migration{" "}
        <code>0002_menu_galerie_contact.sql</code> a bien été exécutée.
      </div>
    );
  }

  return <ReviewsAdminList reviews={(data ?? []) as AdminReviewRow[]} />;
}
