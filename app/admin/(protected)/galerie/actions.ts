"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";

const CATEGORIES = [
  "festivites",
  "interieur",
  "exterieur",
  "cuisine",
  "equipe",
  "distinctions",
] as const;

const uploadSchema = z.object({
  category: z.enum(CATEGORIES),
  title: z.string().trim().min(2, "Titre requis (min 2 caractères).").max(120),
  caption: z
    .string()
    .trim()
    .max(250)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  alt: z.string().trim().min(2, "Texte alternatif obligatoire.").max(200),
  event_name: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  event_date: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  width: z.coerce.number().int().min(100).max(4000).default(1600),
  height: z.coerce.number().int().min(100).max(4000).default(1066),
});

export type GalleryAdminState = {
  error?: string;
  success?: string;
};

function revalidateGallery() {
  revalidatePath("/admin/galerie");
  revalidatePath("/galerie");
}

export async function uploadGalleryImagesAction(
  _prevState: GalleryAdminState,
  formData: FormData
): Promise<GalleryAdminState> {
  const { supabase } = await requireAdmin();

  const parsed = uploadSchema.safeParse({
    category: formData.get("category"),
    title: formData.get("title"),
    caption: formData.get("caption") ?? undefined,
    alt: formData.get("alt"),
    event_name: formData.get("event_name") ?? undefined,
    event_date: formData.get("event_date") ?? undefined,
    width: formData.get("width") ?? 1600,
    height: formData.get("height") ?? 1066,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }

  // Droit à l'image obligatoire pour la catégorie 'equipe'
  if (
    parsed.data.category === "equipe" &&
    formData.get("rights_consent") !== "on"
  ) {
    return {
      error:
        "Vous devez cocher l'accord écrit des personnes visibles pour la catégorie Équipe.",
    };
  }

  const files = formData
    .getAll("files")
    .filter((f): f is File => f instanceof File && f.size > 0);

  if (files.length === 0) {
    return { error: "Veuillez sélectionner au moins une image." };
  }

  for (const file of files) {
    if (file.size > 5 * 1024 * 1024) {
      return { error: `Le fichier ${file.name} dépasse 5 Mo.` };
    }
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    if (!["jpg", "jpeg", "png", "webp"].includes(ext)) {
      return { error: "Formats acceptés : JPEG, PNG ou WebP." };
    }

    const storagePath = `${parsed.data.category}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("gallery")
      .upload(storagePath, file, { contentType: file.type, upsert: false });

    if (uploadError) {
      return { error: `Erreur d'envoi : ${uploadError.message}` };
    }

    const { data: urlData } = supabase.storage
      .from("gallery")
      .getPublicUrl(storagePath);

    const { error: insertError } = await supabase
      .from("gallery_images")
      .insert({
        category: parsed.data.category,
        title: parsed.data.title,
        caption: parsed.data.caption,
        image_path: urlData.publicUrl,
        alt: parsed.data.alt,
        width: parsed.data.width,
        height: parsed.data.height,
        event_name: parsed.data.event_name,
        event_date: parsed.data.event_date,
      });

    if (insertError) {
      return { error: `Erreur base de données : ${insertError.message}` };
    }
  }

  revalidateGallery();
  return {
    success: `${files.length} photo(s) ajoutée(s) à la galerie ✓`,
  };
}

export async function toggleFeaturedGalleryAction(
  id: string,
  nextFeatured: boolean
): Promise<GalleryAdminState> {
  const { supabase } = await requireAdmin();
  const idOk = z.string().uuid().safeParse(id);
  if (!idOk.success) return { error: "Identifiant invalide." };

  const { error } = await supabase
    .from("gallery_images")
    .update({ is_featured: nextFeatured })
    .eq("id", idOk.data);

  if (error) return { error: error.message };
  revalidateGallery();
  return { success: "Mise en avant mise à jour ✓" };
}

export async function updateGalleryOrderAction(
  id: string,
  sortOrder: number
): Promise<GalleryAdminState> {
  const { supabase } = await requireAdmin();
  const idOk = z.string().uuid().safeParse(id);
  if (!idOk.success) return { error: "Identifiant invalide." };

  const { error } = await supabase
    .from("gallery_images")
    .update({ sort_order: sortOrder })
    .eq("id", idOk.data);

  if (error) return { error: error.message };
  revalidateGallery();
  return { success: "Ordre mis à jour ✓" };
}

export async function deleteGalleryImageAction(
  id: string,
  imagePath: string
): Promise<GalleryAdminState> {
  const { supabase } = await requireAdmin();
  const idOk = z.string().uuid().safeParse(id);
  if (!idOk.success) return { error: "Identifiant invalide." };

  // Si l'image vient du bucket Storage "gallery", on la supprime aussi du stockage
  const marker = "/storage/v1/object/public/gallery/";
  const idx = imagePath.indexOf(marker);
  if (idx !== -1) {
    const objectKey = imagePath.slice(idx + marker.length);
    await supabase.storage.from("gallery").remove([objectKey]);
  }

  const { error } = await supabase
    .from("gallery_images")
    .delete()
    .eq("id", idOk.data);

  if (error) return { error: error.message };
  revalidateGallery();
  return { success: "Photo supprimée ✓" };
}
