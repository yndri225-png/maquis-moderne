-- ============================================================================
-- DONNÉES DE DÉMONSTRATION — MENU & AVIS (Le Maquis Moderne)
-- À exécuter dans le SQL Editor de Supabase pour peupler le menu de test.
-- ============================================================================

-- 1. Ligne de réglages par défaut
insert into public.settings (id, capacity_per_slot, whatsapp_number)
values (1, 40, '+2250700000000')
on conflict (id) do nothing;

-- 2. Catégories du menu
insert into public.categories (name, slug, position) values
  ('Grillades & braisés', 'grillades', 1),
  ('Spécialités ivoiriennes', 'specialites', 2),
  ('Accompagnements', 'accompagnements', 3),
  ('Boissons locales', 'boissons', 4),
  ('Desserts', 'desserts', 5)
on conflict (slug) do nothing;

-- 3. Plats de démonstration avec jours de disponibilité (2=Mar .. 7=Dim), piment et alt
insert into public.menu_items (
  category_id, name, description, price_fcfa, image_url, image_alt,
  is_available, is_dish_of_day, tags, available_days, spicy_level, prep_minutes, position
)
select
  c.id, v.name, v.description, v.price_fcfa, v.image_url, v.image_alt,
  v.is_available, v.is_dish_of_day, v.tags, v.available_days, v.spicy_level, v.prep_minutes, v.position
from (values
  -- Grillades & braisés
  ('grillades', 'Poisson braisé (Carpe)', 'Carpe fraîche saisie au charbon de bois, oignons caramélisés et épices douces.', 7500, '/images/backgrounds/hero-2.jpg', 'Carpe braisée dorée au charbon servie avec attiéké', true, false, array['spécialité maison'], array[4,5,6]::smallint[], 2, 25, 1),
  ('grillades', 'Poulet braisé entier', 'Poulet fermier mariné au gingembre et piment doux, grillé à la braise.', 9000, '/images/backgrounds/hero-3.jpg', 'Poulet braisé entier parfumé aux épices ivoiriennes', true, false, array['spécialité maison', 'best-seller'], array[2,3,4,5,6,7]::smallint[], 1, 30, 2),
  ('grillades', 'Brochettes de bœuf (5)', 'Tendres cubes de bœuf marinés au kankankan, grillés minute.', 4000, '/images/backgrounds/hero-2.jpg', 'Cinq brochettes de bœuf grillées aux épices', true, false, array['nouveau'], array[2,3,4,5,6,7]::smallint[], 2, 15, 3),
  ('grillades', 'Choukouya de mouton', 'Épaule de mouton rôtie lentement aux oignons, ail et piment frais.', 6500, '/images/backgrounds/hero-3.jpg', 'Choukouya de mouton rôti aux oignons', true, false, array['best-seller'], array[4,5,6,7]::smallint[], 2, 25, 4),

  -- Spécialités ivoiriennes
  ('specialites', 'Kedjenou de poulet', 'Poulet mijoté à l’étouffée en canari avec aubergines, tomates et basilic.', 7000, '/images/backgrounds/hero-1.jpg', 'Kedjenou de poulet fumant en canari artisanal', true, true, array['spécialité maison'], array[3,6,7]::smallint[], 1, 35, 1),
  ('specialites', 'Garba revisité', 'Thon frit croustillant, attiéké chaud, piment vert et oignons croquants.', 3500, '/images/backgrounds/hero-2.jpg', 'Garba revisité au thon frit et attiéké', true, false, array['best-seller'], array[2,3,4,5,6,7]::smallint[], 2, 15, 2),
  ('specialites', 'Foutou banane sauce graine', 'Foutou pilé fondant servi avec sa sauce graine onctueuse.', 6000, '/images/backgrounds/hero-1.jpg', 'Foutou banane accompagné de sauce graine', true, false, array['spécialité maison'], array[7]::smallint[], 1, 30, 3),
  ('specialites', 'Placali sauce kopè', 'Placali traditionnel accompagné de sauce kopè parfumée au poisson fumé.', 5500, '/images/backgrounds/hero-1.jpg', 'Placali traditionnel avec sauce kopè', true, false, array[]::text[], array[3]::smallint[], 2, 25, 4),
  ('specialites', 'Sauce arachide au poulet', 'Mijoté crémeux aux arachides grillées, servi avec riz parfumé.', 6000, '/images/backgrounds/hero-1.jpg', 'Poulet en sauce arachide onctueuse', true, false, array[]::text[], array[2,5]::smallint[], 1, 25, 5),

  -- Accompagnements
  ('accompagnements', 'Attiéké', 'Semoule de manioc légère et parfumée, préparée chaque matin.', 1000, '/images/backgrounds/menu-bg.jpg', 'Portion d''attiéké chaud', true, false, array['végétarien'], array[2,3,4,5,6,7]::smallint[], 0, 5, 1),
  ('accompagnements', 'Alloco', 'Bananes plantains mûres frites et dorées, servies avec piment doux.', 1500, '/images/backgrounds/menu-bg.jpg', 'Bananes plantains alloco dorées', true, false, array['végétarien', 'best-seller'], array[2,3,4,5,6,7]::smallint[], 1, 10, 2),
  ('accompagnements', 'Riz blanc parfumé', 'Riz long grain cuit à la vapeur, léger et moelleux.', 1000, '/images/backgrounds/menu-bg.jpg', 'Bol de riz blanc parfumé', true, false, array['végétarien'], array[2,3,4,5,6,7]::smallint[], 0, 5, 3),
  ('accompagnements', 'Igname frite', 'Bâtonnets d’igname croustillants à l’extérieur et fondants à cœur.', 1500, '/images/backgrounds/menu-bg.jpg', 'Frites d''igname dorées', false, false, array['végétarien'], array[2,3,4,5,6,7]::smallint[], 0, 12, 4),

  -- Boissons locales
  ('boissons', 'Bissap maison', 'Infusion glacée de fleurs d’hibiscus, menthe fraîche et vanille.', 1000, '/images/backgrounds/hero-4.jpg', 'Verre de jus de bissap glacé', true, false, array['végétarien', 'best-seller'], array[2,3,4,5,6,7]::smallint[], 0, 5, 1),
  ('boissons', 'Gnamankoudji (gingembre)', 'Jus de gingembre frais pressé, relevé d’une pointe de citron vert.', 1000, '/images/backgrounds/hero-4.jpg', 'Jus de gingembre frais citronné', true, false, array['végétarien'], array[2,3,4,5,6,7]::smallint[], 1, 5, 2),
  ('boissons', 'Jus de baobab (bouye)', 'Nectar velouté de fruit de baobab, doux et rafraîchissant.', 1500, '/images/backgrounds/hero-4.jpg', 'Jus de baobab onctueux', true, false, array['végétarien', 'nouveau'], array[2,3,4,5,6,7]::smallint[], 0, 5, 3),

  -- Desserts
  ('desserts', 'Dêguê (mil et lait caillé)', 'Perles de mil fondantes, lait caillé onctueux et sucre vanillé.', 1500, '/images/backgrounds/menu-bg.jpg', 'Coupe de dêguê frais au mil', true, false, array['végétarien'], array[2,3,4,5,6,7]::smallint[], 0, 5, 1),
  ('desserts', 'Salade de fruits tropicaux', 'Mangue, ananas pain de sucre et papaye fraîchement découpés.', 2000, '/images/backgrounds/menu-bg.jpg', 'Salade de fruits tropicaux frais', true, false, array['végétarien'], array[2,3,4,5,6,7]::smallint[], 0, 5, 2),
  ('desserts', 'Banane flambée', 'Banane plantain caramélisée au miel et éclats de cacahuètes.', 2500, '/images/backgrounds/menu-bg.jpg', 'Banane caramélisée dessert', true, false, array['végétarien', 'nouveau'], array[5,6,7]::smallint[], 0, 10, 3)
) as v(cat_slug, name, description, price_fcfa, image_url, image_alt, is_available, is_dish_of_day, tags, available_days, spicy_level, prep_minutes, position)
join public.categories c on c.slug = v.cat_slug
where not exists (
  select 1 from public.menu_items m where m.name = v.name
);

