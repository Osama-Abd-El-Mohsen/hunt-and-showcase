-- Add `project_type_templates` JSONB column to site_settings to store per-type field templates
ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS project_type_templates jsonb DEFAULT '{}'::jsonb;

-- Ensure realtime publication is aware of schema changes (no-op if already added)
ALTER PUBLICATION supabase_realtime ADD TABLE public.site_settings;