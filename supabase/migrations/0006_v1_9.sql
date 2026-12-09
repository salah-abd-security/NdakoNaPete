-- Version 1.9 : profil façon réseau social (photo, présentation, date d'inscription) et page publique d'annonceur.
-- À exécuter dans Supabase (SQL Editor) après 0001 à 0005.
alter table public.profiles add column if not exists avatar_url text check (char_length(avatar_url) <= 500);
alter table public.profiles add column if not exists bio text check (char_length(bio) <= 300);
alter table public.profiles add column if not exists created_at timestamptz not null default now();

-- Données publiques d'un annonceur : seulement nom, photo, présentation, type de compte et date d'inscription,
-- et seulement s'il a au moins une annonce publiée. Le téléphone et le WhatsApp du profil restent privés.
create or replace function public.get_annonceur(uid uuid)
returns table (user_id uuid, full_name text, avatar_url text, bio text, account_type text, created_at timestamptz)
language sql security definer stable set search_path = public as $$
  select p.user_id, p.full_name, p.avatar_url, p.bio, p.account_type, p.created_at
  from public.profiles p
  where p.user_id = uid
    and exists (select 1 from public.properties x where x.owner_id = uid and x.status = 'published')
$$;
revoke all on function public.get_annonceur(uuid) from public;
grant execute on function public.get_annonceur(uuid) to anon, authenticated;
