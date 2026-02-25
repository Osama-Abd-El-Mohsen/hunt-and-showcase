
-- Add project_type column: 'ML' or 'Data Analysis', default 'ML'
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS project_type text NOT NULL DEFAULT 'ML';

-- Add model_demo_url for ML projects to embed model testing websites
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS model_demo_url text;

-- Update existing projects: set Machine Learning category projects as ML type, others as Data Analysis
UPDATE public.projects SET project_type = 'Data Analysis' WHERE category != 'Machine Learning';
UPDATE public.projects SET project_type = 'ML' WHERE category = 'Machine Learning';
