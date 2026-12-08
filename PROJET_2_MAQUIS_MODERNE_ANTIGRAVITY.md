# PROJET 2 — « Le Maquis Moderne » : spécifications complètes pour l'agent

> **À l'agent (Antigravity) :** ce fichier est ta source de vérité pour concevoir et construire ce projet de A à Z.
> Lis-le **en entier** avant toute action. Respecte l'ordre des phases (section 12) et les **points d'arrêt** (🛑) où tu dois attendre ma validation.
> En cas de doute ou de contradiction avec la documentation officielle à jour d'un outil, **la documentation officielle l'emporte** : signale-le-moi.

---

## 0. Règles de collaboration (à respecter en permanence)

1. **Je suis en apprentissage.** Explique en français, simplement, ce que tu fais et pourquoi, avant chaque étape importante. Commente le code en français.
2. **Plan d'abord, code ensuite.** Au début de chaque phase : présente ton plan (fichiers créés/modifiés, commandes, risques), puis attends mon « OK ».
3. **🛑 Points d'arrêt.** À la fin de chaque phase : résume ce qui a été fait, liste les vérifications que je dois faire moi-même, propose un message de commit, et **arrête-toi**.
4. **Ne crée aucun compte et n'entre aucun secret à ma place.** Les créations de comptes (Supabase, Google Cloud, Vercel, Resend, nom de domaine) et la saisie des clés sont faites **par moi**. Donne-moi des instructions pas à pas, puis j'écris les valeurs dans `.env.local`.
5. **Jamais de secret dans le code ni sur GitHub.** `.env.local` doit être dans `.gitignore` dès la première minute.
6. **Versions :** utilise les versions stables actuelles. Avant d'écrire du code Supabase/Next.js, vérifie la documentation officielle à jour (APIs qui changent : `proxy.ts` vs `middleware.ts`, clés `publishable`/`secret` vs `anon`/`service_role`, configuration Tailwind v4).
7. **Pas de dépendance inutile.** Justifie chaque nouvelle bibliothèque en une phrase.
8. **Petits pas testables.** Après chaque fonctionnalité : lance le build/lint/tests, corrige les erreurs avant de continuer.
9. **Ne commence jamais la version 2 (section 13) sans que je le demande.**

---

## 1. Contexte et objectif

- **Client (fictif, projet de démonstration de mon agence) :** « Le Maquis Moderne », restaurant de cuisine ivoirienne revisitée, **Cocody Riviera 3, Abidjan, Côte d'Ivoire**.
- **Persona gérant :** Koffi, 45 ans, peu à l'aise avec l'informatique, utilise surtout **WhatsApp sur son téléphone Android**. Les clients l'appellent sans arrêt pour connaître le menu, le plat du jour et réserver ; les prix sur Facebook ne sont jamais à jour.
- **Objectifs :** réduire les appels, remplir les tables en semaine, donner envie (site **immersif**), permettre à Koffi de tout gérer **depuis son téléphone sans code**.
- **Public :** clients ivoiriens, **80 % sur mobile**, souvent sur **connexion 3G/4G instable** et téléphones d'entrée de gamme → le site doit être **immersif ET léger**.
- **Mention obligatoire dans le pied de page :** « Projet de démonstration — restaurant fictif ».

---

## 2. Périmètre de la version 1 (MVP) — obligatoire

### Pages publiques
| Route | Contenu |
|---|---|
| `/` | Accueil immersif (7 sections, voir §6) |
| `/menu` | Menu dynamique depuis Supabase : catégories, prix FCFA, badge « Indisponible », filtres par étiquette, plat du jour en vedette |
| `/galerie` | Mosaïque de photos (plats, salle, soirées) avec agrandissement au toucher |
| `/reserver` | Formulaire de réservation + page/état de confirmation |
| `/contact` | Carte Google Maps (Embed), point de repère, horaires, bouton « Itinéraire », bouton WhatsApp |
| `/mentions-legales` | Mentions légales + politique de confidentialité (loi ivoirienne n° 2013-450, ARTCI) |

