-- Migration: newsletter subscribers.
-- Stores opt-in email addresses captured from the homepage newsletter form.
-- Run this in the Supabase SQL Editor.

create table if not exists public.newsletter_subscribers (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  locale text default 'en',
  created_at timestamptz default now()
);

create index if not exists newsletter_email_idx on public.newsletter_subscribers(email);

alter table public.newsletter_subscribers enable row level security;

-- Only the service role (server-side API route) may read/write.
-- Drop first so this migration is safe to re-run (CREATE POLICY has no IF NOT EXISTS).
drop policy if exists "Service full access newsletter" on public.newsletter_subscribers;
create policy "Service full access newsletter" on public.newsletter_subscribers
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
