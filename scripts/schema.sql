-- Cirqle database schema
-- Run in Supabase SQL Editor

-- Enable PostGIS for proximity queries
create extension if not exists postgis;
create extension if not exists "pgcrypto";

-- Users — only phone hash stored, never raw number or name
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  phone_hash text unique not null,   -- SHA-256 of E.164 phone number
  location_lat numeric,
  location_lng numeric,
  city text,
  created_at timestamptz default now()
);

-- Contact hashes uploaded by users (hashed client-side before upload)
create table if not exists contact_hashes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  contact_hash text not null,
  created_at timestamptz default now(),
  unique (user_id, contact_hash)
);

create index if not exists contact_hashes_user_id_idx on contact_hashes(user_id);
create index if not exists contact_hashes_hash_idx on contact_hashes(contact_hash);

-- Vendors
create table if not exists vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('Electrician','Plumber','Furniture','Painter','Landscaper','Handyman')),
  city text not null,
  location_lat numeric,
  location_lng numeric,
  avg_rating numeric(3,1) default 0,
  hire_count integer default 0,
  phone text,
  description text,
  created_at timestamptz default now()
);

-- Hire events
create table if not exists hire_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  vendor_id uuid references vendors(id) on delete cascade,
  rating integer check (rating between 1 and 5),
  review text,
  created_at timestamptz default now()
);

create index if not exists hire_events_user_id_idx on hire_events(user_id);
create index if not exists hire_events_vendor_id_idx on hire_events(vendor_id);

-- Auto-update vendor stats on hire_event changes
create or replace function update_vendor_stats()
returns trigger as $$
begin
  update vendors
  set
    avg_rating = (select round(avg(rating)::numeric, 1) from hire_events where vendor_id = coalesce(new.vendor_id, old.vendor_id)),
    hire_count = (select count(*) from hire_events where vendor_id = coalesce(new.vendor_id, old.vendor_id))
  where id = coalesce(new.vendor_id, old.vendor_id);
  return new;
end;
$$ language plpgsql;

drop trigger if exists vendor_stats_trigger on hire_events;
create trigger vendor_stats_trigger
after insert or update or delete on hire_events
for each row execute function update_vendor_stats();
