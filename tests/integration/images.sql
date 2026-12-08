-- The rows below exercise Storage metadata permissions. Browser tests upload actual files.
begin;
insert into auth.users (id, email) values
  ('5a000000-0000-4000-a000-000000000001', 'image-owner@example.com'),
  ('5a000000-0000-4000-a000-000000000002', 'image-viewer@example.com');
insert into public.profiles (id, username, display_name) values
  ('5a000000-0000-4000-a000-000000000001', 'image_owner', 'Image Owner'),
  ('5a000000-0000-4000-a000-000000000002', 'image_viewer', 'Image Viewer');

set local role authenticated;
select set_config('request.jwt.claim.sub', '5a000000-0000-4000-a000-000000000001', true);
insert into public.problems (author_id, category_id, title, description)
select auth.uid(), id, 'A local image test', 'Upload a picture of a shared garden.' from public.categories where slug = 'education'
returning id as post \gset
select set_config('playground.image_post', :'post', true);
insert into storage.objects (bucket_id, name) values
  ('playground-images', 'avatars/' || auth.uid()::text || '.webp'),
  ('playground-images', 'covers/' || :'post' || '.webp');
select set_config('request.jwt.claim.sub', '5a000000-0000-4000-a000-000000000002', true);
do $$
begin
  if not exists(select from public.problems p where id = current_setting('playground.image_post')::uuid and public.cover_version(p) is not null) then
    raise exception 'Public covers are unreadable';
  end if;
  update storage.objects set metadata = '{}' where bucket_id = 'playground-images' and name = 'covers/' || current_setting('playground.image_post') || '.webp';
  if found then raise exception 'A reader could alter someone else’s image'; end if;
  begin
    insert into storage.objects (bucket_id, name) values ('playground-images', 'avatars/5a000000-0000-4000-a000-000000000001.webp');
    raise exception 'A reader could upload another person’s avatar';
  exception when insufficient_privilege then null;
  end;
end;
$$;
select set_config('request.jwt.claim.sub', '5a000000-0000-4000-a000-000000000001', true);
update public.problems set status = 'archived' where id = :'post';
reset role;
set local role anon;
select set_config('request.jwt.claim.sub', '', true);
do $$
begin
  if exists(select from storage.objects where bucket_id = 'playground-images' and name = 'covers/' || current_setting('playground.image_post') || '.webp') then
    raise exception 'Archiving left a cover readable to guests';
  end if;
  if not exists(select from public.profiles p where username = 'image_owner' and public.avatar_version(p) is not null) then
    raise exception 'Guests could not read a public avatar';
  end if;
end;
$$;
rollback;
