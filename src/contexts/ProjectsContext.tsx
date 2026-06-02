import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseStub } from '@/integrations/supabase/client';

export interface ProjectEmbed {
  title?: string;
  url: string;
  type?: 'powerbi' | 'tableau' | 'iframe' | 'other';
  rawHtml?: string; // For Tableau embeds that require full HTML+script
  enabled?: boolean; // Toggle to show/hide embed
}

export interface ProjectSpecification {
  label: string;
  value: string;
  unit?: string;
  icon?: string;
}

export type ProjectSectionType = 'hero' | 'markdown' | 'embeds' | 'gallery' | 'steps' | 'beforeAfter';
export type ProjectType = 'ML' | 'Data Analysis' | 'MEP';

export interface ProjectStep {
  // Optional short title for the step
  title?: string;
  // Optional longer description
  description?: string;
  image: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  image: string;
  technologies: string[];
  link?: string;
  github?: string;
  category: string;
  subCategory?: string;
  projectType: ProjectType;
  steps?: ProjectStep[];
  modelDemoUrl?: string;
  markdownContent?: string;
  embeds?: ProjectEmbed[];
  gallery?: string[];
  beforeAfter?: { before: string; after: string };
  specifications?: ProjectSpecification[];
  sectionOrder?: ProjectSectionType[];
  displayOrder?: number;
}

