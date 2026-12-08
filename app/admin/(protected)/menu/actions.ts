"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";

const ALLOWED_TAGS = [
  "végétarien",
  "spécialité maison",
  "nouveau",
  "best-seller",
  "vegetarien",
  "epice",
  "specialite",
] as const;

const menuItemSchema = z.object({
  category_id: z.coerce
    .number()
    .int("Catégorie invalide.")
    .positive("Veuillez choisir une catégorie."),
  name: z
    .string()
    .trim()
    .min(2, "Le nom du plat doit contenir au moins 2 caractères.")
    .max(100, "Le nom du plat est trop long (max 100 caractères)."),
  description: z
    .string()
    .trim()
    .max(300, "La description ne doit pas dépasser 300 caractères.")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  price_fcfa: z.coerce
    .number()
    .int("Le prix doit être un nombre entier en FCFA.")
    .min(0, "Le prix ne peut pas être négatif."),
  image_url: z
    .string()
    .trim()
    .max(500, "URL d'image trop longue.")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  image_alt: z
    .string()
    .trim()
    .max(200, "Le texte alternatif ne doit pas dépasser 200 caractères.")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  is_available: z.boolean(),
  spicy_level: z.coerce.number().int().min(0).max(3).default(0),
  prep_minutes: z
    .string()
    .trim()
    .optional()
    .transform((val) => {
      if (!val) return null;
      const n = Number(val);
      return Number.isInteger(n) && n > 0 && n <= 240 ? n : null;
    }),
  available_days: z
    .array(z.coerce.number().int().min(1).max(7))
    .min(1, "Sélectionnez au moins un jour de disponibilité."),
  tags: z.array(z.enum(ALLOWED_TAGS)).default([]),
});

const uuidSchema = z.string().uuid("Identifiant de plat invalide.");

export type MenuActionState = {
  error?: string;
  success?: string;
};

function parseMenuFormData(formData: FormData) {
  const rawTags = formData
    .getAll("tags")
    .map((t) => String(t))
    .filter((t): t is (typeof ALLOWED_TAGS)[number] =>
      (ALLOWED_TAGS as readonly string[]).includes(t)
    );

  const rawDays = formData.getAll("available_days").map((d) => Number(d));

  return menuItemSchema.safeParse({
    category_id: formData.get("category_id"),
    name: formData.get("name"),
    description: formData.get("description") ?? undefined,
    price_fcfa: formData.get("price_fcfa"),
    image_url: formData.get("image_url") ?? undefined,
    image_alt: formData.get("image_alt") ?? undefined,
    is_available: formData.get("is_available") === "on",
    spicy_level: formData.get("spicy_level") ?? 0,
    prep_minutes: formData.get("prep_minutes") ?? undefined,
    available_days: rawDays.length > 0 ? rawDays : [2, 3, 4, 5, 6, 7],
    tags: rawTags,
  });
}

function revalidateMenuPages() {
  revalidatePath("/admin/menu");
  revalidatePath("/menu");
  revalidatePath("/");
}

/**
 * Téléverse une image dans le bucket Storage "menu" si un fichier est fourni.
 */
async function uploadMenuImageIfPresent(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  formData: FormData
): Promise<{ url?: string; error?: string }> {
  const file = formData.get("image_file");
  if (!(file instanceof File) || file.size === 0) {
    return {};
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: "L'image ne doit pas dépasser 5 Mo." };
  }
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  if (!["jpg", "jpeg", "png", "webp"].includes(ext)) {
    return { error: "Formats acceptés : JPG, PNG ou WebP." };
  }

  const filePath = `dishes/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("menu")
    .upload(filePath, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return { error: `Échec de l'envoi de la photo : ${uploadError.message}` };
  }

  const { data } = supabase.storage.from("menu").getPublicUrl(filePath);
  return { url: data.publicUrl };
}

