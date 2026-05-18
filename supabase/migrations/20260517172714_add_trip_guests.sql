create table if not exists public.trip_guests (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  display_name text not null,
  added_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists trip_guests_trip_id_display_name_idx
  on public.trip_guests (trip_id, lower(display_name));

alter table public.trip_guests enable row level security;

grant select, insert, delete on public.trip_guests to authenticated;

grant usage on schema public to authenticated;

create policy "trip_guests_select_members"
on public.trip_guests for select
using (public.is_trip_member(trip_id));

create policy "trip_guests_insert_owner"
on public.trip_guests for insert
with check (
  public.is_trip_owner(trip_id)
  and added_by = auth.uid()
);

create policy "trip_guests_delete_owner"
on public.trip_guests for delete
using (public.is_trip_owner(trip_id));