### Espace d'administration (protégé)
| Route | Contenu |
|---|---|
| `/admin/login` | Connexion e-mail + mot de passe (Supabase Auth) |
| `/admin` | Tableau de bord : réservations du jour, couverts réservés ce soir / capacité |
| `/admin/menu` | CRUD des plats : ajout, modification, suppression (avec confirmation), interrupteur « Disponible », bouton « Plat du jour » |
| `/admin/reservations` | Liste filtrable par statut et par date ; boutons Confirmer / Annuler ; bouton **« Confirmer par WhatsApp »** (lien `wa.me` pré-rempli) |

### Éléments permanents
- Bouton WhatsApp flottant (public).
- Sur mobile, barre « Réserver une table » collée en bas d'écran (public, sauf sur `/reserver`).

---

## 3. Stack technique

| Outil | Rôle |
|---|---|
| Next.js (App Router, dernière version stable) + TypeScript (strict) | Front + back |
| Tailwind CSS (version installée par create-next-app) | Styles |
| Supabase (Postgres, Auth, Storage en V2) | Données, connexion |
| `@supabase/supabase-js` + `@supabase/ssr` | Clients Supabase |
| `zod` | Validation des formulaires |
| `motion` (ex-Framer Motion) | Apparitions / transitions |
| `gsap` + ScrollTrigger | Effets liés au défilement (accueil uniquement) |
| Google Maps **Embed API** | Carte (iframe) |
| Resend (optionnel) | Accusé de réception par e-mail si le client a donné son e-mail |
| Vitest | Tests unitaires |
| Vercel | Hébergement |

Gestionnaire de paquets : `npm`. Alias d'import : `@/`.

---

## 4. Adaptations « Côte d'Ivoire » (non négociables)

- **Langue :** français, ton chaleureux et local, sans caricature.
- **Monnaie :** FCFA, nombres entiers, séparateur de milliers = espace insécable → `3 500 FCFA`. Utiliser `Intl.NumberFormat('fr-FR')` puis suffixe ` FCFA`.
- **Fuseau horaire :** `Africa/Abidjan` (GMT+0, pas d'heure d'été). Toujours afficher les dates avec `timeZone: 'Africa/Abidjan'`, locale `fr-FR`.
- **Téléphone :** format stocké `+225XXXXXXXXXX` (10 chiffres après +225). La saisie accepte : `07 07 12 34 56`, `0707123456`, `+225 07 07 12 34 56`, `00225 0707123456` → normaliser. Clavier numérique (`inputMode="tel"`).
- **Adresse :** toujours accompagnée d'un **point de repère** : « Riviera 3, après le carrefour de la Riviera 3, en face de la pharmacie » (texte fictif, modifiable dans `lib/config.ts`).
- **WhatsApp au centre :** confirmation au client par WhatsApp depuis l'admin ; e-mail facultatif.
- **Occasions de réservation :** `Repas entre amis`, `Anniversaire`, `Repas d'affaires`, `Sortie en famille`, `Privatisation`, `Autre`.
- **Données personnelles :** case de consentement obligatoire, données minimales, page de confidentialité.

---

## 5. Direction artistique et design system

### Ambiance
Le maquis à la tombée de la nuit : braise, lumière chaude, convivialité, modernité. Premium mais accessible.

### Couleurs (tokens CSS / Tailwind)
| Token | Hex | Usage |
|---|---|---|
| `charbon` | `#141110` | Fonds sombres, héros |
| `braise` | `#E8792B` | Couleur d'accent, boutons principaux |
| `ocre` | `#C9973A` | Détails, séparateurs |
| `terracotta` | `#B5523B` | Badges, survols |
| `bananier` | `#2F5D3A` | Badges végétarien, succès |
| `creme` | `#F6EFE4` | Fonds clairs |
| `encre` | `#2A2420` | Texte sur fond clair |

Vérifie le contraste (WCAG AA) de chaque combinaison texte/fond utilisée ; ajuste les teintes si nécessaire et dis-le-moi.

### Typographie (via `next/font/google`)
- Titres : **Fraunces** (ou Playfair Display) — personnalité, chaleur.
- Texte : **DM Sans** (ou Inter) — lisibilité sur petit écran.

### Motifs
Motif géométrique discret inspiré du pagne/wax, en SVG léger, utilisé comme séparateur ou filigrane (opacité faible). Le créer en SVG inline, pas d'image lourde.

### Composants UI
Boutons larges (≥ 44 px de haut), coins arrondis, ombres douces, cartes de plats avec photo, nom, description courte, prix, étiquettes.

