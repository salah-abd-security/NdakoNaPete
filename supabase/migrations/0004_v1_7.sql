-- Version 1.7 : modération (rôle, statut « refusée », signalements) et suppression de compte.
-- À exécuter dans Supabase (SQL Editor) après 0001, 0002 et 0003.

-- 1. Modérateurs : table invisible pour le site, gérée depuis le tableau de bord Supabase.
create table if not exists public.moderators (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.moderators enable row level security;
create or replace function public.is_moderator() returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.moderators where user_id = auth.uid())
$$;
revoke all on function public.is_moderator() from public;
grant execute on function public.is_moderator() to anon, authenticated;

-- 2. Statut « refusée » avec motif.
alter table public.properties add column if not exists reject_reason text check (char_length(reject_reason) <= 300);
alter table public.properties drop constraint if exists properties_status_check;
alter table public.properties add constraint properties_status_check check (status in ('pending','published','closed','rejected'));

-- 3. Droits de la modération.
drop policy if exists "lecture: moderation" on public.properties;
create policy "lecture: moderation" on public.properties for select to authenticated using (public.is_moderator());
drop policy if exists "moderation: mise a jour" on public.properties;
create policy "moderation: mise a jour" on public.properties for update to authenticated using (public.is_moderator()) with check (public.is_moderator());
drop policy if exists "signalements: lecture moderation" on public.reports;
create policy "signalements: lecture moderation" on public.reports for select to authenticated using (public.is_moderator());
drop policy if exists "signalements: classement moderation" on public.reports;
create policy "signalements: classement moderation" on public.reports for update to authenticated using (public.is_moderator()) with check (public.is_moderator());

-- 4. Protection du statut : seule la modération publie ou refuse.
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
    or new.images is distinct from old.images) then
    new.status := 'pending';
  end if;
  if old.status = 'rejected' and new.status = 'rejected' then
    new.status := 'pending'; -- annonce corrigée : nouvelle validation
  end if;
  return new;
end $$;

-- 5. Suppression de compte : photos supprimées depuis le site, puis cette fonction efface le compte et ses données.
drop policy if exists "images: suppression dans son dossier" on storage.objects;
create policy "images: suppression dans son dossier" on storage.objects for delete to authenticated
  using (bucket_id = 'property-images' and (storage.foldername(name))[1] = auth.uid()::text);

create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'Vous devez être connecté'; end if;
  delete from public.contact_requests where sender_id = auth.uid();
  delete from auth.users where id = auth.uid(); -- supprime aussi annonces, favoris et rôle de modérateur (cascade)
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Pour vous nommer modérateur (remplacez l'adresse e-mail puis exécutez cette ligne seule) :
-- insert into public.moderators (user_id) select id from auth.users where email = 'votre@adresse.com';