interface ProjectsContextType {
  projects: Project[];
  loading: boolean;
  addProject: (project: Omit<Project, 'id'>) => Promise<void>;
  updateProject: (id: string, project: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  getProject: (id: string) => Project | undefined;
}

const ProjectsContext = createContext<ProjectsContextType | undefined>(undefined);

const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string');

const normalizeSpecification = (specification: unknown): ProjectSpecification | null => {
  if (!specification || typeof specification !== 'object') return null;

  const spec = specification as Record<string, unknown>;
  const label = typeof spec.label === 'string' ? spec.label.trim() : '';
  const value = typeof spec.value === 'string' ? spec.value.trim() : '';
  const unit = typeof spec.unit === 'string' ? spec.unit.trim() : '';
  const icon = typeof spec.icon === 'string' ? spec.icon.trim() : '';

  if (!label || !value) return null;

  return {
    label,
    value,
    unit: unit || undefined,
    icon: icon || undefined,
  };
};

const normalizeProject = (project: Partial<Project> & { id?: unknown }): Project => {
  const projectType = project.projectType;

  return {
    id: typeof project.id === 'string' ? project.id : '',
    title: typeof project.title === 'string' ? project.title : '',
    description: typeof project.description === 'string' ? project.description : '',
    image: typeof project.image === 'string' ? project.image : '',
    technologies: isStringArray(project.technologies) ? project.technologies : [],
    link: typeof project.link === 'string' ? project.link : undefined,
    github: typeof project.github === 'string' ? project.github : undefined,
    category: typeof project.category === 'string' ? project.category : '',
    subCategory: typeof project.subCategory === 'string' ? project.subCategory : undefined,
    projectType: projectType === 'ML' || projectType === 'Data Analysis' || projectType === 'MEP' ? projectType : 'ML',
    steps: Array.isArray(project.steps) ? project.steps.filter((step): step is ProjectStep => Boolean(step) && typeof step === 'object' && typeof step.image === 'string') : [],
    modelDemoUrl: typeof project.modelDemoUrl === 'string' ? project.modelDemoUrl : undefined,
    markdownContent: typeof project.markdownContent === 'string' ? project.markdownContent : undefined,
    embeds: Array.isArray(project.embeds) ? project.embeds.filter((embed): embed is ProjectEmbed => Boolean(embed) && typeof embed === 'object' && typeof embed.url === 'string') : [],
    gallery: isStringArray(project.gallery) ? project.gallery : [],
    specifications: Array.isArray(project.specifications)
      ? project.specifications.map(normalizeSpecification).filter((spec): spec is ProjectSpecification => Boolean(spec))
      : [],
    beforeAfter:
      project.beforeAfter &&
      typeof project.beforeAfter === 'object' &&
      typeof project.beforeAfter.before === 'string' &&
      typeof project.beforeAfter.after === 'string'
        ? project.beforeAfter
        : undefined,
    sectionOrder: Array.isArray(project.sectionOrder)
      ? project.sectionOrder.filter((section): section is ProjectSectionType =>
          section === 'hero' || section === 'markdown' || section === 'embeds' || section === 'gallery' || section === 'steps' || section === 'beforeAfter'
        )
      : ['hero', 'markdown', 'embeds', 'gallery'],
    displayOrder: typeof project.displayOrder === 'number' && Number.isFinite(project.displayOrder) ? project.displayOrder : 0,
  };
};

// Helpers to convert between DB row and Project types
function rowToProject(row: Record<string, unknown>): Project {
  return normalizeProject({
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    image: row.image as string,
    technologies: (row.technologies as string[]) ?? [],
    link: row.link as string | undefined,
    github: row.github as string | undefined,
    category: row.category as string,
    subCategory: row.sub_category as string | undefined,
    projectType: (row.project_type as ProjectType) || 'ML',
    modelDemoUrl: row.model_demo_url as string | undefined,
    markdownContent: row.markdown_content as string | undefined,
    embeds: row.embeds as ProjectEmbed[] | undefined,
    gallery: (row.gallery as string[]) ?? [],
    specifications: (row.project_specifications as ProjectSpecification[]) ?? [],
    steps: (row.steps as ProjectStep[]) ?? [],
    beforeAfter: row.before_after as { before: string; after: string } | undefined,
    sectionOrder: (row.section_order as ProjectSectionType[]) ?? ['hero', 'markdown', 'embeds', 'gallery'],
    displayOrder: (row.display_order as number) ?? 0,
  });
}

function projectToRow(project: Omit<Project, 'id'>): Record<string, unknown> {
  return {
    title: project.title,
    description: project.description,
    image: project.image,
    technologies: project.technologies,
    link: project.link ?? null,
    github: project.github ?? null,
    category: project.category,
    sub_category: project.subCategory ?? null,
    project_type: project.projectType || 'ML',
    model_demo_url: project.modelDemoUrl ?? null,
    markdown_content: project.markdownContent ?? null,
    embeds: project.embeds ?? [],
    steps: project.steps ?? [],
    gallery: project.gallery ?? [],
    project_specifications: project.specifications ?? [],
    before_after: project.beforeAfter ?? null,
    section_order: project.sectionOrder ?? ['hero', 'markdown', 'embeds', 'gallery'],
    display_order: project.displayOrder ?? 0,
  };
}

export const ProjectsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch projects from Supabase
  const fetchProjects = useCallback(async () => {
    if (isSupabaseStub) {
      try {
        const raw = localStorage.getItem('local_projects');
        const parsed = raw ? JSON.parse(raw) : [];
        setProjects(Array.isArray(parsed) ? parsed.map(item => normalizeProject(item as Partial<Project> & { id?: unknown })) : []);
      } catch (err) {
        console.warn('Failed to load local projects from storage', err);
        setProjects([]);
      }
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching projects:', error);
    } else {
      const rows = data ?? [];

      // If all display_order values are identical (common after adding the column),
      // initialize them based on the current sorted list so reordering works reliably.
      const allSameOrder = rows.length > 1 && rows.every(r => ((r as any).display_order ?? 0) === ((rows[0] as any).display_order ?? 0));
      if (allSameOrder) {
        await Promise.all(
          rows.map((r, i) =>
            supabase.from('projects').update({ display_order: i }).eq('id', (r as any).id)
          )
        );
      }

      setProjects(rows.map(rowToProject));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Subscribe to realtime changes
  useEffect(() => {
    if (isSupabaseStub) return;

    const channel = supabase
      .channel('projects_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'projects' },
        () => {
          // Refetch on any change to keep state in sync
          fetchProjects();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchProjects]);

  const addProject = async (project: Omit<Project, 'id'>) => {
    if (isSupabaseStub) {
      // Local stub behavior: persist to localStorage so dev-added projects survive reloads
      const id = `local-${Date.now()}`;
      const newProject = normalizeProject({ id, ...project });
      setProjects(prev => {
        const next = [...prev, { ...newProject, displayOrder: prev.length }];
        try { localStorage.setItem('local_projects', JSON.stringify(next)); } catch (e) { /* ignore */ }
        return next;
      });
      return;
    }
    // Ensure new project gets a display_order at the end of the list
    const row = projectToRow({ ...project, displayOrder: projects.length });
    const { data, error } = await supabase.from('projects').insert([row]).select();
    if (error) {
      console.error('Error adding project:', error);
      throw error;
    }
    // Refresh local cache after insert
    await fetchProjects();
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    if (isSupabaseStub) {
      // Local stub: apply update to in-memory state and persist
      setProjects(prev => {
        const next = prev.map(p => p.id === id ? normalizeProject({ ...p, ...updates, id: p.id }) : p);
        try { localStorage.setItem('local_projects', JSON.stringify(next)); } catch (e) { /* ignore */ }
        return next;
      });
      return;
    }
    // Convert partial Project to partial row
    const row: Record<string, unknown> = {};
    if (updates.title !== undefined) row.title = updates.title;
    if (updates.description !== undefined) row.description = updates.description;
    if (updates.image !== undefined) row.image = updates.image;
    if (updates.technologies !== undefined) row.technologies = updates.technologies;
    if (updates.link !== undefined) row.link = updates.link ?? null;
    if (updates.github !== undefined) row.github = updates.github ?? null;
    if (updates.category !== undefined) row.category = updates.category;
    if (updates.subCategory !== undefined) row.sub_category = updates.subCategory ?? null;
    if (updates.projectType !== undefined) row.project_type = updates.projectType;
    if (updates.modelDemoUrl !== undefined) row.model_demo_url = updates.modelDemoUrl ?? null;
    if (updates.markdownContent !== undefined) row.markdown_content = updates.markdownContent ?? null;
    if (updates.embeds !== undefined) row.embeds = updates.embeds ?? [];
    if (updates.steps !== undefined) row.steps = updates.steps ?? [];
    if (updates.gallery !== undefined) row.gallery = updates.gallery ?? [];
    if (updates.specifications !== undefined) row.project_specifications = updates.specifications ?? [];
    if (updates.beforeAfter !== undefined) row.before_after = updates.beforeAfter ?? null;
    if (updates.sectionOrder !== undefined) row.section_order = updates.sectionOrder;
    if (updates.displayOrder !== undefined) row.display_order = updates.displayOrder;

    const { error } = await supabase.from('projects').update(row).eq('id', id);
    if (error) {
      console.error('Error updating project:', error);
      throw error;
    }
    // Refresh local cache after update
    await fetchProjects();
  };

  const deleteProject = async (id: string) => {
    if (isSupabaseStub) {
      setProjects(prev => {
        const next = prev.filter(p => p.id !== id);
        try { localStorage.setItem('local_projects', JSON.stringify(next)); } catch (e) { /* ignore */ }
        return next;
      });
      return;
    }

    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) {
      console.error('Error deleting project:', error);
    }
    // Refresh local cache after delete
    await fetchProjects();
  };

  const getProject = (id: string) => {
    return projects.find(p => p.id === id);
  };

  return (
    <ProjectsContext.Provider value={{ projects, loading, addProject, updateProject, deleteProject, getProject }}>
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectsContext);
  if (!context) throw new Error('useProjects must be used within ProjectsProvider');
  return context;
};
