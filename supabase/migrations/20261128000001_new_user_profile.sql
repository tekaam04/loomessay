-- Written with Claude Code
-- On first sign-in, create the profiles and setup_state rows (BUILD_GUIDE section 8).
-- Names come from Google: user_metadata.given_name / family_name, or full_name
-- (or name) split on the last space. Email users start with empty names and type
-- them on /welcome/about/1.

create or replace function public.names_from_metadata(meta jsonb, out first_name text, out last_name text)
language plpgsql
immutable
set search_path = ''
as $$
declare
  full_name text := btrim(coalesce(meta ->> 'full_name', meta ->> 'name', ''));
begin
  first_name := btrim(coalesce(meta ->> 'given_name', ''));
  last_name := btrim(coalesce(meta ->> 'family_name', ''));
  if full_name <> '' and (first_name = '' or last_name = '') then
    if full_name ~ '\s' then
      if first_name = '' then first_name := btrim(regexp_replace(full_name, '\s+\S+$', '')); end if;
      if last_name = '' then last_name := substring(full_name from '(\S+)$'); end if;
    elsif first_name = '' then
      first_name := full_name;
    end if;
  end if;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  n record;
begin
  select * into n from public.names_from_metadata(coalesce(new.raw_user_meta_data, '{}'::jsonb));
  insert into public.profiles (id, first_name, last_name, email)
  values (new.id, n.first_name, n.last_name, new.email)
  on conflict (id) do nothing;
  insert into public.setup_state (user_id) values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill anyone who signed in before this trigger existed.
insert into public.profiles (id, first_name, last_name, email)
select u.id, n.first_name, n.last_name, u.email
from auth.users u
cross join lateral public.names_from_metadata(coalesce(u.raw_user_meta_data, '{}'::jsonb)) n
on conflict (id) do nothing;
insert into public.setup_state (user_id)
select id from public.profiles
on conflict (user_id) do nothing;
