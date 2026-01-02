-- Add missing columns to site_settings for about page experience items, home widget order, and widget titles
ALTER TABLE public.site_settings 
ADD COLUMN IF NOT EXISTS about_experience_items jsonb DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS home_widget_order text[] DEFAULT ARRAY['projects-carousel', 'skills-preview', 'about-section', 'contact-section'],
ADD COLUMN IF NOT EXISTS widget_titles jsonb DEFAULT '{"projects-carousel": "Featured Projects", "skills-preview": "Skills & Expertise", "about-section": "About Me", "contact-section": "Get In Touch"}'::jsonb;

-- Add display_order column to projects table for reordering
ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS display_order integer DEFAULT 0;