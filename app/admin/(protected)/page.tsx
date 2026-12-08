import { redirect } from "next/navigation";

/**
 * Redirige /admin vers la gestion du menu pour l'instant.
 */
export default function AdminIndexPage() {
  redirect("/admin/menu");
}
