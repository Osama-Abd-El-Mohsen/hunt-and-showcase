-- Add resume_url column to site_settings for CV upload
ALTER TABLE public.site_settings 
ADD COLUMN IF NOT EXISTS resume_url text DEFAULT '';

-- Update home_tagline and home_description to have proper defaults
-- These columns already exist but aren't being used properly