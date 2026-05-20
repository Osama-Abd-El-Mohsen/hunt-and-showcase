-- Add `before_after` column to projects table for transformation comparisons
ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS before_after jsonb;

-- Ensure realtime publication includes schema changes (no-op if already added)
ALTER PUBLICATION supabase_realtime ADD TABLE public.projects;
