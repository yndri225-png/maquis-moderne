-- ============================================================================
-- Migration 0004 : Capacité maximale par créneau (RPC sécurisée) + colonnes EN
-- ============================================================================

-- 1. Colonnes de traduction anglaise optionnelles sur menu_items
alter table public.menu_items
  add column if not exists name_en text,
  add column if not exists description_en text;

-- 2. Par défaut, capacité maximale alignée sur 100 couverts par créneau
update public.settings
set capacity_per_slot = 100
where id = 1 and (capacity_per_slot is null or capacity_per_slot = 40);

-- 3. RPC sécurisée (SECURITY DEFINER) : renvoie le nombre de couverts déjà réservés
--    sur chaque créneau d'une journée donnée (Abidjan), SANS exposer les lignes clients.
create or replace function public.get_slot_occupancy_for_date(p_date date)
returns table(slot_time text, booked_covers integer)
language sql
security definer
set search_path = public
as $$
  select
    to_char(r.reserved_at at time zone 'Africa/Abidjan', 'HH24:MI') as slot_time,
    coalesce(sum(r.party_size), 0)::integer as booked_covers
  from public.reservations r
  where r.status in ('pending', 'confirmed')
    and (r.reserved_at at time zone 'Africa/Abidjan')::date = p_date
  group by 1;
$$;

grant execute on function public.get_slot_occupancy_for_date(date) to anon, authenticated;

-- 4. RPC sécurisée pour vérifier un créneau précis côté serveur avant insertion
create or replace function public.reservations_covers_for_slot(p_reserved_at timestamptz)
returns integer
language sql
security definer
set search_path = public
as $$
  select coalesce(sum(r.party_size), 0)::integer
  from public.reservations r
  where r.status in ('pending', 'confirmed')
    and r.reserved_at = p_reserved_at;
$$;

grant execute on function public.reservations_covers_for_slot(timestamptz) to anon, authenticated;
