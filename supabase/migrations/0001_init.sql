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
  party_size int not null check (party_size between 1 and 100),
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
