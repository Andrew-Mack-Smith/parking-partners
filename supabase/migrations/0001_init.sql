-- Valet app schema: locations, profiles, tickets.
-- Run this in the Supabase SQL editor (or via `supabase db push`) on a fresh project.

-- 1. Locations ---------------------------------------------------------------

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- 2. Profiles (extends auth.users) -------------------------------------------

create type public.profile_role as enum ('attendant', 'manager');

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role public.profile_role not null default 'attendant',
  location_id uuid references public.locations (id) on delete set null
);

-- Automatically create a profile row whenever a new auth user signs up.
-- full_name/location_id default to placeholders; a manager can edit them later.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.email), 'attendant')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. Tickets -------------------------------------------------------------------

create type public.ticket_status as enum ('received', 'parked', 'requested', 'ready', 'closed');

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null,
  status public.ticket_status not null default 'received',
  mobile_number text,
  license_plate text,
  make text,
  vehicle_type text,
  color text,
  damage_noted boolean not null default false,
  damage_notes text,
  photo_urls text[] not null default '{}',
  location_id uuid not null references public.locations (id) on delete cascade,
  received_by uuid references public.profiles (id) on delete set null,
  received_at timestamptz,
  parked_at timestamptz,
  requested_at timestamptz,
  ready_at timestamptz,
  closed_at timestamptz
);

create index if not exists tickets_location_status_idx on public.tickets (location_id, status);
create index if not exists tickets_ticket_number_idx on public.tickets (ticket_number);

-- 4. Row Level Security ---------------------------------------------------------
-- Barebones policy: any signed-in valet can read/write tickets and locations.
-- Tighten this later (e.g. scope writes to the valet's own location_id) once
-- roles/permissions are in scope.

alter table public.locations enable row level security;
alter table public.profiles enable row level security;
alter table public.tickets enable row level security;

create policy "Authenticated users can read locations" on public.locations
  for select to authenticated using (true);

create policy "Authenticated users can read profiles" on public.profiles
  for select to authenticated using (true);

create policy "Users can update their own profile" on public.profiles
  for update to authenticated using (auth.uid() = id);

create policy "Authenticated users can read tickets" on public.tickets
  for select to authenticated using (true);

create policy "Authenticated users can insert tickets" on public.tickets
  for insert to authenticated with check (true);

create policy "Authenticated users can update tickets" on public.tickets
  for update to authenticated using (true);

-- 5. Realtime -------------------------------------------------------------------

alter publication supabase_realtime add table public.tickets;

-- 6. Storage ---------------------------------------------------------------------
-- Public bucket for ticket photos (read-only to anyone with the URL, writes
-- require auth). Create via SQL so it's reproducible across environments.

insert into storage.buckets (id, name, public)
values ('ticket-photos', 'ticket-photos', true)
on conflict (id) do nothing;

create policy "Authenticated users can upload ticket photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'ticket-photos');

create policy "Anyone can view ticket photos" on storage.objects
  for select using (bucket_id = 'ticket-photos');

-- 7. Seed data (optional) ---------------------------------------------------------
-- Uncomment to create a starter location for local testing:
-- insert into public.locations (name) values ('Main Street Garage');
