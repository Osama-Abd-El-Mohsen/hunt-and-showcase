-- Projects table (stores all portfolio projects)
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  technologies TEXT[] NOT NULL DEFAULT '{}',
  category TEXT NOT NULL,
  link TEXT,
  github TEXT,
  markdown_content TEXT,
  embeds JSONB DEFAULT '[]',
  gallery TEXT[] DEFAULT '{}',
  section_order TEXT[] DEFAULT ARRAY['hero', 'markdown', 'embeds', 'gallery'],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Site settings (single row)
CREATE TABLE public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_name TEXT NOT NULL DEFAULT '',
  logo_url TEXT DEFAULT '',
  admin_password TEXT NOT NULL DEFAULT '!IamThuHunter!',
  project_categories TEXT[] NOT NULL DEFAULT ARRAY['Business Intelligence', 'Machine Learning', 'Data Engineering'],
  contact_email TEXT DEFAULT '',
  contact_phone TEXT DEFAULT '',
  contact_location TEXT DEFAULT '',
  contact_linkedin TEXT DEFAULT '',
  contact_github TEXT DEFAULT '',
  contact_twitter TEXT DEFAULT '',
  about_tagline TEXT DEFAULT 'About Me',
  about_title TEXT DEFAULT '',
  about_description TEXT DEFAULT '',
  about_long_description TEXT DEFAULT '',
  about_experience TEXT DEFAULT '',
  about_image_url TEXT DEFAULT '',
  home_tagline TEXT DEFAULT '',
  home_description TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-update timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER projects_set_updated_at
BEFORE UPDATE ON public.projects
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER site_settings_set_updated_at
BEFORE UPDATE ON public.site_settings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Public read for visitors
CREATE POLICY "Anyone can read projects" ON public.projects
FOR SELECT USING (true);

CREATE POLICY "Anyone can read site_settings" ON public.site_settings
FOR SELECT USING (true);

-- Admin writes (we handle password check in code)
CREATE POLICY "Anyone can insert projects" ON public.projects
FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update projects" ON public.projects
FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete projects" ON public.projects
FOR DELETE USING (true);

CREATE POLICY "Anyone can insert site_settings" ON public.site_settings
FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update site_settings" ON public.site_settings
FOR UPDATE USING (true);

-- Enable realtime for projects so visitors see updates instantly
ALTER PUBLICATION supabase_realtime ADD TABLE public.projects;