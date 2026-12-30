-- ============================================================
-- Vance Estates — Supabase PostgreSQL Schema
-- Run this script FIRST in your Supabase SQL Editor, then run
-- supabase/seed.sql to load sample advisors, properties & essays.
-- ============================================================

create extension if not exists "pgcrypto";

-- 1. Advisors
create table if not exists public.advisors (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  title text not null,
  office text not null check (office in ('New York', 'London', 'Geneva')),
  region text not null check (region in ('US', 'UK', 'Europe')),
  languages text[] not null default '{}',
  specialties text[] not null default '{}',
  bio text not null,
  email text not null,
  phone text not null,
  sales_volume_usd bigint not null default 0,
  avatar_initials text not null,
  avatar_image text,
  created_at timestamptz not null default now()
);

-- Safe migration if advisors table already existed
alter table public.advisors add column if not exists avatar_image text;

-- 2. Properties
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text not null,
  region text not null check (region in ('US', 'UK', 'Europe')),
  country text not null,
  city text not null,
  neighborhood text not null,
  address_display text not null,
  property_type text not null check (property_type in ('Penthouse', 'Villa', 'Estate', 'Townhouse', 'Chalet', 'Manor')),
  status text not null check (status in ('Available', 'Exclusive', 'Off-Market', 'Under Offer')),
  featured boolean not null default false,
  price_usd bigint not null,
  price_on_request boolean not null default false,
  bedrooms integer not null,
  bathrooms numeric(4,1) not null,
  interior_sqft integer not null,
  lot_acres numeric(6,2),
  year_built integer not null,
  architect text,
  energy_rating text,
  images text[] not null default '{}',
  hero_image text not null,
  description text not null,
  highlights text[] not null default '{}',
  amenities text[] not null default '{}',
  coordinates jsonb not null default '{"lat": 0, "lng": 0}'::jsonb,
  advisor_slug text references public.advisors(slug) on delete set null,
  yield_estimate numeric(4,2),
  created_at timestamptz not null default now()
);

-- 3. Private Client Inquiries (NO public SELECT allowed!)
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  property_slug text,
  property_title text,
  full_name text not null,
  email text not null,
  phone text,
  preferred_office text not null check (preferred_office in ('New York', 'London', 'Geneva')),
  inquiry_type text not null check (inquiry_type in ('Private Viewing', 'Property Dossier', 'Acquisition Advisory', 'Off-Market Access', 'Valuation')),
  preferred_currency text not null default 'USD' check (preferred_currency in ('USD', 'GBP', 'EUR')),
  preferred_date text,
  budget_tier text,
  message text not null,
  status text not null default 'Received',
  created_at timestamptz not null default now()
);

-- 4. Shortlist / Saved Properties
-- Accessed ONLY via server-side API routes using signed HttpOnly cookies
-- and SUPABASE_SERVICE_ROLE_KEY (no direct anonymous public RLS access).
create table if not exists public.saved_properties (
  id uuid primary key default gen_random_uuid(),
  client_id text not null,
  property_slug text not null references public.properties(slug) on delete cascade,
  created_at timestamptz not null default now(),
  unique (client_id, property_slug)
);

-- 5. The Vance Journal
create table if not exists public.journal_articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  region text not null,
  published_at text not null,
  published_date date,
  read_time text not null,
  author text not null,
  excerpt text not null,
  image text not null,
  body text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.journal_articles add column if not exists published_date date;

-- 6. Newsletter Subscribers (insert-only from server)
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_properties_region on public.properties(region);
create index if not exists idx_properties_featured on public.properties(featured);
create index if not exists idx_properties_price on public.properties(price_usd);
create index if not exists idx_properties_advisor_slug on public.properties(advisor_slug);
create index if not exists idx_inquiries_created_at on public.inquiries(created_at desc);
create index if not exists idx_saved_client_id on public.saved_properties(client_id);
create index if not exists idx_saved_properties_property_slug on public.saved_properties(property_slug);

-- Row Level Security
alter table public.advisors enable row level security;
alter table public.properties enable row level security;
alter table public.inquiries enable row level security;
alter table public.saved_properties enable row level security;
alter table public.journal_articles enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Drop legacy overly-permissive policy if present
drop policy if exists "Public manage saved by client" on public.saved_properties;

-- Safe public policies (read-only catalogs + insert-only leads)
drop policy if exists "Public read properties" on public.properties;
create policy "Public read properties" on public.properties for select using (true);

drop policy if exists "Public read advisors" on public.advisors;
create policy "Public read advisors" on public.advisors for select using (true);

drop policy if exists "Public read journal" on public.journal_articles;
create policy "Public read journal" on public.journal_articles for select using (true);

drop policy if exists "Public submit inquiries" on public.inquiries;
create policy "Public submit inquiries" on public.inquiries for insert with check (true);

drop policy if exists "Public subscribe newsletter" on public.newsletter_subscribers;
create policy "Public subscribe newsletter" on public.newsletter_subscribers for insert with check (true);

-- Explicit least-privilege Data API grants (required on newer Supabase projects)
grant select on public.advisors, public.properties, public.journal_articles to anon, authenticated;
grant insert on public.inquiries, public.newsletter_subscribers to anon, authenticated;
grant select, insert, update, delete on public.advisors, public.properties, public.journal_articles, public.inquiries, public.newsletter_subscribers, public.saved_properties to service_role;

-- Note: saved_properties has NO public anon policy or grant on purpose.
-- All reads/writes go through /api/saved using SUPABASE_SERVICE_ROLE_KEY
-- after verifying the user's HMAC-signed HttpOnly session cookie.
