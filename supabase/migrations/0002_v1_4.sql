-- Version 1.4 : garantie locative, équipements, validations, messages et signalements
alter table public.properties
  add column if not exists guarantee_months int check (guarantee_months between 0 and 24),
  add column if not exists charges text,
  add column if not exists min_lease_months int check (min_lease_months between 0 and 60),
  add column if not exists floor int check (floor between 0 and 100),
  add column if not exists furnished boolean,
  add column if not exists amenities text[] not null default '{}';
-- "not valid" : les règles s'appliquent aux nouvelles annonces, pas aux anciennes
alter table public.properties
  add constraint price_range check (price_usd between 5 and 20000000) not valid,
  add constraint images_count check (cardinality(images) between 3 and 10) not valid,
  add constraint parcelle_sans_pieces check (type <> 'Parcelle' or (bedrooms is null and bathrooms is null)) not valid,
  add constraint local_sans_chambres check (type <> 'Local commercial' or bedrooms is null) not valid;

create table public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  sender_id uuid references auth.users(id) on delete set null default auth.uid(),
  name text not null check (char_length(name) between 2 and 80),
  phone text not null check (char_length(phone) between 6 and 20),
  message text not null check (char_length(message) between 5 and 1000),
  callback boolean not null default false,
  status text not null default 'new' check (status in ('new','read','done')),
  created_at timestamptz not null default now()
);
alter table public.contact_requests enable row level security;
create policy "envoi: annonce publiee" on public.contact_requests for insert to anon, authenticated
  with check (status = 'new' and exists (select 1 from public.properties p where p.id = property_id and p.status = 'published'));
create policy "lecture: proprietaire de l'annonce" on public.contact_requests for select to authenticated
  using (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));
create policy "statut: proprietaire de l'annonce" on public.contact_requests for update to authenticated
  using (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));

create function public.limit_contact_requests() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.contact_requests where phone = new.phone and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Trop de messages envoyés, réessayez plus tard';
  end if;
  return new;
end $$;
create trigger contact_requests_rate before insert on public.contact_requests for each row execute function public.limit_contact_requests();

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  reporter_id uuid references auth.users(id) on delete set null default auth.uid(),
  reason text not null check (reason in ('deja_louee','faux_prix','fausses_photos','arnaque','autre')),
  detail text check (char_length(detail) <= 500),
  status text not null default 'open' check (status in ('open','closed')),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
create policy "signalement: tout le monde" on public.reports for insert to anon, authenticated with check (status = 'open');
