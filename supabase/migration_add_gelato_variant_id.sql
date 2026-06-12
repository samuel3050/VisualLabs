-- Run this in Supabase SQL Editor to add Gelato variant ID support
ALTER TABLE public.variants
  ADD COLUMN IF NOT EXISTS gelato_variant_id text;

-- Also store gelato_store_product_id on products for ecommerce order API
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS gelato_store_product_id text;

-- Index for fast lookup
CREATE INDEX IF NOT EXISTS variants_gelato_variant_id_idx ON public.variants(gelato_variant_id);
