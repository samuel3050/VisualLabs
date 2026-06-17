-- Migration: Add gelato_variant_id to variants
-- Run this in the Supabase SQL Editor if you created the DB before this column was added.

ALTER TABLE public.variants
  ADD COLUMN IF NOT EXISTS gelato_variant_id text;

CREATE INDEX IF NOT EXISTS variants_gelato_variant_id_idx
  ON public.variants(gelato_variant_id)
  WHERE gelato_variant_id IS NOT NULL;
