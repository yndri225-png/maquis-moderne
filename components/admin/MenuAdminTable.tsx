"use client";

import { useActionState, useOptimistic, useState, useTransition } from "react";
import {
  createMenuItemAction,
  updateMenuItemAction,
  deleteMenuItemAction,
  toggleAvailabilityAction,
  setDishOfDayAction,
  type MenuActionState,
} from "@/app/admin/(protected)/menu/actions";

export type CategoryRow = {
  id: number;
  name: string;
  slug: string;
  position: number;
};

export type MenuItemRow = {
  id: string;
  category_id: number;
  name: string;
  description: string | null;
  price_fcfa: number;
  image_url: string | null;
  image_alt: string | null;
  is_available: boolean;
  is_dish_of_day: boolean;
  tags: string[];
  available_days: number[];
  spicy_level: number;
  prep_minutes: number | null;
  position: number;
};

const TAG_OPTIONS = [
  { value: "végétarien", label: "Végétarien" },
  { value: "spécialité maison", label: "Spécialité maison" },
  { value: "best-seller", label: "Best-seller" },
  { value: "nouveau", label: "Nouveau" },
] as const;

const DAYS_OPTIONS = [
  { iso: 1, label: "Lun" },
  { iso: 2, label: "Mar" },
  { iso: 3, label: "Mer" },
  { iso: 4, label: "Jeu" },
  { iso: 5, label: "Ven" },
  { iso: 6, label: "Sam" },
  { iso: 7, label: "Dim" },
] as const;