---

## 6. Expérience immersive — page d'accueil

Sections dans l'ordre :

1. **Héros plein écran** : vidéo muette en boucle (`/videos/hero.mp4` + `hero.webm`, 10–15 s, ≤ 3 Mo) avec image `poster` affichée immédiatement. Titre « Le goût d'Abidjan, version moderne » en fondu. Boutons : « Réserver une table » / « Voir le menu ».
   - Si `navigator.connection?.saveData === true` **ou** `prefers-reduced-motion: reduce` → **image fixe uniquement**, pas de vidéo.
2. **Notre histoire** : récit au défilement avec **parallaxe** (GSAP ScrollTrigger) : la braise, le chef, le marché.
3. **Le plat du jour** : grande carte animée, données **lues depuis Supabase**.
4. **Nos spécialités** : défilement **horizontal piloté par le scroll** (GSAP) des plats marqués `specialite`.
5. **L'ambiance** : mosaïque de photos (soirées live, matchs, anniversaires), zoom au toucher.
6. **Ils ont aimé** : 3 avis clients (données statiques dans `lib/config.ts`, fictifs et marqués comme exemples).
7. **Venir nous voir** : mini-carte, repère, horaires, boutons Itinéraire + WhatsApp.

Option : **ambiance sonore** désactivée par défaut, bouton visible pour l'activer (fichier ≤ 500 Ko).

### Règles de performance de l'immersif
- Animer **uniquement** `transform` et `opacity`.
- GSAP et les composants animés : **chargés côté client uniquement sur l'accueil** (import dynamique).
- Respect strict de `prefers-reduced-motion` (animations désactivées ou réduites).
- **Budget :** Lighthouse mobile **Performance ≥ 85**, **Accessibilité ≥ 90**, **SEO ≥ 95** ; LCP < 2,5 s en 4G ; JS de la page d'accueil le plus léger possible.

### Médias
- Si tu peux générer des images, génère des photos réalistes de plats ivoiriens et d'ambiance (indiquées comme générées), sinon crée des **placeholders** élégants (dégradés aux couleurs de la charte + nom du plat).
- Range-les dans `public/images/...` ; toutes les images passent par `next/image` (formats modernes, tailles adaptées, `loading` paresseux hors écran, `priority` seulement pour le héros).
- Pour la vidéo : prévois l'emplacement et le code ; je fournirai le fichier. En attendant, le héros utilise l'image.

---

## 7. Base de données (Supabase / PostgreSQL)

Crée le fichier `supabase/migrations/0001_init.sql` avec **exactement** ce schéma (tu peux proposer des améliorations, mais explique-les et attends mon accord) :

```sql
-- ===== TABLES =====
create table public.categories (
  id serial primary key,
  name text not null,
  slug text not null unique,
  position int not null default 0
);

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id int not null references public.categories(id) on delete restrict,
  name text not null,
  description text,
  price_fcfa int not null check (price_fcfa >= 0),
  image_url text,
  is_available boolean not null default true,
  is_dish_of_day boolean not null default false,
  tags text[] not null default '{}',          -- valeurs : vegetarien, epice, specialite
  position int not null default 0,
  created_at timestamptz not null default now()
);

-- un seul plat du jour à la fois
create unique index one_dish_of_day on public.menu_items (is_dish_of_day) where is_dish_of_day;

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  phone text not null check (phone ~ '^\+225[0-9]{10}$'),
  email text,
  party_size int not null check (party_size between 1 and 30),
  reserved_at timestamptz not null,
  occasion text,
  note text check (note is null or char_length(note) <= 500),
  consent boolean not null default false,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled')),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'staff' check (role in ('staff','admin'))
);

create table public.settings (
  id int primary key default 1 check (id = 1),
  capacity_per_slot int not null default 40,
  whatsapp_number text not null default '+2250700000000'
);

-- ===== SÉCURITÉ (RLS) =====
alter table public.categories   enable row level security;
alter table public.menu_items   enable row level security;
alter table public.reservations enable row level security;
alter table public.profiles     enable row level security;
alter table public.settings     enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Lecture publique du menu, écriture admin
create policy "categories_select" on public.categories for select using (true);
create policy "categories_admin"  on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "menu_select"       on public.menu_items for select using (true);
create policy "menu_admin"        on public.menu_items for all using (public.is_admin()) with check (public.is_admin());

-- Réservations : création publique (toujours 'pending' + consentement), lecture/modif admin
create policy "reservations_insert" on public.reservations for insert
  with check (status = 'pending' and consent = true);
create policy "reservations_admin"  on public.reservations for all
  using (public.is_admin()) with check (public.is_admin());

-- Profils : chacun lit le sien ; le rôle ne se modifie qu'en SQL
create policy "profiles_select_own" on public.profiles for select using (id = auth.uid());

-- Réglages : lecture publique, modification admin
create policy "settings_select" on public.settings for select using (true);
create policy "settings_update" on public.settings for update using (public.is_admin()) with check (public.is_admin());

-- Anti-abus : nombre de réservations d'un numéro sur une journée (Abidjan),
-- appelable par le public sans lui donner accès aux réservations.
create or replace function public.reservations_count_for_phone(p_phone text, p_day date)
returns int language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.reservations
  where phone = p_phone
    and (created_at at time zone 'Africa/Abidjan')::date = p_day;
$$;
revoke all on function public.reservations_count_for_phone(text, date) from public;
grant execute on function public.reservations_count_for_phone(text, date) to anon, authenticated;
```

