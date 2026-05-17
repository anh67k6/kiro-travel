create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  destination text,
  starts_at timestamptz,
  ends_at timestamptz,
  currency text not null default 'VND',
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.trip_members (
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (trip_id, user_id)
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  uploader_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null unique,
  caption text,
  mime_type text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  notes text,
  assignee_id uuid references public.profiles(id) on delete set null,
  is_done boolean not null default false,
  due_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.itinerary_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  notes text,
  location text,
  starts_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  payer_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  notes text,
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null,
  paid_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.expense_participants (
  expense_id uuid not null references public.expenses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  share_amount numeric(12, 2) not null check (share_amount >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (expense_id, user_id)
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', null)
  )
  on conflict (id) do update
  set email = excluded.email,
      full_name = coalesce(excluded.full_name, public.profiles.full_name);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.add_trip_owner_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.trip_members (trip_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict (trip_id, user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_trip_created on public.trips;
create trigger on_trip_created
after insert on public.trips
for each row execute procedure public.add_trip_owner_member();

create or replace function public.is_trip_member(target_trip_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.trip_members
    where trip_id = target_trip_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.is_trip_owner(target_trip_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.trip_members
    where trip_id = target_trip_id
      and user_id = auth.uid()
      and role = 'owner'
  );
$$;

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.gallery_items enable row level security;
alter table public.todos enable row level security;
alter table public.itinerary_items enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_participants enable row level security;

create policy "profiles_select_authenticated"
on public.profiles for select
using (auth.role() = 'authenticated');

create policy "profiles_insert_own"
on public.profiles for insert
with check (id = auth.uid());

create policy "profiles_update_own"
on public.profiles for update
using (id = auth.uid())
with check (id = auth.uid());

create policy "trips_select_members"
on public.trips for select
using (owner_id = auth.uid() or public.is_trip_member(id));

create policy "trips_insert_owner"
on public.trips for insert
with check (owner_id = auth.uid());

create policy "trips_update_owner"
on public.trips for update
using (public.is_trip_owner(id))
with check (public.is_trip_owner(id));

create policy "trip_members_select_members"
on public.trip_members for select
using (public.is_trip_member(trip_id));

create policy "trip_members_insert_owner"
on public.trip_members for insert
with check (public.is_trip_owner(trip_id));

create policy "trip_members_delete_owner"
on public.trip_members for delete
using (public.is_trip_owner(trip_id));

create policy "gallery_select_members"
on public.gallery_items for select
using (public.is_trip_member(trip_id));

create policy "gallery_insert_members"
on public.gallery_items for insert
with check (public.is_trip_member(trip_id) and uploader_id = auth.uid());

create policy "todos_select_members"
on public.todos for select
using (public.is_trip_member(trip_id));

create policy "todos_write_members"
on public.todos for all
using (public.is_trip_member(trip_id))
with check (public.is_trip_member(trip_id));

create policy "itinerary_select_members"
on public.itinerary_items for select
using (public.is_trip_member(trip_id));

create policy "itinerary_write_members"
on public.itinerary_items for all
using (public.is_trip_member(trip_id))
with check (public.is_trip_member(trip_id));

create policy "expenses_select_members"
on public.expenses for select
using (public.is_trip_member(trip_id));

create policy "expenses_write_members"
on public.expenses for all
using (public.is_trip_member(trip_id))
with check (public.is_trip_member(trip_id));

create policy "expense_participants_select_members"
on public.expense_participants for select
using (
  exists (
    select 1
    from public.expenses
    where public.expenses.id = expense_id
      and public.is_trip_member(public.expenses.trip_id)
  )
);

create policy "expense_participants_write_members"
on public.expense_participants for all
using (
  exists (
    select 1
    from public.expenses
    where public.expenses.id = expense_id
      and public.is_trip_member(public.expenses.trip_id)
  )
)
with check (
  exists (
    select 1
    from public.expenses
    where public.expenses.id = expense_id
      and public.is_trip_member(public.expenses.trip_id)
  )
);

insert into storage.buckets (id, name, public)
values ('trip-gallery', 'trip-gallery', false)
on conflict (id) do nothing;

create policy "trip_gallery_read_members"
on storage.objects for select
using (
  bucket_id = 'trip-gallery'
  and public.is_trip_member(split_part(name, '/', 2)::uuid)
);

create policy "trip_gallery_upload_members"
on storage.objects for insert
with check (
  bucket_id = 'trip-gallery'
  and public.is_trip_member(split_part(name, '/', 2)::uuid)
);

create policy "trip_gallery_delete_members"
on storage.objects for delete
using (
  bucket_id = 'trip-gallery'
  and public.is_trip_member(split_part(name, '/', 2)::uuid)
);
