insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('playground-images', 'playground-images', false, 1048576, array['image/webp']);

-- A fixed path per profile or post allows replacements without accumulating orphaned uploads.
create function playground_private.can_access_image(object_name text, writing boolean)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  subject uuid;
begin
  if object_name !~ '^(avatars|covers)/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$' then
    return false;
  end if;
  subject := left(split_part(object_name, '/', 2), 36)::uuid;
  if split_part(object_name, '/', 1) = 'avatars' then
    return exists (select from public.profiles where id = subject and (not writing or id = auth.uid()));
  end if;
  return exists (select from public.problems where id = subject and
    case when writing then author_id = auth.uid() and status <> 'removed'
         else status in ('open', 'closed') or author_id = auth.uid() end);
end;
$$;
revoke all on function playground_private.can_access_image(text, boolean) from public, anon, authenticated;
grant execute on function playground_private.can_access_image(text, boolean) to anon, authenticated;

create policy "Read images for visible Playground content" on storage.objects for select
to anon, authenticated using (bucket_id = 'playground-images' and playground_private.can_access_image(name, false));
create policy "Owners can add their images" on storage.objects for insert to authenticated
with check (bucket_id = 'playground-images' and playground_private.can_access_image(name, true));
create policy "Owners can replace their images" on storage.objects for update to authenticated
using (bucket_id = 'playground-images' and playground_private.can_access_image(name, true))
with check (bucket_id = 'playground-images' and playground_private.can_access_image(name, true));
create policy "Owners can remove their images" on storage.objects for delete to authenticated
using (bucket_id = 'playground-images' and playground_private.can_access_image(name, true));

-- PostgREST computed fields use the existing bucket/name index and the caller's storage permissions.
create function public.avatar_version(public.profiles)
returns timestamptz language sql stable security invoker set search_path = '' as $$
  select updated_at from storage.objects where bucket_id = 'playground-images'
    and name = 'avatars/' || $1.id::text || '.webp' limit 1;
$$;
create function public.cover_version(public.problems)
returns timestamptz language sql stable security invoker set search_path = '' as $$
  select updated_at from storage.objects where bucket_id = 'playground-images'
    and name = 'covers/' || $1.id::text || '.webp' limit 1;
$$;
revoke all on function public.avatar_version(public.profiles), public.cover_version(public.problems) from public, anon, authenticated;
grant execute on function public.avatar_version(public.profiles), public.cover_version(public.problems) to anon, authenticated;