### Données de démonstration : `supabase/seed.sql`
- Une ligne `settings`.
- 5 catégories : `Grillades & braisés`, `Spécialités ivoiriennes`, `Accompagnements`, `Boissons locales`, `Desserts`.
- ~20 plats (prix FCFA réalistes pour un maquis haut de gamme), par exemple :

| Catégorie | Plat | Prix | Étiquettes |
|---|---|---|---|
| Grillades & braisés | Poisson braisé (carpe) | 7 500 | specialite, epice |
| Grillades & braisés | Poulet braisé entier | 9 000 | specialite |
| Grillades & braisés | Brochettes de bœuf (5) | 4 000 | epice |
| Grillades & braisés | Choukouya de mouton | 6 500 | epice |
| Spécialités ivoiriennes | Kedjenou de poulet | 7 000 | specialite |
| Spécialités ivoiriennes | Garba revisité (thon frit, attiéké) | 3 500 | specialite, epice |
| Spécialités ivoiriennes | Foutou banane sauce graine | 6 000 | — |
| Spécialités ivoiriennes | Placali sauce kplala | 5 500 | epice |
| Spécialités ivoiriennes | Sauce arachide au poulet | 6 000 | — |
| Accompagnements | Attiéké | 1 000 | vegetarien |
| Accompagnements | Alloco | 1 500 | vegetarien |
| Accompagnements | Riz blanc parfumé | 1 000 | vegetarien |
| Accompagnements | Igname frite | 1 500 | vegetarien |
| Boissons locales | Bissap maison | 1 000 | vegetarien |
| Boissons locales | Gnamankoudji (gingembre) | 1 000 | vegetarien, epice |
| Boissons locales | Jus de baobab (bouye) | 1 500 | vegetarien |
| Boissons locales | Eau minérale 1,5 L | 1 000 | vegetarien |
| Desserts | Dêguê (mil et lait caillé) | 1 500 | vegetarien |
| Desserts | Salade de fruits tropicaux | 2 000 | vegetarien |
| Desserts | Banane flambée | 2 500 | vegetarien |

- Marquer **1** plat du jour (ex. Kedjenou) et **1** plat indisponible (pour tester le badge).
- Descriptions : 15 mots maximum, qui donnent faim.

### Création du compte admin (fait par moi, guide-moi)
1. Supabase → Authentication → Users → créer l'utilisateur.
2. Supabase → Authentication → désactiver les inscriptions publiques (« Allow new users to sign up » = off).
3. SQL : `insert into public.profiles (id, role) values ('<uuid>', 'admin');`

---

## 8. Architecture du code

