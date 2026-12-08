create table public.problem_likes (
  problem_id uuid not null references public.problems(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (problem_id, user_id)
);
create index problem_likes_user_idx on public.problem_likes (user_id);

create table public.saved_problems (
  user_id uuid not null references public.profiles(id) on delete cascade,
  problem_id uuid not null references public.problems(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, problem_id)
);
create index saved_problems_recent_idx on public.saved_problems (user_id, created_at desc, problem_id);
create index saved_problems_problem_idx on public.saved_problems (problem_id);

create table public.problem_comments (
  id uuid primary key default gen_random_uuid(),
  problem_id uuid not null references public.problems(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text check (body is null or char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index problem_comments_recent_idx on public.problem_comments (problem_id, created_at desc, id desc)
  where body is not null;
create index problem_comments_author_idx on public.problem_comments (author_id);

alter table public.problem_likes enable row level security;
alter table public.saved_problems enable row level security;
alter table public.problem_comments enable row level security;
revoke all on public.problem_likes, public.saved_problems, public.problem_comments from public, anon, authenticated;
grant select on public.problem_likes, public.saved_problems to authenticated;
grant select on public.problem_comments to anon, authenticated;

create policy "Members can read their own likes" on public.problem_likes for select
to authenticated using (user_id = (select auth.uid()));
create policy "Members can read their own bookmarks" on public.saved_problems for select
to authenticated using (user_id = (select auth.uid()));
create policy "Comments on published problems are public" on public.problem_comments for select
to anon, authenticated using (body is not null and exists (
  select from public.problems p where p.id = problem_id and p.status in ('open', 'closed')
));

-- Serialize new interactions with blocking, and hold the post open until the write commits.
create function playground_private.require_social_post(target_problem uuid, actor uuid)
returns void language plpgsql set search_path = '' as $$
declare
  owner_id uuid;
begin
  select author_id into owner_id from public.problems
  where id = target_problem and status in ('open', 'closed');
  if not found then
    raise sqlstate 'PT403' using message = 'This problem is unavailable.';
  end if;
  perform playground_private.lock_pair(actor, owner_id);
  -- Match the connection-request lock order, then check that the post is still public.
  perform 1 from public.problems where id = target_problem and status in ('open', 'closed') for share;
  if not found then
    raise sqlstate 'PT403' using message = 'This problem is unavailable.';
  end if;
  if playground_private.is_blocked(actor, owner_id) then
    raise sqlstate 'PT403' using message = 'This interaction is unavailable.';
  end if;
end;
$$;
revoke all on function playground_private.require_social_post(uuid, uuid) from public, anon, authenticated;

create function public.set_problem_reaction(target_problem uuid, reaction text, enabled boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := playground_private.require_profile();
begin
  if reaction is null or reaction not in ('like', 'save') or enabled is null then
    raise sqlstate 'PT400' using message = 'Choose a valid action.';
  end if;
  if enabled then
    perform playground_private.require_social_post(target_problem, actor);
    if reaction = 'like' then
      insert into public.problem_likes (problem_id, user_id) values (target_problem, actor) on conflict do nothing;
    else
      insert into public.saved_problems (problem_id, user_id) values (target_problem, actor) on conflict do nothing;
    end if;
    if found then
      perform playground_private.consume_limit(actor, reaction, 100);
    end if;
  elsif reaction = 'like' then
    delete from public.problem_likes where problem_id = target_problem and user_id = actor;
  else
    delete from public.saved_problems where problem_id = target_problem and user_id = actor;
  end if;
end;
$$;

create function public.add_problem_comment(target_problem uuid, submission_id uuid, comment_body text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := playground_private.require_profile();
  cleaned text := regexp_replace(comment_body, '^[[:space:]]+|[[:space:]]+$', '', 'g');
begin
  if submission_id is null or cleaned is null or char_length(cleaned) not between 1 and 1000 then
    raise sqlstate 'PT400' using message = 'Write a comment of up to 1,000 characters.';
  end if;
  perform playground_private.require_social_post(target_problem, actor);
  insert into public.problem_comments (id, problem_id, author_id, body)
  values (submission_id, target_problem, actor, cleaned) on conflict (id) do nothing;
  if found then
    perform playground_private.consume_limit(actor, 'comment', 20);
  elsif not exists (select from public.problem_comments
                    where id = submission_id and author_id = actor and problem_id = target_problem and body = cleaned) then
    raise sqlstate 'PT409' using message = 'Refresh the page before posting again.';
  end if;
end;
$$;

-- Erase the text while preserving references from reports and their review history.
create function public.delete_own_comment(target_comment uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.problem_comments set body = null
  where id = target_comment and author_id = playground_private.require_profile();
  if not found then
    raise sqlstate 'PT403' using message = 'This comment is unavailable.';
  end if;
end;
$$;

-- One bounded request supplies public totals and viewer-specific controls for a whole page.
create function public.problem_engagement(targets uuid[])
returns table (problem_id uuid, likes bigint, comments bigint, liked boolean, saved boolean, can_interact boolean)
language sql stable security definer set search_path = '' as $$
  select p.id,
    (select count(*) from public.problem_likes l where l.problem_id = p.id),
    (select count(*) from public.problem_comments c where c.problem_id = p.id and c.body is not null),
    exists (select from public.problem_likes l where l.problem_id = p.id and l.user_id = auth.uid()),
    exists (select from public.saved_problems s where s.problem_id = p.id and s.user_id = auth.uid()),
    auth.uid() is not null and not playground_private.is_blocked(auth.uid(), p.author_id)
  from public.problems p where p.id = any(targets[1:24]) and p.status in ('open', 'closed');
$$;

-- Derive updates from current rows so deleting a comment or undoing a like withdraws its notification.
create function public.my_post_updates()
returns table (problem_id uuid, title text, kind text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.id, p.title, event.kind, event.created_at
  from public.problems p
  cross join lateral (
    select 'like' as kind, l.created_at, l.user_id as actor from public.problem_likes l where l.problem_id = p.id
    union all
    select 'comment', c.created_at, c.author_id from public.problem_comments c where c.problem_id = p.id and c.body is not null
  ) event
  where p.author_id = auth.uid() and p.status in ('open', 'closed') and event.actor <> auth.uid()
    and not playground_private.is_blocked(auth.uid(), event.actor)
  order by event.created_at desc, p.id, event.actor, event.kind limit 10;
$$;

alter table public.reports
  add column comment_id uuid references public.problem_comments(id) on delete cascade,
  drop constraint reports_check,
  add constraint reports_one_target check (num_nonnulls(problem_id, reported_user_id, comment_id) = 1);
create unique index reports_open_comment_idx on public.reports (reporter_id, comment_id)
  where status = 'open' and comment_id is not null;
create index reports_comment_idx on public.reports (comment_id);
create policy "Moderators can inspect reported comments" on public.problem_comments for select
to authenticated using ((select public.is_playground_moderator()) and exists (
  select from public.reports r where r.comment_id = problem_comments.id
));

create function public.submit_content_report(target_kind text, target_id uuid, report_reason text, report_details text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := playground_private.require_profile();
begin
  if target_kind = 'problem' then
    perform public.submit_playground_report(target_id, null, report_reason, report_details);
    return;
  elsif target_kind = 'profile' then
    perform public.submit_playground_report(null, target_id, report_reason, report_details);
    return;
  elsif target_kind is distinct from 'comment' then
    raise sqlstate 'PT400' using message = 'Choose a valid report target.';
  end if;
  perform 1 from public.problem_comments c join public.problems p on p.id = c.problem_id
  where c.id = target_id and c.body is not null and c.author_id <> actor and p.status in ('open', 'closed')
  for share of c, p;
  if not found then
    raise sqlstate 'PT403' using message = 'This comment is unavailable.';
  end if;
  perform playground_private.consume_limit(actor, 'report', 6);
  insert into public.reports (reporter_id, comment_id, reason, details)
  values (actor, target_id, report_reason, btrim(coalesce(report_details, '')));
end;
$$;

create or replace function public.review_playground_report(target_report uuid, decision text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  report public.reports%rowtype;
begin
  if not public.is_playground_moderator() then
    raise sqlstate 'PT403' using message = 'Moderator access is required.';
  end if;
  select * into report from public.reports where id = target_report and status = 'open' for update;
  if not found or decision is null or decision not in ('dismissed', 'resolved', 'remove_problem', 'remove_comment') then
    raise sqlstate 'PT409' using message = 'This report can no longer be reviewed.';
  end if;
  if decision = 'remove_problem' then
    if report.problem_id is null then
      raise sqlstate 'PT400' using message = 'Choose an action for this report target.';
    end if;
    update public.problems set status = 'removed' where id = report.problem_id;
  elsif decision = 'remove_comment' then
    if report.comment_id is null then
      raise sqlstate 'PT400' using message = 'Choose an action for this report target.';
    end if;
    update public.problem_comments set body = null where id = report.comment_id;
  end if;
  update public.reports set status = case when decision = 'dismissed' then 'dismissed' else 'resolved' end,
    reviewed_at = now(), reviewed_by = auth.uid() where id = report.id;
end;
$$;

revoke all on function public.set_problem_reaction(uuid, text, boolean), public.add_problem_comment(uuid, uuid, text),
  public.delete_own_comment(uuid), public.submit_content_report(text, uuid, text, text), public.my_post_updates(),
  public.problem_engagement(uuid[]) from public, anon, authenticated;
grant execute on function public.set_problem_reaction(uuid, text, boolean), public.add_problem_comment(uuid, uuid, text),
  public.delete_own_comment(uuid), public.submit_content_report(text, uuid, text, text), public.my_post_updates() to authenticated;
grant execute on function public.problem_engagement(uuid[]) to anon, authenticated;
