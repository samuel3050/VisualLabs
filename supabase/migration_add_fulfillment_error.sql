-- Migration: record Gelato fulfillment errors on the order so failed
-- fulfillments are visible instead of silently lost.
-- Run this in the Supabase SQL Editor.

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS fulfillment_error text;