```
app/
  (public)/
    layout.tsx                 # en-tête, pied de page, bouton WhatsApp, barre Réserver mobile
    page.tsx                   # accueil immersif
    menu/page.tsx
    galerie/page.tsx
    reserver/page.tsx
    reserver/actions.ts        # Server Action createReservation
    contact/page.tsx
    mentions-legales/page.tsx
  admin/
    login/page.tsx
    login/actions.ts
    layout.tsx                 # vérifie requireAdmin() côté serveur
    page.tsx                   # tableau de bord
    menu/page.tsx
    menu/actions.ts            # create/update/delete/toggle/setDishOfDay
    reservations/page.tsx
    reservations/actions.ts    # updateStatus
  sitemap.ts
  robots.ts
  opengraph-image.(png|tsx)
components/
  home/ (Hero, Story, DishOfDay, Specialties, Ambiance, Reviews, VisitUs)
  menu/ (MenuList, MenuFilters, DishCard)
  ui/ (Button, Badge, Card, Toast…)
  WhatsAppButton.tsx, MobileReserveBar.tsx, Map.tsx, JsonLd.tsx
lib/
  config.ts                    # nom, adresse, repère, coordonnées GPS, horaires, avis, liens
  supabase/public.ts           # client SANS cookies (clé publique) → pages publiques cachables
  supabase/server.ts           # client @supabase/ssr avec cookies → admin
  supabase/client.ts           # client navigateur (si nécessaire)
  auth.ts                      # requireAdmin()
  format.ts                    # formatFCFA, formatDateAbidjan
  phone.ts                     # normalizeCIPhone
  whatsapp.ts                  # buildWaLink(phone, message)
  validation/reservation.ts    # schéma zod
  types/database.ts            # types générés par la CLI Supabase
proxy.ts (ou middleware.ts selon la version de Next.js)
supabase/migrations/0001_init.sql
supabase/seed.sql
tests/ (phone.test.ts, reservation.test.ts, format.test.ts)
scripts/test-rls.ts
```

### Règles d'architecture
- **Pages publiques :** Server Components + `export const revalidate = 60`, lecture via `lib/supabase/public.ts` (**sans cookies**, sinon la page devient dynamique et le cache ne fonctionne plus).
- **Admin :** client avec cookies (`lib/supabase/server.ts`), rendu dynamique.
- **Écritures :** uniquement via **Server Actions**. Chaque action admin commence par `await requireAdmin()` (vérification côté serveur du rôle dans `profiles`), puis appelle `revalidatePath('/menu')` et `revalidatePath('/')` après modification.
- **Protection des routes :** `proxy.ts`/`middleware.ts` rafraîchit la session et redirige `/admin/*` (sauf `/admin/login`) vers `/admin/login` si non connecté. **Ce n'est pas suffisant seul** : `requireAdmin()` dans le layout admin et dans chaque action.
- **Clé secrète Supabase (`service_role`/`secret`) : n'en a pas besoin pour le MVP. Ne l'utilise pas.** Si un besoin apparaît, demande-moi d'abord.

### `lib/config.ts` (valeurs fictives, modifiables)
- Nom, slogan, adresse, repère, coordonnées GPS (point fictif à Riviera 3), numéro WhatsApp affiché, e-mail.
- Horaires :
  - Lundi : fermé
  - Mardi–jeudi : 12:00–23:00
  - Vendredi–samedi : 12:00–00:00
  - Dimanche : 12:00–22:00
- Créneaux de réservation toutes les 30 min ; dernier créneau 1 h 30 avant la fermeture ; réservation possible de **aujourd'hui + 2 h** jusqu'à **J+60**.

---

## 9. Spécifications fonctionnelles détaillées

### 9.1 Menu (`/menu`)
- Plats groupés par catégorie (ordre `position`), puis par `position` / `name`.
- Plats indisponibles **visibles mais grisés** avec badge « Indisponible ».
- Filtres (côté client) : Tous / Végétarien / Épicé / Spécialité. Navigation rapide par catégorie (ancres collantes).
- Plat du jour mis en avant en haut.
- Erreur Supabase → message aimable (« Le menu est momentanément indisponible, appelez-nous ou écrivez-nous sur WhatsApp ») + bouton WhatsApp, pas de page blanche.

### 9.2 Réservation (`/reserver`)
Champs : date, heure (créneaux selon horaires), nombre de personnes (1–30), occasion, nom, téléphone, e-mail (facultatif), demande spéciale (≤ 500 caractères), **consentement** (obligatoire, lien vers `/mentions-legales#confidentialite`), champ caché **honeypot**.

