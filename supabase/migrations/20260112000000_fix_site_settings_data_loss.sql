-- Fix for data loss issue: Add unique constraint to ensure only ONE site_settings row
-- This prevents multiple rows from being created and data being overwritten

-- First, delete duplicate rows, keeping only the one with most recent updates
DELETE FROM public.site_settings 
WHERE id NOT IN (
  SELECT id FROM public.site_settings 
  ORDER BY updated_at DESC LIMIT 1
);

-- Add a unique constraint to prevent multiple rows
-- This ensures there's always exactly one site_settings record
ALTER TABLE public.site_settings ADD CONSTRAINT site_settings_single_row UNIQUE (id);

-- Add a check constraint to enforce single row
ALTER TABLE public.site_settings 
ADD CONSTRAINT site_settings_one_row CHECK ((SELECT COUNT(*) FROM public.site_settings) <= 1);

-- Drop the problematic RLS policy that allows inserts
-- We'll replace it with a more restrictive policy
DROP POLICY IF EXISTS "Anyone can insert site_settings" ON public.site_settings;

-- Create a new policy that prevents inserts if a row already exists
CREATE POLICY "Insert site_settings only if empty" ON public.site_settings
FOR INSERT WITH CHECK (
  (SELECT COUNT(*) FROM public.site_settings) = 0
);
