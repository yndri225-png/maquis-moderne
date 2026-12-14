import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";

const requestSchema = z.object({
  categories: z
    .array(
      z.object({
        id: z.number().int(),
        name: z.string().max(120),
      })
    )
    .max(30),
  items: z
    .array(
      z.object({
        id: z.string().max(120),
        name: z.string().max(150),
        description: z.string().max(600).nullable().optional(),
      })
    )
    .max(100),
});

// Cache mémoire serveur pour éviter de retraduire les mêmes textes
const textCache = new Map<string, string>();

// Lexique culinaire ivoirien pour des traductions naturelles et immédiates
const CULINARY_DICTIONARY: Record<string, string> = {
  "Grillades & braisés": "Charcoal Grills & Braised",
  "Spécialités ivoiriennes": "Ivorian Specialties",
  "Accompagnements": "Side Dishes",
  "Boissons maison": "House Drinks",
  "Desserts": "Desserts",
  "Entrées & Partages": "Starters & Sharing",
  "Poisson braisé (Carpe)": "Charcoal-Grilled Carp",
  "Poulet braisé entier": "Whole Charcoal-Grilled Chicken",
  "Brochettes de bœuf (5)": "Grilled Beef Skewers (5 pcs)",
  "Choukouya de mouton": "Spiced Charcoal-Grilled Mutton (Choukouya)",
  "Kedjenou de poulet": "Slow-Simmered Ivorian Chicken Stew (Kedjenou)",
  "Garba revisité": "Signature Garba (Crispy Tuna & Attiéké)",
  "Foutou banane sauce graine": "Plantain Foutou with Palm Nut Sauce",
  "Alloco doré": "Golden Fried Sweet Plantains (Alloco)",
  "Attiéké frais": "Steamed Cassava Couscous (Attiéké)",
  "Bissap maison": "House Hibiscus Infusion (Bissap)",
  "Gnamakoudji maison": "Fresh Ginger Drink (Gnamakoudji)",
};

async function translateSingleViaFreeApi(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return "";

  const dictHit = CULINARY_DICTIONARY[trimmed];
  if (dictHit) return dictHit;

  const cached = textCache.get(trimmed);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=fr|en`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as {
        responseData?: { translatedText?: string };
      };
      const translated = json.responseData?.translatedText?.trim();
      if (translated && !translated.toUpperCase().includes("MYMEMORY WARNING")) {
        textCache.set(trimmed, translated);
        return translated;
      }
    }
  } catch {
    // Repli silencieux sur le texte original si l'API externe est lente/hors ligne
  }

  return trimmed;
}

/**
 * POST /api/translate-menu
 * Traduit automatiquement catégories et plats du français vers l'anglais.
 * Utilise GEMINI_API_KEY si présente, sinon le lexique culinaire + API MyMemory gratuite.
 */
export async function POST(request: Request) {
  const rl = await checkRateLimit("api:translate-menu", 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de requêtes de traduction. Réessayez dans quelques minutes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const { categories, items } = parsed.data;
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  // Option 1 : traduction gastronomique en 1 appel via Gemini API si la clé est configurée
  if (geminiKey) {
    try {
      const prompt = `Translate this Ivorian restaurant menu from French to natural, appetizing English. Return ONLY valid JSON with keys "categories" (object mapping string id to English name) and "items" (object mapping id to {"name": "...", "description": "..."}). Keep iconic Ivorian dish names (Attiéké, Kedjenou, Garba, Alloco, Choukouya, Foutou) with brief appetizing English explanations.\nInput:\n${JSON.stringify({ categories, items })}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsedJson = JSON.parse(rawText);
          if (parsedJson?.categories && parsedJson?.items) {
            return NextResponse.json(parsedJson);
          }
        }
      }
    } catch {
      // Bascule automatique vers l'API gratuite
    }
  }

  // Option 2 : Lexique culinaire + API MyMemory gratuite (fonctionne sans clé API)
  const translatedCategories: Record<string, string> = {};
  const translatedItems: Record<string, { name: string; description: string }> =
    {};

  await Promise.all([
    ...categories.map(async (cat) => {
      translatedCategories[String(cat.id)] = await translateSingleViaFreeApi(
        cat.name
      );
    }),
    ...items.map(async (item) => {
      const [enName, enDesc] = await Promise.all([
        translateSingleViaFreeApi(item.name),
        item.description
          ? translateSingleViaFreeApi(item.description)
          : Promise.resolve(""),
      ]);
      translatedItems[item.id] = { name: enName, description: enDesc };
    }),
  ]);

  return NextResponse.json({
    categories: translatedCategories,
    items: translatedItems,
  });
}
