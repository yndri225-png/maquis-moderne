import { requireAdmin } from "@/lib/auth";
import { SettingsAdminForm } from "@/components/admin/SettingsAdminForm";
import { getPublicSettings } from "@/lib/settings";

export default async function AdminParametresPage() {
  const { supabase } = await requireAdmin();
  const settings = await getPublicSettings();

  const { data } = await supabase
    .from("settings")
    .select("capacity_per_slot")
    .eq("id", 1)
    .maybeSingle();

  return (
    <SettingsAdminForm
      settings={settings}
      capacityPerSlot={data?.capacity_per_slot ?? 40}
    />
  );
}
