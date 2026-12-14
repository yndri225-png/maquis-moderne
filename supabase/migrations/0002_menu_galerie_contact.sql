-- ============================================================================
-- MIGRATION 0002 (Partie 1 : MENU & AVIS CLIENTS)
-- À exécuter dans le SQL Editor de Supabase après 0001_init.sql.
-- ============================================================================

-- 1. Enrichissement de la table menu_items
alter table public.menu_items
  add column if not exists available_days smallint[] not null default '{1,2,3,4,5,6,7}',
  add column if not exists spicy_level smallint not null default 0,
  add column if not exists prep_minutes smallint,
  add column if not exists image_alt text;

-- Contrainte : chaque jour dans available_days doit être compris entre 1 (lundi) et 7 (dimanche)
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'menu_items_available_days_valid'
  ) then
    alter table public.menu_items
      add constraint menu_items_available_days_valid
      check (
        available_days <@ array[1,2,3,4,5,6,7]::smallint[]
      );
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'menu_items_spicy_level_valid'
  ) then
    alter table public.menu_items
      add constraint menu_items_spicy_level_valid
      check (spicy_level between 0 and 3);
  end if;
end $$;

-- 2. Table des avis clients (reviews)
create table if not exists public.reviews (
  id           uuid primary key default gen_random_uuid(),
  author_name  text not null check (char_length(author_name) between 2 and 60),
  rating       smallint not null check (rating between 1 and 5),
  comment      text not null check (char_length(comment) between 10 and 600),
  menu_item_id uuid references public.menu_items(id) on delete set null,
  visit_date   date,
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_demo      boolean not null default false,
  consent      boolean not null default false,
  created_at   timestamptz not null default now()
);

alter table public.reviews enable row level security;

-- Lecture publique : uniquement les avis approuvés par l'admin
drop policy if exists "reviews_select_approved" on public.reviews;
create policy "reviews_select_approved"
  on public.reviews
  for select
  using (status = 'approved');

-- Insertion publique : forcée en 'pending', is_demo = false, consent = true (sans .select() après insert)
drop policy if exists "reviews_insert_public" on public.reviews;
create policy "reviews_insert_public"
  on public.reviews
  for insert
  with check (
    status = 'pending'
    and is_demo = false
    and consent = true
  );

