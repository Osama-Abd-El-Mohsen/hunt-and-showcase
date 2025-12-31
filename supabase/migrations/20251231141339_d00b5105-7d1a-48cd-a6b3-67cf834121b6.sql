-- Add columns for skills, certifications, and footer content
ALTER TABLE public.site_settings 
ADD COLUMN IF NOT EXISTS skills JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS certifications JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS footer_tagline TEXT DEFAULT '';