Server Action `createReservation` :
1. Si honeypot rempli → faire semblant de réussir, ne rien enregistrer.
2. Valider avec zod (`lib/validation/reservation.ts`) : nom 2–80, téléphone normalisé `+225` + 10 chiffres, 1–30 personnes, date/heure dans un créneau ouvert et dans la fenêtre autorisée, consentement `true`, e-mail valide si présent.
3. Anti-abus : `rpc('reservations_count_for_phone')` → refuser au-delà de **3 demandes par numéro et par jour**.
4. Insérer avec `status: 'pending'` **sans `.select()` après l'insert** (la RLS interdit au public de relire la ligne → sinon erreur).
5. Si e-mail fourni et Resend configuré → accusé de réception (sinon ignorer sans erreur).
6. Afficher la confirmation : récapitulatif (date, heure Abidjan, personnes), « Nous vous confirmons votre table par WhatsApp », repère, bouton « Écrire au restaurant sur WhatsApp ».
- Erreurs affichées **en français à côté de chaque champ** ; formulaire utilisable sans JavaScript lourd (progressive enhancement avec `useActionState` si disponible).

### 9.3 Admin
- **Login :** e-mail + mot de passe, message d'erreur générique (« Identifiants incorrects »).
- **Tableau de bord :** réservations d'aujourd'hui (Abidjan) par heure ; total couverts confirmés + en attente vs `capacity_per_slot` ; lien vers les en attente.
- **Menu :** liste en **cartes** (pas de tableau large), interrupteur de disponibilité en 1 toucher, bouton plat du jour (désactive l'ancien puis active le nouveau dans la même action), formulaire ajout/modif (nom, description, prix, catégorie, étiquettes, URL photo), suppression avec confirmation, toast « Enregistré ✓ ».
- **Réservations :** filtres statut + date ; actions Confirmer / Annuler ; bouton **« Confirmer par WhatsApp »** → `https://wa.me/<numéro sans +>?text=<message encodé>` avec :
  > « Bonjour {prénom}, votre table pour {n} personne(s) est confirmée le {jour date} à {heure} au Maquis Moderne (Riviera 3, en face de la pharmacie). À très vite ! »
- Tout doit être confortable sur un écran de **360 px** de large.

### 9.4 Contact (`/contact`)
- Iframe **Google Maps Embed** (`NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY`), `loading="lazy"`, titre accessible.
- Si la clé est absente : afficher une image/encart de remplacement avec le bouton Itinéraire (le site ne doit pas casser).
- Bouton « Itinéraire » → `https://www.google.com/maps/dir/?api=1&destination=<lat>,<lng>`.
- Horaires, repère, bouton WhatsApp, bouton appel (`tel:`).

### 9.5 SEO local
- `metadata` unique par page (titre ≤ 60 caractères, description ≤ 155), ex. « Le Maquis Moderne — Restaurant ivoirien à Cocody Riviera ».
- **JSON-LD `Restaurant`** (composant `JsonLd`) : nom, adresse (`addressLocality: Abidjan`, `addressCountry: CI`), `geo`, téléphone, `openingHoursSpecification`, `servesCuisine: ["Ivoirienne","Africaine"]`, `priceRange`, `menu`, `acceptsReservations: true`.
- **Image Open Graph** soignée (aperçu lors du partage sur **WhatsApp** et Facebook).
- `sitemap.ts`, `robots.ts` (bloquer `/admin`).
- `lang="fr"` sur `<html>`.

### 9.6 Accessibilité
- Contrastes AA, focus visible, libellés de formulaire, textes alternatifs, cibles tactiles ≥ 44 px, navigation clavier, `prefers-reduced-motion` respecté.

---

## 10. Variables d'environnement

Crée `.env.example` (commité, sans valeurs) et explique-moi comment remplir `.env.local` (jamais commité) :

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=      # ou ANON_KEY selon le tableau de bord Supabase
NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY=         # clé restreinte au domaine + Maps Embed API
NEXT_PUBLIC_SITE_URL=http://localhost:3000
RESEND_API_KEY=                            # optionnel
RESEND_FROM=                               # optionnel, ex. reservations@domaine
```

---

## 11. Sécurité — checklist à valider avant la mise en ligne

- [ ] RLS activée sur **toutes** les tables.
- [ ] Aucune clé secrète Supabase dans le projet ; aucune variable secrète préfixée `NEXT_PUBLIC_`.
- [ ] `.env.local` ignoré par Git (vérifier `git status` et GitHub).
- [ ] `requireAdmin()` dans le layout admin **et** dans chaque Server Action admin.
- [ ] Inscriptions publiques désactivées dans Supabase Auth.
- [ ] Validation zod côté serveur de toutes les entrées.
- [ ] Honeypot + limite par numéro actifs.
- [ ] Clé Google Maps restreinte (référents HTTP : domaine + `localhost`, API : Maps Embed uniquement) + budget et alertes de facturation (fait par moi, guide-moi).
- [ ] En-têtes de sécurité raisonnables (`next.config` : `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors` via CSP minimale si possible sans casser la carte).

---

## 12. Plan d'exécution par phases (avec points d'arrêt)

Pour **chaque** phase : plan → mon OK → code → vérifications → résumé + commit proposé → 🛑.

### Phase 0 — Initialisation (≈ 1 h)
- Créer le projet Next.js (TypeScript, Tailwind, ESLint, App Router, alias `@/`), initialiser Git, `.gitignore`, `.env.example`, README minimal.
- Installer les dépendances de base (supabase-js, ssr, zod).
- Me guider pour créer le dépôt GitHub et le projet Supabase (région Europe de l'Ouest).
- ✅ `npm run dev` affiche une page ; `npm run build` passe.
- 🛑 STOP.

### Phase 1 — Design system et squelette (≈ 4 h)
- Tokens de couleurs, polices, motif SVG, composants `ui/`, layout public (en-tête, navigation mobile, pied de page avec mention « projet de démonstration », bouton WhatsApp, barre Réserver mobile), pages vides avec titres, `lib/config.ts`, `lib/format.ts`.
- ✅ Navigation fluide sur 360 px ; contrastes vérifiés.
- 🛑 STOP (je valide le style visuel).

### Phase 2 — Base de données (≈ 3 h)
- Écrire `0001_init.sql` et `seed.sql`. **M'expliquer chaque politique RLS** en langage simple.
- Me guider pour exécuter les scripts dans SQL Editor (ou via la CLI Supabase si je l'ai installée), générer `lib/types/database.ts`.
- ✅ Tables visibles avec RLS active ; plats de test présents.
- 🛑 STOP.

### Phase 3 — Site public et menu dynamique (≈ 6 h)
- `lib/supabase/public.ts`, page `/menu` complète (§9.1), plat du jour, filtres, galerie, contact (sans carte réelle si clé absente), mentions légales, accueil **version statique** (sections présentes, sans animations).
- ✅ Je modifie un prix dans Supabase → visible sur le site en ≤ 60 s ; plat indisponible grisé.
- 🛑 STOP.

### Phase 4 — Réservations (≈ 5 h)
- `lib/phone.ts`, schéma zod, Server Action (§9.2), page de confirmation, e-mail optionnel.
- Tests Vitest : normalisation téléphone, schéma (cas valides/invalides : 0 et 31 personnes, date passée, lundi, consentement absent, numéro à 8 chiffres).
- ✅ Une réservation apparaît dans Supabase en `pending` ; les erreurs s'affichent en français.
- 🛑 STOP.

### Phase 5 — Back-office (≈ 7 h)
- `lib/supabase/server.ts`, `proxy.ts`/`middleware.ts`, `lib/auth.ts` (`requireAdmin`), login, tableau de bord, gestion du menu, gestion des réservations, lien WhatsApp (`lib/whatsapp.ts`), `revalidatePath`.
- Me guider pour créer le compte admin (§7).
- ✅ Sur téléphone : ajouter un plat, le rendre indisponible, changer le plat du jour, confirmer une réservation et ouvrir WhatsApp, le tout en < 2 min. Déconnecté → `/admin` redirige vers login. Compte non admin → refusé.
- 🛑 STOP.

### Phase 6 — Immersion (≈ 6 h)
- Accueil complet (§6) : héros vidéo intelligent, parallaxe, défilement horizontal, apparitions, micro-interactions, son optionnel. Chargement dynamique des bibliothèques d'animation.
- Lancer un audit Lighthouse mobile (ou m'expliquer comment le lancer) et optimiser jusqu'au budget.
- ✅ Effet « waouh » + budget de performance atteint + `prefers-reduced-motion` et `saveData` respectés.
- 🛑 STOP.

### Phase 7 — Google Maps et SEO (≈ 3 h)
- Carte Embed, itinéraire, JSON-LD, metadata, Open Graph, sitemap, robots.
- Me guider dans Google Cloud Console (activation Maps Embed API, création et **restriction** de la clé, budget).
- ✅ Carte affichée ; test des résultats enrichis Google sans erreur ; aperçu correct quand je partage le lien sur WhatsApp (après mise en ligne).
- 🛑 STOP.

### Phase 8 — Sécurité et tests (≈ 3 h)
- `scripts/test-rls.ts` (exécuté avec la **clé publique uniquement**) qui vérifie :
  1. lire `reservations` → **0 ligne** ou erreur ;
  2. modifier un `menu_items` → **refusé** ;
  3. insérer une réservation avec `status: 'confirmed'` → **refusé** ;
  4. insérer une réservation valide `pending` sans `.select()` → **accepté** ;
  5. lire `profiles` → **0 ligne**.
- Passer la checklist §11 point par point ; `npm run lint`, `npm run test`, `npm run build` sans erreur.
- Test « Slow 3G » dans Chrome DevTools.
- ✅ Tous les tests passent ; checklist cochée.
- 🛑 STOP.

### Phase 9 — Mise en ligne (≈ 2 h)
- Me guider : import GitHub → Vercel, variables d'environnement (Production + Preview), région de fonctions proche de Supabase, URL du site dans Supabase Auth (Site URL + Redirect URLs, y compris previews), domaine (`.ci` ou `.com`), mise à jour des restrictions de la clé Google Maps, Resend (DKIM/SPF) si utilisé.
- Rappels : l'offre Vercel Hobby est réservée au non-commercial ; les projets Supabase gratuits inactifs sont mis en pause → pour un vrai client, offres payantes et sauvegardes.
- ✅ Parcours complet en production sur un vrai téléphone en 4G.
- 🛑 STOP — fin du MVP.

---

## 13. Version 2 (uniquement sur demande explicite)

1. Envoi de photos depuis l'admin (Supabase Storage, bucket `menu-photos` : lecture publique, écriture admin).
2. Limite de capacité par créneau (refus si dépassement de `capacity_per_slot`, via fonction SQL `security definer`).
3. Page QR code imprimable vers `/menu`.
4. Notification WhatsApp automatique au gérant (API officielle WhatsApp Business Cloud — jamais de solution non officielle).
5. Acompte Mobile Money (Wave, Orange Money, MTN, Moov) via un agrégateur (CinetPay, PayDunya…) en mode test d'abord.
6. Commande à emporter générant un récapitulatif WhatsApp.
7. PWA installable.
8. Statistiques de réservations.

---

## 14. Définition de « terminé » (MVP)

- [ ] Toutes les pages et fonctionnalités des sections 2 et 9 fonctionnent sur mobile (360 px) et ordinateur.
- [ ] Menu 100 % piloté par Supabase ; plat du jour et disponibilité gérés depuis l'admin.
- [ ] Réservation fonctionnelle, téléphone ivoirien validé, consentement, anti-abus.
- [ ] Admin protégé côté serveur, utilisable par un non-informaticien sur téléphone.
- [ ] Confirmation WhatsApp opérationnelle.
- [ ] Immersion complète, Lighthouse mobile : Performance ≥ 85, Accessibilité ≥ 90, SEO ≥ 95.
- [ ] Checklist sécurité §11 et tests §12 Phase 8 au vert.
- [ ] README expliquant : objectif, stack, installation locale, variables d'environnement, scripts SQL, création du compte admin, déploiement.
- [ ] Site en ligne sur son domaine, mention « projet de démonstration » visible.

---

## 15. Message de démarrage (à coller dans Antigravity)

> Lis entièrement le fichier `PROJET_2_MAQUIS_MODERNE_ANTIGRAVITY.md` à la racine du projet. C'est la spécification complète. Résume-moi en 10 lignes ce que tu as compris, liste les questions ou ambiguïtés éventuelles, puis présente le plan détaillé de la **Phase 0** uniquement. N'écris aucun code avant mon OK.
