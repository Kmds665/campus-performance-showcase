begin;
create table public.study_goals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  version integer not null default 1 check(version > 0),
  title text not null check(length(trim(title)) between 1 and 100),
  total integer not null check(total between 1 and 100),
  done integer not null check(done between 0 and total)
);
create index study_goals_by_owner on public.study_goals(owner_id);
alter table public.study_goals enable row level security;
revoke all on public.study_goals from public, anon, authenticated;
grant select,insert,update on public.study_goals to authenticated;
create policy own_rows on public.study_goals for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
commit;
