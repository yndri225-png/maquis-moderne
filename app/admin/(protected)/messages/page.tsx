import { requireAdmin } from "@/lib/auth";
import {
  MessagesAdminList,
  type ContactMessageRow,
} from "@/components/admin/MessagesAdminList";

export default async function AdminMessagesPage() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("contact_messages")
    .select("id, sender_name, phone, message, is_read, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#B5523B] bg-[#B5523B]/10 p-6 text-sm text-[#8C3320]"
      >
        Impossible de charger les messages. Vérifiez que la migration{" "}
        <code>0002_menu_galerie_contact.sql</code> a bien été exécutée.
      </div>
    );
  }

  return (
    <MessagesAdminList messages={(data ?? []) as ContactMessageRow[]} />
  );
}
