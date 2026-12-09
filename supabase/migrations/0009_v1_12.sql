-- Version 1.12 : carte. Position approximative des biens (zone d'environ 200 m), jamais le point exact.
-- À exécuter dans Supabase (SQL Editor) après 0001 à 0008.
alter table public.properties
  add column if not exists lat double precision check (lat between -90 and 90),
  add column if not exists lng double precision check (lng between -180 and 180);
alter table public.properties drop constraint if exists properties_position_complete;
alter table public.properties add constraint properties_position_complete check ((lat is null) = (lng is null));

-- La base arrondit toute position à une grille d'environ 220 m, même si le site envoyait le point exact.
create or replace function public.approximate_location() returns trigger language plpgsql as $$
begin
  if new.lat is not null and new.lng is not null then
    new.lat := round((new.lat / 0.002)::numeric) * 0.002;
    new.lng := round((new.lng / 0.002)::numeric) * 0.002;
  end if;
  return new;
end $$;
drop trigger if exists approximate_location on public.properties;
create trigger approximate_location before insert or update of lat, lng on public.properties
  for each row execute function public.approximate_location();

-- Déplacer le point d'une annonce publiée la renvoie en validation, comme le prix, le lieu et les photos.
create or replace function public.guard_property_update() returns trigger language plpgsql as $$
begin
  if auth.uid() is null or public.is_moderator() then return new; end if;
  new.owner_id := old.owner_id;
  if new.status is distinct from old.status and new.status in ('published','rejected') then
    raise exception 'Seule la modération peut publier ou refuser une annonce.';
  end if;
  if old.status = 'published' and new.status = 'published' and (
       new.price_usd is distinct from old.price_usd or new.commune is distinct from old.commune
    or new.quartier is distinct from old.quartier or new.repere is distinct from old.repere
    or new.images is distinct from old.images
    or new.lat is distinct from old.lat or new.lng is distinct from old.lng) then
    new.status := 'pending';
  end if;
  if old.status = 'rejected' and new.status = 'rejected' then
    new.status := 'pending';
  end if;
  return new;
end $$;