-- Gestion complète réservée à l'administrateur
drop policy if exists "reviews_admin_all" on public.reviews;
create policy "reviews_admin_all"
  on public.reviews
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- Anti-spam : maximum 2 avis par nom et par jour (heure d'Abidjan)
create or replace function public.reviews_count_for_name_today(p_author_name text, p_day date)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::int
  from public.reviews
  where lower(trim(author_name)) = lower(trim(p_author_name))
    and (created_at at time zone 'Africa/Abidjan')::date = p_day;
$$;

revoke all on function public.reviews_count_for_name_today(text, date) from public;
grant execute on function public.reviews_count_for_name_today(text, date) to anon, authenticated;

-- 3. Vue SQL : note moyenne et nombre d'avis approuvés par plat
create or replace view public.menu_item_ratings as
select
  menu_item_id,
  round(avg(rating)::numeric, 1) as avg_rating,
  count(*)::int as reviews_count
from public.reviews
where status = 'approved'
  and menu_item_id is not null
group by menu_item_id;

-- 4. Bucket Supabase Storage pour les photos de plats ("menu", lecture publique, écriture admin)
insert into storage.buckets (id, name, public)
values ('menu', 'menu', true)
on conflict (id) do nothing;

drop policy if exists "menu_storage_public_read" on storage.objects;
create policy "menu_storage_public_read"
  on storage.objects
  for select
  using (bucket_id = 'menu');

drop policy if exists "menu_storage_admin_write" on storage.objects;
create policy "menu_storage_admin_write"
  on storage.objects
  for all
  using (bucket_id = 'menu' and public.is_admin())
  with check (bucket_id = 'menu' and public.is_admin());

-- ============================================================================
-- MIGRATION 0002 (Partie 2 : GALERIE & DISTINCTIONS)
-- ============================================================================

create table if not exists public.gallery_images (
  id          uuid primary key default gen_random_uuid(),
  category    text not null check (category in ('festivites', 'interieur', 'exterieur', 'cuisine', 'equipe', 'distinctions')),
  title       text not null,
  caption     text,
  image_path  text not null,
  alt         text not null,
  width       int not null default 1600,
  height      int not null default 1066,
  event_name  text,
  event_date  date,
  is_featured boolean not null default false,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

alter table public.gallery_images enable row level security;

drop policy if exists "gallery_select_public" on public.gallery_images;
create policy "gallery_select_public"
  on public.gallery_images
  for select
  using (true);

drop policy if exists "gallery_admin_all" on public.gallery_images;
create policy "gallery_admin_all"
  on public.gallery_images
  for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.awards (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  issuer      text not null,
  year        smallint not null check (year between 1990 and 2100),
  description text,
  image_path  text,
  proof_url   text,
  is_demo     boolean not null default false,
  created_at  timestamptz not null default now()
);

alter table public.awards enable row level security;

drop policy if exists "awards_select_public" on public.awards;
create policy "awards_select_public"
  on public.awards
  for select
  using (true);

drop policy if exists "awards_admin_all" on public.awards;
create policy "awards_admin_all"
  on public.awards
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- Bucket Supabase Storage "gallery" (lecture publique, écriture admin)
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do nothing;

drop policy if exists "gallery_storage_public_read" on storage.objects;
create policy "gallery_storage_public_read"
  on storage.objects
  for select
  using (bucket_id = 'gallery');

drop policy if exists "gallery_storage_admin_write" on storage.objects;
create policy "gallery_storage_admin_write"
  on storage.objects
  for all
  using (bucket_id = 'gallery' and public.is_admin())
  with check (bucket_id = 'gallery' and public.is_admin());

-- ============================================================================
-- MIGRATION 0002 (Partie 3 : CONTACT, RÉSEAUX SOCIAUX & MESSAGES)
-- ============================================================================

-- 1. Enrichissement de la table settings (liens réseaux sociaux + coordonnées carte)
alter table public.settings
  add column if not exists facebook_url text,
  add column if not exists instagram_url text,
  add column if not exists x_url text,
  add column if not exists telegram_url text,
  add column if not exists email text default 'bonjour@lemaquismoderne.ci',
  add column if not exists phone text default '+2250700000000',
  add column if not exists map_lat double precision not null default 5.3484,
  add column if not exists map_lng double precision not null default -3.9631,
  add column if not exists map_label text default 'Le Maquis Moderne — Cocody Riviera 3';

-- 2. Table des messages de contact (contact_messages)
create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  sender_name text not null check (char_length(sender_name) between 2 and 80),
  phone       text not null check (phone ~ '^\+225[0-9]{10}$'),
  message     text not null check (char_length(message) between 5 and 1000),
  consent     boolean not null default false,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

-- Insertion publique forcée : consent = true, is_read = false (sans .select() après insert)
drop policy if exists "contact_messages_insert_public" on public.contact_messages;
create policy "contact_messages_insert_public"
  on public.contact_messages
  for insert
  with check (
    consent = true
    and is_read = false
  );

-- Lecture, modification et suppression réservées à l'admin
drop policy if exists "contact_messages_admin_all" on public.contact_messages;
create policy "contact_messages_admin_all"
  on public.contact_messages
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- PERMISSIONS POSTGRESQL (GRANTS) POUR LES RÔLES SUPABASE (anon, authenticated)
-- Le RLS continue d'appliquer strictement chaque règle de sécurité par ligne.
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.menu_items, public.settings, public.reviews, public.gallery_images, public.awards, public.menu_item_ratings to anon, authenticated;
grant insert on public.reservations, public.reviews, public.contact_messages to anon, authenticated;
grant all on public.categories, public.menu_items, public.reservations, public.profiles, public.settings, public.reviews, public.gallery_images, public.awards, public.contact_messages to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
