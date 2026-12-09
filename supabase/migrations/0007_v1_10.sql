-- Version 1.10 : avis sur les annonceurs, réservés aux personnes qui leur ont écrit depuis le site.
-- À exécuter dans Supabase (SQL Editor) après 0001 à 0006.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  advertiser_id uuid not null references auth.users(id) on delete cascade,
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_name text check (char_length(author_name) <= 100),
  rating int not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (advertiser_id, author_id)
);
create index if not exists reviews_advertiser_idx on public.reviews (advertiser_id, created_at desc);
alter table public.reviews enable row level security;

-- Peut noter : un utilisateur connecté, différent de l'annonceur, qui lui a envoyé un message par le formulaire.
create or replace function public.can_review(adv uuid) returns boolean language sql security definer stable set search_path = public as $$
  select auth.uid() is not null and auth.uid() <> adv and exists (
    select 1 from public.contact_requests c join public.properties p on p.id = c.property_id
    where c.sender_id = auth.uid() and p.owner_id = adv)
$$;
revoke all on function public.can_review(uuid) from public;
grant execute on function public.can_review(uuid) to authenticated;

create or replace function public.advertiser_rating(uid uuid) returns table (avg_rating numeric, n bigint) language sql stable as $$
  select round(avg(rating)::numeric, 1), count(*) from public.reviews where advertiser_id = uid
$$;
grant execute on function public.advertiser_rating(uuid) to anon, authenticated;

drop policy if exists "avis: lecture publique" on public.reviews;
create policy "avis: lecture publique" on public.reviews for select to anon, authenticated using (true);
drop policy if exists "avis: creation" on public.reviews;
create policy "avis: creation" on public.reviews for insert to authenticated with check (author_id = auth.uid() and public.can_review(advertiser_id));
drop policy if exists "avis: modification par l'auteur" on public.reviews;
create policy "avis: modification par l'auteur" on public.reviews for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid() and public.can_review(advertiser_id));
drop policy if exists "avis: suppression" on public.reviews;
create policy "avis: suppression" on public.reviews for delete to authenticated using (author_id = auth.uid() or public.is_moderator());
