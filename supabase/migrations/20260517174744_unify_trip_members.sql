alter table public.trip_members
  drop constraint if exists trip_members_pkey;

alter table public.trip_members
  add column if not exists id uuid default gen_random_uuid(),
  alter column user_id drop not null,
  add column if not exists display_name text,
  add column if not exists added_by uuid references public.profiles(id) on delete cascade;

update public.trip_members
set id = gen_random_uuid()
where id is null;

alter table public.trip_members
  alter column id set not null;

alter table public.trip_members
  add constraint trip_members_pkey primary key (id);

alter table public.trip_members
  drop constraint if exists trip_members_role_check;

alter table public.trip_members
  add constraint trip_members_role_check
  check (role in ('owner', 'member', 'guest'));

alter table public.trip_members
  add constraint trip_members_member_shape_check
  check (
    (role = 'guest' and user_id is null and display_name is not null)
    or (role in ('owner', 'member') and user_id is not null)
  );

create unique index if not exists trip_members_trip_user_idx
  on public.trip_members (trip_id, user_id)
  where user_id is not null;

create unique index if not exists trip_members_trip_guest_name_idx
  on public.trip_members (trip_id, lower(display_name))
  where role = 'guest';

insert into public.trip_members (trip_id, user_id, role, display_name, added_by)
select
  trip_id,
  null,
  'guest',
  display_name,
  added_by
from public.trip_guests
on conflict do nothing;

drop policy if exists "trip_guests_select_members" on public.trip_guests;
drop policy if exists "trip_guests_insert_owner" on public.trip_guests;
drop policy if exists "trip_guests_delete_owner" on public.trip_guests;

drop table if exists public.trip_guests;

alter table public.trip_members
  drop constraint if exists trip_members_trip_id_id_key;

alter table public.trip_members
  add constraint trip_members_trip_id_id_key unique (trip_id, id);

alter table public.todos
  add column if not exists assignee_member_id uuid;

update public.todos as todos
set assignee_member_id = trip_members.id
from public.trip_members
where trip_members.trip_id = todos.trip_id
  and trip_members.user_id = todos.assignee_id;

do $$
begin
  if exists (
    select 1
    from public.todos
    where assignee_id is not null
      and assignee_member_id is null
  ) then
    raise exception 'Could not backfill todos.assignee_member_id from trip_members';
  end if;
end
$$;

alter table public.todos
  drop constraint if exists todos_assignee_id_fkey;

alter table public.todos
  add constraint todos_trip_assignee_member_fkey
  foreign key (trip_id, assignee_member_id)
  references public.trip_members (trip_id, id)
  on delete set null;

alter table public.todos
  drop column if exists assignee_id;

alter table public.expenses
  add column if not exists payer_member_id uuid;

update public.expenses as expenses
set payer_member_id = trip_members.id
from public.trip_members
where trip_members.trip_id = expenses.trip_id
  and trip_members.user_id = expenses.payer_id;

do $$
begin
  if exists (
    select 1
    from public.expenses
    where payer_member_id is null
  ) then
    raise exception 'Could not backfill expenses.payer_member_id from trip_members';
  end if;
end
$$;

alter table public.expenses
  alter column payer_member_id set not null;

alter table public.expenses
  drop constraint if exists expenses_payer_id_fkey;

alter table public.expenses
  add constraint expenses_trip_payer_member_fkey
  foreign key (trip_id, payer_member_id)
  references public.trip_members (trip_id, id);

alter table public.expenses
  drop column if exists payer_id;

alter table public.expense_participants
  drop constraint if exists expense_participants_pkey;

alter table public.expense_participants
  add column if not exists member_id uuid;

update public.expense_participants as expense_participants
set member_id = trip_members.id
from public.expenses
join public.trip_members
  on trip_members.trip_id = expenses.trip_id
where expenses.id = expense_participants.expense_id
  and trip_members.user_id = expense_participants.user_id;

do $$
begin
  if exists (
    select 1
    from public.expense_participants
    where member_id is null
  ) then
    raise exception 'Could not backfill expense_participants.member_id from trip_members';
  end if;
end
$$;

alter table public.expense_participants
  alter column member_id set not null;

alter table public.expense_participants
  drop constraint if exists expense_participants_user_id_fkey;

alter table public.expense_participants
  add constraint expense_participants_member_id_fkey
  foreign key (member_id)
  references public.trip_members (id);

alter table public.expense_participants
  add constraint expense_participants_pkey primary key (expense_id, member_id);

alter table public.expense_participants
  drop column if exists user_id;