export async function createMenuItemAction(
  _prevState: MenuActionState,
  formData: FormData
): Promise<MenuActionState> {
  const { supabase } = await requireAdmin();

  const parsed = parseMenuFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }

  const uploadRes = await uploadMenuImageIfPresent(supabase, formData);
  if (uploadRes.error) {
    return { error: uploadRes.error };
  }

  const finalImageUrl = uploadRes.url ?? parsed.data.image_url;
  if (finalImageUrl && !parsed.data.image_alt) {
    return {
      error:
        "Veuillez saisir un texte alternatif (description de la photo) pour l'accessibilité.",
    };
  }

  const { error } = await supabase.from("menu_items").insert({
    category_id: parsed.data.category_id,
    name: parsed.data.name,
    description: parsed.data.description,
    price_fcfa: parsed.data.price_fcfa,
    image_url: finalImageUrl,
    image_alt: parsed.data.image_alt ?? parsed.data.name,
    is_available: parsed.data.is_available,
    spicy_level: parsed.data.spicy_level,
    prep_minutes: parsed.data.prep_minutes,
    available_days: parsed.data.available_days,
    tags: parsed.data.tags,
  });

  if (error) {
    return { error: `Impossible d'ajouter le plat : ${error.message}` };
  }

  revalidateMenuPages();
  return { success: "Plat ajouté avec succès ✓" };
}

export async function updateMenuItemAction(
  _prevState: MenuActionState,
  formData: FormData
): Promise<MenuActionState> {
  const { supabase } = await requireAdmin();

  const idParsed = uuidSchema.safeParse(formData.get("id"));
  if (!idParsed.success) {
    return { error: "Identifiant du plat invalide." };
  }

  const parsed = parseMenuFormData(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }

  const uploadRes = await uploadMenuImageIfPresent(supabase, formData);
  if (uploadRes.error) {
    return { error: uploadRes.error };
  }

  const finalImageUrl = uploadRes.url ?? parsed.data.image_url;
  if (finalImageUrl && !parsed.data.image_alt) {
    return {
      error:
        "Veuillez saisir un texte alternatif (description de la photo) pour l'accessibilité.",
    };
  }

  const { error } = await supabase
    .from("menu_items")
    .update({
      category_id: parsed.data.category_id,
      name: parsed.data.name,
      description: parsed.data.description,
      price_fcfa: parsed.data.price_fcfa,
      image_url: finalImageUrl,
      image_alt: parsed.data.image_alt ?? parsed.data.name,
      is_available: parsed.data.is_available,
      spicy_level: parsed.data.spicy_level,
      prep_minutes: parsed.data.prep_minutes,
      available_days: parsed.data.available_days,
      tags: parsed.data.tags,
    })
    .eq("id", idParsed.data);

  if (error) {
    return { error: `Impossible de modifier le plat : ${error.message}` };
  }

  revalidateMenuPages();
  return { success: "Plat modifié avec succès ✓" };
}

export async function deleteMenuItemAction(
  id: string
): Promise<MenuActionState> {
  const { supabase } = await requireAdmin();

  const idParsed = uuidSchema.safeParse(id);
  if (!idParsed.success) {
    return { error: "Identifiant du plat invalide." };
  }

  const { error } = await supabase
    .from("menu_items")
    .delete()
    .eq("id", idParsed.data);

  if (error) {
    return { error: `Impossible de supprimer le plat : ${error.message}` };
  }

  revalidateMenuPages();
  return { success: "Plat supprimé ✓" };
}

export async function toggleAvailabilityAction(
  id: string,
  nextAvailable: boolean
): Promise<MenuActionState> {
  const { supabase } = await requireAdmin();

  const idParsed = uuidSchema.safeParse(id);
  if (!idParsed.success) {
    return { error: "Identifiant du plat invalide." };
  }

  const { error } = await supabase
    .from("menu_items")
    .update({ is_available: nextAvailable })
    .eq("id", idParsed.data);

  if (error) {
    return { error: `Impossible de changer la disponibilité : ${error.message}` };
  }

  revalidateMenuPages();
  return {
    success: nextAvailable ? "Plat marqué disponible ✓" : "Plat marqué indisponible ✓",
  };
}

export async function setDishOfDayAction(
  id: string
): Promise<MenuActionState> {
  const { supabase } = await requireAdmin();

  const idParsed = uuidSchema.safeParse(id);
  if (!idParsed.success) {
    return { error: "Identifiant du plat invalide." };
  }

  const { error: resetError } = await supabase
    .from("menu_items")
    .update({ is_dish_of_day: false })
    .eq("is_dish_of_day", true);

  if (resetError) {
    return { error: `Erreur lors de la mise à jour : ${resetError.message}` };
  }

  const { error: setError } = await supabase
    .from("menu_items")
    .update({ is_dish_of_day: true })
    .eq("id", idParsed.data);

  if (setError) {
    return { error: `Impossible de définir le plat du jour : ${setError.message}` };
  }

  revalidateMenuPages();
  return { success: "Plat du jour mis à jour ✓" };
}
