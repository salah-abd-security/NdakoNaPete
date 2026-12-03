-- Version 1.8 : profil de l'utilisateur (nom, téléphone, WhatsApp, type de compte).
-- À exécuter dans Supabase (SQL Editor) après 0001 à 0004.
create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  full_name text check (char_length(full_name) <= 100),
  phone text check (char_length(phone) <= 20),
  whatsapp text check (char_length(whatsapp) <= 20),
  account_type text not null default 'particulier' check (account_type in ('particulier','agence')),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profil: lecture par son titulaire" on public.profiles;
create policy "profil: lecture par son titulaire" on public.profiles for select to authenticated using (user_id = auth.uid());
drop policy if exists "profil: creation par son titulaire" on public.profiles;
create policy "profil: creation par son titulaire" on public.profiles for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "profil: modification par son titulaire" on public.profiles;
create policy "profil: modification par son titulaire" on public.profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
