import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Vérifie côté serveur que l'utilisateur est authentifié ET possède le rôle 'admin'
 * dans la table `public.profiles`.
 * À appeler en début de chaque page/layout admin et de chaque Server Action admin.
 * Redirige vers /admin/login si la vérification échoue.
 */
export const requireAdmin = cache(async () => {
  const supabase = await createClient();

  // Toujours utiliser getUser() (vérifie le token auprès de Supabase Auth, contrairement à getSession())
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user || !user.email_confirmed_at) {
    redirect("/admin/login");
  }

  // Vérifie le rôle dans la table profiles (protégée par RLS : lecture de sa propre ligne uniquement)
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    redirect("/admin/login");
  }

  return { supabase, user };
});
