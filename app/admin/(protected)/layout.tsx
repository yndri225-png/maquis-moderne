import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Server Action de déconnexion de l'administrateur.
 */
async function signOutAction() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/**
 * Layout protégé pour tout l'espace /admin/* (hors /admin/login).
 * Double sécurité : proxy.ts + requireAdmin() côté serveur.
 */
export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#F6EFE4] text-[#2A2420]">
      <AdminHeader
        userEmail={user.email ?? ""}
        signOutAction={signOutAction}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>
    </div>
  );
}
