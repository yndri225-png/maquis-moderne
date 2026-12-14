-- ============================================================================
-- MIGRATION 0003 : COMMANDES EN LIGNE (public.orders)
-- Permet aux clients de commander un plat directement sur le site.
-- ============================================================================

create table if not exists public.orders (
  id               uuid primary key default gen_random_uuid(),
  menu_item_id     text not null,
  item_name        text not null,
  unit_price_fcfa  int not null check (unit_price_fcfa >= 0),
  quantity         int not null check (quantity between 1 and 20),
  total_fcfa       int not null check (total_fcfa >= 0),
  delivery_mode    text not null check (delivery_mode in ('sur_place', 'a_emporter', 'livraison')),
  delivery_address text check (delivery_address is null or char_length(delivery_address) <= 250),
  customer_name    text not null check (char_length(customer_name) between 2 and 80),
  phone            text not null check (phone ~ '^\+225[0-9]{10}$'),
  email            text,
  note             text check (note is null or char_length(note) <= 500),
  consent          boolean not null default false,
  status           text not null default 'pending'
                   check (status in ('pending', 'preparing', 'ready', 'delivered', 'cancelled')),
  created_at       timestamptz not null default now()
);

alter table public.orders enable row level security;

-- Insertion publique forcée : statut 'pending' et consentement obligatoire (sans .select() après insert)
drop policy if exists "orders_insert_public" on public.orders;
create policy "orders_insert_public"
  on public.orders
  for insert
  with check (
    status = 'pending'
    and consent = true
  );

-- Lecture, modification de statut et suppression réservées à l'administrateur
drop policy if exists "orders_admin_all" on public.orders;
create policy "orders_admin_all"
  on public.orders
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- Permissions PostgreSQL
grant select, insert on public.orders to anon, authenticated;
grant all on public.orders to authenticated;
