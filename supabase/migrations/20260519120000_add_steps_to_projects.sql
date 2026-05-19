-- Add `steps` column to projects table to store MEP/project steps as JSON
ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS steps jsonb DEFAULT '[]'::jsonb;

-- Ensure realtime publication is aware of schema changes (no-op if already added)
ALTER PUBLICATION supabase_realtime ADD TABLE public.projects;