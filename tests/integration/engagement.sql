-- All test users and posts exist only for the duration of this transaction.
begin;

create function pg_temp.check_condition(condition boolean, message text)
returns void language plpgsql as $$
begin
  if condition is not true then raise exception '%', message; end if;
end;
$$;

insert into auth.users (id, email) values
  ('4c000000-0000-4000-a000-000000000001', 'social-owner@example.com'),
  ('4c000000-0000-4000-a000-000000000002', 'social-reader@example.com'),
  ('4c000000-0000-4000-a000-000000000003', 'social-moderator@example.com');
insert into public.profiles (id, username, display_name, skills, interests) values
  ('4c000000-0000-4000-a000-000000000001', 'social_owner', 'Post Author', '{}', '{}'),
  ('4c000000-0000-4000-a000-000000000002', 'social_reader', 'Reading Builder', array['uX', 'C++'], array['Campus life']),
  ('4c000000-0000-4000-a000-000000000003', 'social_mod', 'Report Reviewer', '{}', '{}');
insert into playground_private.moderators values ('4c000000-0000-4000-a000-000000000003');

set local role authenticated;
select set_config('request.jwt.claim.sub', '4c000000-0000-4000-a000-000000000001', true);
insert into public.problems (author_id, category_id, title, description, skills, tags)
select auth.uid(), id, 'An accessible campus directory', 'Find usable entrances with the help of other students.', ' UX, C++ ', 'Campus life'
from public.categories where slug = 'accessibility' returning id as post \gset
select set_config('playground.test_post', :'post', true);
select pg_temp.check_condition(not exists(select from public.recommended_problems() where id = :'post'), 'Authors should not get their own post as a recommendation');

select set_config('request.jwt.claim.sub', '4c000000-0000-4000-a000-000000000002', true);
select pg_temp.check_condition(exists(select from public.recommended_problems() where id = :'post'), 'Matching should use case-insensitive whole skills');
select pg_temp.check_condition(exists(select from public.problems where id = :'post' and skill_keys @> array['c++'] and search_document @@ websearch_to_tsquery('simple', 'Campus life')), 'Skills or tags were not indexed correctly');
select public.set_problem_reaction(:'post', 'like', true);
select public.set_problem_reaction(:'post', 'like', true);
select public.set_problem_reaction(:'post', 'save', true);
select gen_random_uuid() as first_comment, gen_random_uuid() as second_comment \gset
select public.add_problem_comment(:'post', :'first_comment', 'Can I help survey the entrances?');
select public.add_problem_comment(:'post', :'first_comment', 'Can I help survey the entrances?');
select public.add_problem_comment(:'post', :'second_comment', 'A second comment.');
select pg_temp.check_condition((select likes = 1 and comments = 2 and liked and saved from public.problem_engagement(array[:'post'::uuid])), 'Retrying an interaction duplicated it or lost viewer state');
select public.delete_own_comment(:'second_comment');
select set_config('playground.test_comment', :'first_comment', true);

select set_config('request.jwt.claim.sub', '4c000000-0000-4000-a000-000000000001', true);
select pg_temp.check_condition(not exists(select from public.saved_problems where problem_id = :'post'), 'The author could see another user’s bookmark');
select pg_temp.check_condition((select count(*) = 2 from public.my_post_updates() where problem_id = :'post'), 'The author should see one like and one current comment');
do $$
begin
  begin
    perform public.delete_own_comment(current_setting('playground.test_comment')::uuid);
    raise exception 'A post author could delete someone else’s comment';
  exception when sqlstate 'PT403' then null;
  end;
end;
$$;
select public.submit_content_report('comment', :'first_comment', 'spam', 'Review this comment.');
select id as report from public.reports where comment_id = :'first_comment' \gset
select set_config('request.jwt.claim.sub', '4c000000-0000-4000-a000-000000000003', true);
select pg_temp.check_condition(not exists(select from public.saved_problems), 'Moderation should not grant access to bookmarks');
select pg_temp.check_condition(not exists(select from public.my_post_updates() where problem_id = :'post'), 'A third party received the author’s updates');
select public.review_playground_report(:'report', 'remove_comment');
select pg_temp.check_condition(exists(select from public.reports where id = :'report' and status = 'resolved' and reviewed_by = auth.uid()), 'Comment moderation lost the audit trail');

reset role;
set local role anon;
select set_config('request.jwt.claim.sub', '', true);
select pg_temp.check_condition((select likes = 1 and comments = 0 and not liked and not saved and not can_interact from public.problem_engagement(array[:'post'::uuid])), 'Guest counts or permissions are wrong');
select pg_temp.check_condition(not exists(select from public.problem_comments where problem_id = :'post'), 'Deleted or moderated text remained visible');
select pg_temp.check_condition(not has_table_privilege('public.saved_problems', 'select') and not has_function_privilege('public.set_problem_reaction(uuid,text,boolean)', 'execute'), 'Guests have access to private interactions');

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '4c000000-0000-4000-a000-000000000001', true);
select public.set_user_block('4c000000-0000-4000-a000-000000000002', true);
select set_config('request.jwt.claim.sub', '4c000000-0000-4000-a000-000000000002', true);
do $$
begin
  begin
    perform public.add_problem_comment(current_setting('playground.test_post')::uuid, gen_random_uuid(), 'New interaction after block');
    raise exception 'A blocked person could post a new comment';
  exception when sqlstate 'PT403' then null;
  end;
end;
$$;
select pg_temp.check_condition(not exists(select from public.recommended_problems() where id = :'post'), 'A blocked post was recommended');
select public.set_problem_reaction(:'post', 'like', false);
select public.set_problem_reaction(:'post', 'save', false);
select pg_temp.check_condition((select likes = 0 and not saved and not can_interact from public.problem_engagement(array[:'post'::uuid])), 'A member could not withdraw their own interactions');
select set_config('request.jwt.claim.sub', '4c000000-0000-4000-a000-000000000001', true);
update public.problems set status = 'archived' where id = :'post';
select pg_temp.check_condition(not exists(select from public.problem_engagement(array[:'post'::uuid])), 'An archived post exposed engagement');
rollback;
