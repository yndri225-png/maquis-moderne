"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().trim().email("Adresse e-mail invalide."),
  password: z.string().min(1, "Veuillez saisir votre mot de passe."),
});

export type LoginState = {
  error?: string;
};

/**
 * Server Action de connexion à l'espace d'administration.
 * Vérifie les identifiants auprès de Supabase Auth, puis contrôle le rôle 'admin' dans `profiles`.
 */
export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Identifiants incorrects." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    // Message volontairement générique pour ne pas révéler si l'e-mail existe
    return { error: "Identifiants incorrects." };
  }

  // Vérification du rôle admin dans la table profiles
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    // On déconnecte immédiatement un compte non-admin pour éviter toute session active inutile
    await supabase.auth.signOut();
    return { error: "Identifiants incorrects." };
  }

  redirect("/admin/dashboard");
}
