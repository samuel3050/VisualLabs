-- VISUALLABS Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Products table
create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  name_de text,
  category text not null check (category in ('automotive', 'modern-art', 'street', 'design')),
  image_url text default '',
  pdf_url text default '',
  gelato_product_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Variants table
create table if not exists public.variants (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null check (size in ('A1', 'A2', 'A3', 'A4')),
  frame text not null check (frame in ('no-frame', 'white', 'black', 'wood', 'dark-wood')),
  price numeric(10,2) not null,
  gelato_sku text not null,
  gelato_variant_id text,
  created_at timestamptz default now(),
  unique(product_id, size, frame)
);

-- Orders table
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  stripe_session_id text unique not null,
  gelato_order_id text,
  status text not null default 'pending' check (status in ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  items jsonb not null default '[]',
  total numeric(10,2) not null default 0,
  customer_email text,
  shipping_address jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indexes
create index if not exists products_category_idx on public.products(category);
create index if not exists products_created_at_idx on public.products(created_at desc);
create index if not exists variants_product_id_idx on public.variants(product_id);
create index if not exists orders_stripe_session_id_idx on public.orders(stripe_session_id);
create index if not exists orders_status_idx on public.orders(status);

-- RLS Policies
alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.orders enable row level security;

-- Public read access for products and variants
create policy "Public read products" on public.products for select using (true);
create policy "Public read variants" on public.variants for select using (true);

-- Service role has full access (for admin operations)
create policy "Service full access products" on public.products
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service full access variants" on public.variants
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service full access orders" on public.orders
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- Storage bucket for posters
insert into storage.buckets (id, name, public)
values ('posters', 'posters', true)
on conflict (id) do nothing;

-- Storage policy: public read
create policy "Public read posters" on storage.objects
  for select using (bucket_id = 'posters');

-- Storage policy: service role upload
create policy "Service upload posters" on storage.objects
  for insert with check (bucket_id = 'posters' and auth.role() = 'service_role');

-- Updated_at trigger
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger products_updated_at
  before update on public.products
  for each row execute function update_updated_at();

create trigger orders_updated_at
  before update on public.orders
  for each row execute function update_updated_at();
