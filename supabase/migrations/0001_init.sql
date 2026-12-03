create table public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 120),
  description text,
  transaction text not null check (transaction in ('location','vente')),
  type text not null check (type in ('Maison','Appartement','Studio','Parcelle','Local commercial')),
  commune text not null,
  quartier text, repere text,
  price_usd numeric not null check (price_usd > 0),
  bedrooms int, bathrooms int, area_m2 int,
  phone text, whatsapp text,
  images text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','published','closed')),
  created_at timestamptz not null default now()
);
create index on public.properties (status, created_at desc);
alter table public.properties enable row level security;
create policy "lecture: annonces publiees ou siennes" on public.properties for select using (status = 'published' or owner_id = auth.uid());
create policy "creation: proprietaire, en attente" on public.properties for insert to authenticated with check (owner_id = auth.uid() and status = 'pending');
create policy "cloture: proprietaire" on public.properties for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid() and status in ('pending','closed'));
create policy "suppression: proprietaire" on public.properties for delete to authenticated using (owner_id = auth.uid());

create table public.favorites (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  primary key (user_id, property_id)
);
alter table public.favorites enable row level security;
create policy "favoris: proprietaire" on public.favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('property-images', 'property-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy "images: lecture publique" on storage.objects for select using (bucket_id = 'property-images');
create policy "images: envoi dans son dossier" on storage.objects for insert to authenticated with check (bucket_id = 'property-images' and (storage.foldername(name))[1] = auth.uid()::text);
