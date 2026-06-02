-- Add project specifications JSONB column to store dynamic engineering spec rows
ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS project_specifications jsonb DEFAULT '[]'::jsonb;

-- Ensure realtime publication includes schema changes (no-op if already added)
ALTER PUBLICATION supabase_realtime ADD TABLE public.projects;