ALTER TYPE public.product_category ADD VALUE IF NOT EXISTS 'outfits';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS caption text;