-- 4. 6 avis de démonstration (marqués is_demo = true, à supprimer avant le lancement)
insert into public.reviews (author_name, rating, comment, status, is_demo, consent)
select v.author_name, v.rating, v.comment, 'approved', true, true
from (values
  ('Aïcha Koné', 5, 'Le poisson braisé du vendredi soir est incroyable. L''attiéké arrive bien chaud et le service est très attentionné.'),
  ('Jean-Marc Bamba', 5, 'Enfin un maquis à Riviera 3 où l''on peut dîner dans une ambiance tamisée et soignée. Le kedjenou en canari vaut le détour.'),
  ('Mariam Touré', 4, 'Très belle découverte pour un anniversaire entre amis. Le bissap maison est frais et pas trop sucré.'),
  ('Wilfried Kouadio', 5, 'Le garba revisité et les brochettes de bœuf sont excellents. J''ai réservé sur WhatsApp en 2 minutes.'),
  ('Sandrine N''Guessan', 5, 'On retrouve le vrai goût du foutou du dimanche sans chichi, dans un cadre moderne et propre.'),
  ('Olivier Diallo', 4, 'Super accueil à Cocody. Le choukouya de mouton est tendre et bien relevé comme il faut.')
) as v(author_name, rating, comment)
where not exists (
  select 1 from public.reviews r where r.author_name = v.author_name and r.is_demo = true
);
