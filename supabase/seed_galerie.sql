-- ============================================================================
-- DONNÉES DE DÉMONSTRATION — GALERIE & DISTINCTIONS (Le Maquis Moderne)
-- ============================================================================

insert into public.gallery_images (
  category, title, caption, image_path, alt, width, height, event_name, event_date, is_featured, sort_order
)
select
  v.category, v.title, v.caption, v.image_path, v.alt, v.width, v.height, v.event_name, v.event_date::date, v.is_featured, v.sort_order
from (values
  ('festivites', 'Soirée acoustique à Riviera 3', 'Ambiance tamisée et grillades au feu de bois.', '/images/backgrounds/hero-3.jpg', 'Table éclairée à la bougie devant les braises', 1600, 1066, 'Vendredi Acoustique', '2026-11-20', true, 1),
  ('festivites', 'Dîner de fin d''année', 'Grandes tablées conviviales autour du poisson braisé.', '/images/backgrounds/galerie-bg.jpg', 'Salle du restaurant animée en soirée', 1600, 1066, 'Soirée Saint-Sylvestre', '2025-12-31', false, 2),
  ('cuisine', 'Le canari fumant', 'Kedjenou de poulet mijoté à l''étouffée.', '/images/backgrounds/hero-1.jpg', 'Kedjenou de poulet fumant en canari artisanal', 1600, 1066, null, null, true, 3),
  ('cuisine', 'Sur la braise', 'Carpe braisée dorée et attiéké tiède.', '/images/backgrounds/hero-2.jpg', 'Poisson braisé doré au charbon avec attiéké', 1600, 1066, null, null, false, 4),
  ('interieur', 'La grande salle du soir', 'Lumières chaudes et boiseries sombres.', '/images/backgrounds/reserver-bg.jpg', 'Table dressée pour deux à la bougie', 1600, 1066, null, null, false, 5),
  ('exterieur', 'Façade au crépuscule', 'Votre repère à Cocody Riviera 3.', '/images/backgrounds/contact-bg.jpg', 'Entrée du restaurant au crépuscule', 1600, 1066, null, null, false, 6),
  ('equipe', 'Chef Koffi — Cuisine', 'Maître de la braise et des mijotés en canari.', '/images/backgrounds/hero-5.jpg', 'Préparation des plats en cuisine avant le service', 1600, 1066, null, null, true, 7)
) as v(category, title, caption, image_path, alt, width, height, event_name, event_date, is_featured, sort_order)
where not exists (
  select 1 from public.gallery_images g where g.title = v.title
);

-- 2 distinctions de démonstration (is_demo = true, affichées avec badge "Exemple")
insert into public.awards (title, issuer, year, description, is_demo)
select v.title, v.issuer, v.year, v.description, true
from (values
  ('Sélection Coup de Cœur Abidjan', 'Guide Gourmand CI (Exemple)', 2025, 'Salué pour la fraîcheur du poisson braisé et la carte des jus locaux.'),
  ('Accueil & Convivialité Riviera', 'Trophées Table & Terroir (Exemple)', 2024, 'Récompense de démonstration à remplacer par vos vraies distinctions.')
) as v(title, issuer, year, description)
where not exists (
  select 1 from public.awards a where a.title = v.title
);
