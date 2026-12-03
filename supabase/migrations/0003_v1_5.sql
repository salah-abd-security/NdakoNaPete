-- Version 1.5 : expiration à 30 jours, modification d'annonce, nouvelle validation si prix, lieu ou photos changent.
-- À exécuter dans Supabase (SQL Editor) après 0001 et 0002.
alter table public.properties
  add column if not exists expires_at timestamptz not null default (now() + interval '30 days');

drop policy if exists "cloture: proprietaire" on public.properties;
drop policy if exists "modification: proprietaire" on public.properties;
create policy "modification: proprietaire" on public.properties for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create or replace function public.guard_property_update() returns trigger language plpgsql as $$
begin
  if auth.uid() is null then return new; end if; -- tableau de bord Supabase (modération)
  new.owner_id := old.owner_id;
  if new.status = 'published' and old.status <> 'published' then
    raise exception 'Seule la modération peut publier une annonce.';
  end if;
  if old.status = 'published' and new.status = 'published' and (
       new.price_usd is distinct from old.price_usd or new.commune is distinct from old.commune
    or new.quartier is distinct from old.quartier or new.repere is distinct from old.repere
    or new.images is distinct from old.images) then
    new.status := 'pending'; -- prix, lieu ou photos modifiés : nouvelle validation
  end if;
  return new;
end $$;
drop trigger if exists guard_property_update on public.properties;
create trigger guard_property_update before update on public.properties
  for each row execute function public.guard_property_update();