function formatFCFA(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} FCFA`;
}

type DishFormProps = {
  categories: CategoryRow[];
  initialItem?: MenuItemRow | null;
  onCancel: () => void;
  onSuccessMessage: (msg: string) => void;
};

function DishForm({
  categories,
  initialItem,
  onCancel,
  onSuccessMessage,
}: DishFormProps) {
  const isEditing = Boolean(initialItem);
  const actionFn = isEditing ? updateMenuItemAction : createMenuItemAction;
  const [mondayChecked, setMondayChecked] = useState(
    initialItem?.available_days.includes(1) ?? false
  );

  const [state, formAction, isPending] = useActionState<MenuActionState, FormData>(
    async (prevState, formData) => {
      const result = await actionFn(prevState, formData);
      if (result.success) {
        onSuccessMessage(result.success);
        onCancel();
      }
      return result;
    },
    {}
  );

  return (
    <form
      action={formAction}
      className="mb-6 rounded-2xl border border-[#C9973A]/40 bg-white p-5 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-[#2A2420]">
          {isEditing ? `Modifier « ${initialItem?.name} »` : "Ajouter un nouveau plat"}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] rounded-lg px-3 py-2 text-sm font-medium text-[#2A2420]/70 hover:bg-[#F6EFE4] cursor-pointer"
        >
          Fermer
        </button>
      </div>

      {isEditing && initialItem && (
        <input type="hidden" name="id" value={initialItem.id} />
      )}

      {state.error && (
        <div
          role="alert"
          className="rounded-lg border border-[#B5523B] bg-[#B5523B]/10 px-4 py-2.5 text-sm font-medium text-[#8C3320]"
        >
          {state.error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="dish-name" className="block text-sm font-medium text-[#2A2420] mb-1">
            Nom du plat *
          </label>
          <input
            id="dish-name"
            name="name"
            type="text"
            required
            defaultValue={initialItem?.name ?? ""}
            className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="dish-category" className="block text-sm font-medium text-[#2A2420] mb-1">
            Catégorie *
          </label>
          <select
            id="dish-category"
            name="category_id"
            required
            defaultValue={initialItem?.category_id ?? categories[0]?.id ?? ""}
            className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 bg-white px-3.5 py-2 text-sm"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="dish-price" className="block text-sm font-medium text-[#2A2420] mb-1">
            Prix (FCFA) *
          </label>
          <input
            id="dish-price"
            name="price_fcfa"
            type="number"
            min={0}
            step={50}
            required
            defaultValue={initialItem?.price_fcfa ?? 0}
            className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="dish-spicy" className="block text-sm font-medium text-[#2A2420] mb-1">
              Piment (0–3)
            </label>
            <select
              id="dish-spicy"
              name="spicy_level"
              defaultValue={initialItem?.spicy_level ?? 0}
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 bg-white px-3 py-2 text-sm"
            >
              <option value={0}>0 — Aucun</option>
              <option value={1}>1 — 🌶️ Doux</option>
              <option value={2}>2 — 🌶️🌶️ Moyen</option>
              <option value={3}>3 — 🌶️🌶️🌶️ Fort</option>
            </select>
          </div>

          <div>
            <label htmlFor="dish-prep" className="block text-sm font-medium text-[#2A2420] mb-1">
              Prépa (min)
            </label>
            <input
              id="dish-prep"
              name="prep_minutes"
              type="number"
              min={1}
              max={240}
              defaultValue={initialItem?.prep_minutes ?? ""}
              placeholder="25"
              className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="dish-file" className="block text-sm font-medium text-[#2A2420] mb-1">
            Envoyer une photo (bucket menu, max 5 Mo)
          </label>
          <input
            id="dish-file"
            name="image_file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3 py-2 text-sm"
          />
          <input
            type="hidden"
            name="image_url"
            defaultValue={initialItem?.image_url ?? ""}
          />
        </div>

        <div>
          <label htmlFor="dish-alt" className="block text-sm font-medium text-[#2A2420] mb-1">
            Texte alternatif de la photo (obligatoire si photo)
          </label>
          <input
            id="dish-alt"
            name="image_alt"
            type="text"
            defaultValue={initialItem?.image_alt ?? ""}
            placeholder="Ex : Carpe braisée dorée servie avec attiéké"
            className="w-full min-h-[44px] rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="dish-description" className="block text-sm font-medium text-[#2A2420] mb-1">
          Description courte
        </label>
        <textarea
          id="dish-description"
          name="description"
          rows={2}
          maxLength={300}
          defaultValue={initialItem?.description ?? ""}
          className="w-full rounded-xl border border-[#2A2420]/20 px-3.5 py-2 text-sm"
        />
      </div>

      {/* Jours de disponibilité */}
      <div>
        <p className="text-sm font-medium text-[#2A2420] mb-2">
          Jours de disponibilité
        </p>
        <div className="flex flex-wrap gap-3">
          {DAYS_OPTIONS.map((d) => {
            const defaultChecked = initialItem
              ? initialItem.available_days.includes(d.iso)
              : d.iso !== 1;
            return (
              <label
                key={d.iso}
                className="inline-flex items-center gap-1.5 min-h-[44px] rounded-lg border border-[#2A2420]/15 px-3 py-1.5 text-sm cursor-pointer"
              >
                <input
                  type="checkbox"
                  name="available_days"
                  value={d.iso}
                  defaultChecked={defaultChecked}
                  onChange={
                    d.iso === 1
                      ? (e) => setMondayChecked(e.target.checked)
                      : undefined
                  }
                  className="h-4 w-4 accent-[#E8792B]"
                />
                {d.label}
              </label>
            );
          })}
        </div>
        {mondayChecked && (
          <p className="mt-2 text-xs font-medium text-[#8C3320]">
            Attention : le restaurant est habituellement fermé le lundi.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <fieldset className="flex flex-wrap items-center gap-4">
          <legend className="text-sm font-medium text-[#2A2420] mb-1 w-full">
            Étiquettes
          </legend>
          {TAG_OPTIONS.map((tag) => (
            <label
              key={tag.value}
              className="inline-flex items-center gap-2 text-sm text-[#2A2420] min-h-[44px] cursor-pointer"
            >
              <input
                type="checkbox"
                name="tags"
                value={tag.value}
                defaultChecked={initialItem?.tags.includes(tag.value) ?? false}
                className="h-4 w-4 accent-[#E8792B]"
              />
              {tag.label}
            </label>
          ))}
        </fieldset>

        <label className="inline-flex items-center gap-2 text-sm font-medium text-[#2A2420] min-h-[44px] cursor-pointer">
          <input
            type="checkbox"
            name="is_available"
            defaultChecked={initialItem?.is_available ?? true}
            className="h-4 w-4 accent-[#2F5D3A]"
          />
          Disponible à la carte
        </label>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="min-h-[44px] rounded-xl bg-[#E8792B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#d4691d] disabled:opacity-60 cursor-pointer"
        >
          {isPending
            ? "Enregistrement…"
            : isEditing
              ? "Enregistrer les modifications"
              : "Ajouter le plat"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] rounded-xl border border-[#2A2420]/20 px-4 py-2.5 text-sm font-medium text-[#2A2420] hover:bg-[#F6EFE4] cursor-pointer"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}

type OptimisticAction =
  | { type: "toggle"; id: string }
  | { type: "dish_of_day"; id: string }
  | { type: "delete"; id: string };

export function MenuAdminTable({
  categories,
  items,
}: {
  categories: CategoryRow[];
  items: MenuItemRow[];
}) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItemRow | null>(null);
  const [feedback, setFeedback] = useState<MenuActionState | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | "all">("all");
  const [isPending, startTransition] = useTransition();

  const [optimisticItems, applyOptimistic] = useOptimistic(
    items,
    (state: MenuItemRow[], action: OptimisticAction) => {
      switch (action.type) {
        case "toggle":
          return state.map((i) =>
            i.id === action.id ? { ...i, is_available: !i.is_available } : i
          );
        case "dish_of_day":
          return state.map((i) => ({
            ...i,
            is_dish_of_day: i.id === action.id,
          }));
        case "delete":
          return state.filter((i) => i.id !== action.id);
      }
    }
  );

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const filteredItems = optimisticItems.filter((item) => {
    const matchesCat =
      selectedCategory === "all" || item.category_id === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      (item.description ?? "").toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  function handleToggleAvailability(item: MenuItemRow) {
    startTransition(async () => {
      applyOptimistic({ type: "toggle", id: item.id });
      const res = await toggleAvailabilityAction(item.id, !item.is_available);
      setFeedback(res);
    });
  }

  function handleSetDishOfDay(item: MenuItemRow) {
    startTransition(async () => {
      applyOptimistic({ type: "dish_of_day", id: item.id });
      const res = await setDishOfDayAction(item.id);
      setFeedback(res);
    });
  }

  function handleDelete(item: MenuItemRow) {
    if (!window.confirm(`Supprimer définitivement « ${item.name} » ?`)) {
      return;
    }
    startTransition(async () => {
      applyOptimistic({ type: "delete", id: item.id });
      const res = await deleteMenuItemAction(item.id);
      setFeedback(res);
    });
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2A2420]">
            Gestion du menu ({optimisticItems.length} plats)
          </h1>
          <p className="text-sm text-[#2A2420]/70">
            Modifiez vos plats, prix et disponibilités en un clic.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setShowCreateForm((prev) => !prev);
          }}
          className="min-h-[42px] rounded-xl bg-[#E8792B] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#d4691d] transition cursor-pointer"
        >
          {showCreateForm ? "Fermer le formulaire" : "+ Ajouter un plat"}
        </button>
      </div>

      {/* Barre de recherche et filtres rapides */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#2A2420]/10 bg-white p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher un plat (ex : poisson, kedjenou...)"
          className="w-full sm:max-w-xs min-h-[38px] rounded-xl border border-[#2A2420]/15 bg-[#F6EFE4]/50 px-3.5 py-1.5 text-sm text-[#2A2420] placeholder:text-[#2A2420]/45 focus:border-[#E8792B] focus:bg-white focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#141110] text-white"
                : "bg-[#2A2420]/5 text-[#2A2420]/75 hover:bg-[#2A2420]/10"
            }`}
          >
            Tous ({optimisticItems.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-[#E8792B] text-white"
                  : "bg-[#2A2420]/5 text-[#2A2420]/75 hover:bg-[#2A2420]/10"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {feedback?.success && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-[#2F5D3A]/40 bg-[#2F5D3A]/10 px-4 py-3 text-sm font-medium text-[#2F5D3A]"
        >
          {feedback.success}
        </div>
      )}

      {feedback?.error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-[#B5523B] bg-[#B5523B]/10 px-4 py-3 text-sm font-medium text-[#8C3320]"
        >
          {feedback.error}
        </div>
      )}

      {showCreateForm && (
        <DishForm
          categories={categories}
          onCancel={() => setShowCreateForm(false)}
          onSuccessMessage={(msg) => setFeedback({ success: msg })}
        />
      )}

      {editingItem && (
        <DishForm
          key={editingItem.id}
          categories={categories}
          initialItem={editingItem}
          onCancel={() => setEditingItem(null)}
          onSuccessMessage={(msg) => setFeedback({ success: msg })}
        />
      )}

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[#2A2420]/10 bg-white p-8 text-center text-sm text-[#2A2420]/70">
          Aucun plat ne correspond à votre recherche.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#2A2420]/10 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#2A2420]/10 bg-[#141110]/5 text-xs font-semibold uppercase tracking-wider text-[#2A2420]/70">
              <tr>
                <th className="px-4 py-3">Plat</th>
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3">Prix</th>
                <th className="px-4 py-3">Jours</th>
                <th className="px-4 py-3">Disponibilité</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2420]/10">
              {filteredItems.map((item) => (
                <tr
                  key={item.id}
                  className={`transition-colors hover:bg-[#F6EFE4]/40 ${
                    item.is_available ? "" : "bg-[#2A2420]/[0.03] opacity-75"
                  }`}
                >
                  <td className="px-4 py-3 align-top">
                    <div className="font-semibold text-[#2A2420] flex flex-wrap items-center gap-2">
                      <span>{item.name}</span>
                      {item.is_dish_of_day && (
                        <span className="inline-flex items-center rounded-full bg-[#C9973A]/20 px-2.5 py-0.5 text-xs font-semibold text-[#8a6318]">
                          ★ Plat du jour
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3 align-top whitespace-nowrap text-[#2A2420]/80">
                    {categoryMap.get(item.category_id) ?? "—"}
                  </td>

                  <td className="px-4 py-3 align-top whitespace-nowrap font-semibold text-[#2A2420]">
                    {formatFCFA(item.price_fcfa)}
                  </td>

                  <td className="px-4 py-3 align-top text-xs text-[#2A2420]/75">
                    {DAYS_OPTIONS.filter((d) =>
                      item.available_days.includes(d.iso)
                    )
                      .map((d) => d.label)
                      .join(", ")}
                  </td>

                  <td className="px-4 py-3 align-top whitespace-nowrap">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggleAvailability(item)}
                      className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                        item.is_available
                          ? "bg-[#2F5D3A]/15 text-[#2F5D3A]"
                          : "bg-[#B5523B]/15 text-[#8C3320]"
                      }`}
                    >
                      {item.is_available ? "Disponible" : "Indisponible"}
                    </button>
                  </td>

                  <td className="px-4 py-3 align-middle whitespace-nowrap text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {!item.is_dish_of_day && (
                        <button
                          type="button"
                          onClick={() => handleSetDishOfDay(item)}
                          className="min-h-[34px] rounded-lg border border-[#C9973A]/45 px-2.5 py-1 text-xs font-medium text-[#8a6318] hover:bg-[#C9973A]/10 transition cursor-pointer"
                        >
                          ★ Plat du jour
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => {
                          setShowCreateForm(false);
                          setEditingItem(item);
                        }}
                        className="min-h-[34px] rounded-lg border border-[#2A2420]/20 px-2.5 py-1 text-xs font-medium text-[#2A2420] hover:bg-[#2A2420]/5 transition cursor-pointer"
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="min-h-[34px] rounded-lg border border-[#B5523B]/35 px-2.5 py-1 text-xs font-medium text-[#8C3320] hover:bg-[#B5523B]/10 transition cursor-pointer"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
