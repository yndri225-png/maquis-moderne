import {
  OrdersAdminList,
  type AdminOrderRow,
} from "@/components/admin/OrdersAdminList";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminCommandesPage() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, item_name, quantity, unit_price_fcfa, total_fcfa, delivery_mode, delivery_address, customer_name, customer_phone, customer_email, note, status, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  const orders = (data ?? []) as AdminOrderRow[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E8792B]">
            Cuisine &amp; Livraison
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#2A2420]">
            Commandes en ligne ({orders.length})
          </h1>
          <p className="mt-1 text-sm text-[#2A2420]/70">
            Suivez les commandes passées sur le site et contactez vos clients
            sur WhatsApp en un clic.
          </p>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-[#B5523B]/40 bg-[#B5523B]/10 p-5 text-sm text-[#8C3320]">
          La table <code className="font-mono">orders</code> n&apos;est pas
          encore disponible. Exécutez la migration{" "}
          <code className="font-mono">supabase/migrations/0003_orders.sql</code>{" "}
          dans votre SQL Editor Supabase.
        </div>
      ) : (
        <OrdersAdminList initialOrders={orders} />
      )}
    </div>
  );
}
