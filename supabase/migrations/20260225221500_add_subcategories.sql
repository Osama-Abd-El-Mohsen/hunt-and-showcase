-- Add sub_category column to projects table
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS sub_category text;

-- Add project_sub_categories (JSON mapping of category -> subcategories) to site_settings
-- Updated to use 2 main categories: ML and Data Analysis
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS project_sub_categories jsonb DEFAULT '{
  "ML": ["Classification", "Regression", "NLP", "Computer Vision", "Time Series", "Clustering"],
  "Data Analysis": ["Data Visualization", "Business Intelligence", "Data Engineering", "Statistical Analysis", "Exploratory Analysis"]
}'::jsonb;
