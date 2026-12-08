create function playground_private.skill_keys(items text[])
returns text[] language sql immutable set search_path = '' as $$
  select array(select distinct lower(btrim(item)) from unnest(items) item
               where btrim(item) <> '' order by 1);
$$;

alter table public.problems
  add column roles text not null default '' check (char_length(roles) <= 180),
  add column tags text not null default '' check (char_length(tags) <= 160),
  add column skill_keys text[] generated always as
    (playground_private.skill_keys(string_to_array(skills, ','))) stored;
create index problems_skill_keys_idx on public.problems using gin (skill_keys) where status in ('open', 'closed');
grant insert (roles, tags), update (roles, tags) on public.problems to authenticated;

-- Rebuild the derived index so existing posts immediately match the new fields as well.
alter table public.problems drop column search_document;
alter table public.problems add column search_document tsvector generated always as (
  setweight(to_tsvector('simple'::regconfig, title), 'A') ||
  setweight(to_tsvector('simple'::regconfig, skills || ' ' || roles || ' ' || tags), 'B') ||
  setweight(to_tsvector('simple'::regconfig, description), 'C')
) stored;
create index problems_search_idx on public.problems using gin (search_document) where status in ('open', 'closed');

-- Profile arrays contain text only. Their searchable representation is independent of locale and time zone.
create function playground_private.profile_search(username text, display_name text, headline text, skills text[], interests text[])
returns tsvector language sql immutable set search_path = '' as $$
  select setweight(to_tsvector('simple'::regconfig, username || ' ' || display_name), 'A') ||
         setweight(to_tsvector('simple'::regconfig, array_to_string(skills || interests, ' ')), 'B') ||
         setweight(to_tsvector('simple'::regconfig, headline), 'C');
$$;
alter table public.profiles
  add column availability text not null default '' check (char_length(availability) <= 100),
  add column preferred_collaboration text not null default '' check (char_length(preferred_collaboration) <= 100),
  add column experience text not null default '' check (char_length(experience) <= 80),
  add column portfolio_url text not null default '' check (
    char_length(portfolio_url) <= 300 and (portfolio_url = '' or portfolio_url ~ '^https://[^[:space:]/@]+([/?#][^[:space:]]*)?$')
  ),
  add column search_document tsvector generated always as (
    playground_private.profile_search(username, display_name, headline, skills::text[], interests::text[])
  ) stored;
grant insert (availability, preferred_collaboration, experience, portfolio_url),
      update (availability, preferred_collaboration, experience, portfolio_url) on public.profiles to authenticated;
create index profiles_search_idx on public.profiles using gin (search_document);
create index profiles_directory_idx on public.profiles (display_name, username);

revoke all on function playground_private.skill_keys(text[]),
  playground_private.profile_search(text, text, text, text[], text[]) from public, anon, authenticated;
-- Generated columns run with the privileges of the writer. These functions use only their inputs.
grant execute on function playground_private.skill_keys(text[]),
  playground_private.profile_search(text, text, text, text[], text[]) to authenticated;

create function public.recommended_problems()
returns setof public.problems language sql stable security definer set search_path = '' as $$
  with preferences as (
    select playground_private.skill_keys(skills::text[]) as skills,
           playground_private.skill_keys(interests::text[]) as interests
    from public.profiles where id = auth.uid()
  )
  select p.* from public.problems p
  join public.categories category on category.id = p.category_id
  cross join preferences viewer
  cross join lateral (
    select count(*) as matches from unnest(p.skill_keys) skill where skill = any(viewer.skills)
  ) skill_match
  where p.status = 'open' and p.author_id <> auth.uid()
    and (p.skill_keys && viewer.skills or lower(category.name) = any(viewer.interests)
         or playground_private.skill_keys(string_to_array(p.tags, ',')) && viewer.interests)
    and not playground_private.is_blocked(auth.uid(), p.author_id)
  order by skill_match.matches desc, p.created_at desc, p.id desc
  limit 3;
$$;
revoke all on function public.recommended_problems() from public, anon, authenticated;
grant execute on function public.recommended_problems() to authenticated;
