-- Add about_experience_items column for dynamic experience and education
ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS about_experience_items JSONB DEFAULT '[
  {
    "title": "Senior Data Analyst",
    "company": "Tech Solutions Inc.",
    "period": "2022 - Present",
    "description": "Leading data analytics initiatives and building predictive models for enterprise clients.",
    "type": "work"
  },
  {
    "title": "Data Analyst",
    "company": "Analytics Pro",
    "period": "2020 - 2022",
    "description": "Developed dashboards and automated reporting systems using Python and Tableau.",
    "type": "work"
  },
  {
    "title": "Junior Data Analyst",
    "company": "DataStart",
    "period": "2019 - 2020",
    "description": "Started my career analyzing customer data and creating business intelligence reports.",
    "type": "work"
  },
  {
    "title": "Bachelor in Computer Science",
    "company": "Cairo University",
    "period": "2015 - 2019",
    "description": "Specialized in data science and machine learning fundamentals.",
    "type": "education"
  }
]'::jsonb;