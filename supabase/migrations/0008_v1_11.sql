-- Version 1.11 : tableau de bord (vues, messages, favoris) et badge « annonceur vérifié ».
-- À exécuter dans Supabase (SQL Editor) après 0001 à 0007.

-- 1. Comptage des vues : un compteur par annonce et par jour, sans enregistrer qui a consulté.
create table if not exists public.property_views (
  property_id uuid not null references public.properties(id) on delete cascade,
  day date not null default current_date,
  views int not null default 0,
  primary key (property_id, day)
);
alter table public.property_views enable row level security;
drop policy if exists "vues: proprietaire" on public.property_views;
create policy "vues: proprietaire" on public.property_views for select to authenticated
  using (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));

create or replace function public.track_view(pid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.properties where id = pid and status = 'published') then
    insert into public.property_views (property_id, day, views) values (pid, current_date, 1)
    on conflict (property_id, day) do update set views = public.property_views.views + 1;
  end if;
end $$;
revoke all on function public.track_view(uuid) from public;
grant execute on function public.track_view(uuid) to anon, authenticated;

-- Nombre de favoris par annonce de l'utilisateur connecté.
create or replace function public.favorite_counts() returns table (property_id uuid, n bigint) language sql security definer stable set search_path = public as $$
  select f.property_id, count(*) from public.favorites f join public.properties p on p.id = f.property_id
  where p.owner_id = auth.uid() group by f.property_id
$$;
revoke all on function public.favorite_counts() from public;
grant execute on function public.favorite_counts() to authenticated;

-- 2. Badge vérifié : seule la modération peut l'accorder.
alter table public.profiles add column if not exists verified boolean not null default false;
alter table public.profiles add column if not exists verified_at timestamptz;

create or replace function public.guard_profile_verified() returns trigger language plpgsql as $$
begin
  if auth.uid() is null or public.is_moderator() then return new; end if;
  if tg_op = 'INSERT' then
    new.verified := false; new.verified_at := null;
  else
    new.verified := old.verified; new.verified_at := old.verified_at;
  end if;
  return new;
end $$;
drop trigger if exists guard_profile_verified on public.profiles;
create trigger guard_profile_verified before insert or update on public.profiles
  for each row execute function public.guard_profile_verified();

drop policy if exists "profil: lecture par la moderation" on public.profiles;
create policy "profil: lecture par la moderation" on public.profiles for select to authenticated using (public.is_moderator());

create table if not exists public.verification_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  note text not null check (char_length(note) between 20 and 500),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reject_reason text check (char_length(reject_reason) <= 300),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create unique index if not exists verification_one_pending on public.verification_requests (user_id) where status = 'pending';
alter table public.verification_requests enable row level security;
drop policy if exists "verification: lecture" on public.verification_requests;
create policy "verification: lecture" on public.verification_requests for select to authenticated using (user_id = auth.uid() or public.is_moderator());
drop policy if exists "verification: demande" on public.verification_requests;
create policy "verification: demande" on public.verification_requests for insert to authenticated with check (user_id = auth.uid() and status = 'pending');

create or replace function public.decide_verification(req uuid, approve boolean, reason text default null) returns void language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not public.is_moderator() then raise exception 'Réservé à la modération'; end if;
  select user_id into uid from public.verification_requests where id = req and status = 'pending';
  if uid is null then raise exception 'Demande introuvable ou déjà traitée'; end if;
  update public.verification_requests
    set status = case when approve then 'approved' else 'rejected' end,
        reject_reason = case when approve then null else reason end, decided_at = now()
    where id = req;
  if approve then
    insert into public.profiles (user_id, verified, verified_at) values (uid, true, now())
    on conflict (user_id) do update set verified = true, verified_at = now();
  end if;
end $$;
revoke all on function public.decide_verification(uuid, boolean, text) from public;
grant execute on function public.decide_verification(uuid, boolean, text) to authenticated;

-- 3. Données publiques d'un annonceur, avec le badge.
drop function if exists public.get_annonceur(uuid);
create function public.get_annonceur(uid uuid)
returns table (user_id uuid, full_name text, avatar_url text, bio text, account_type text, created_at timestamptz, verified boolean)
language sql security definer stable set search_path = public as $$
  select p.user_id, p.full_name, p.avatar_url, p.bio, p.account_type, p.created_at, p.verified
  from public.profiles p
  where p.user_id = uid
    and exists (select 1 from public.properties x where x.owner_id = uid and x.status = 'published')
$$;
revoke all on function public.get_annonceur(uuid) from public;
grant execute on function public.get_annonceur(uuid) to anon, authenticated;
