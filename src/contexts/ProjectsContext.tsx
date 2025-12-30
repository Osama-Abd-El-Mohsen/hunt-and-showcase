import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ProjectEmbed {
  title?: string;
  url: string;
  type?: 'powerbi' | 'tableau' | 'iframe' | 'other';
}

export type ProjectSectionType = 'hero' | 'markdown' | 'embeds' | 'gallery';

export interface Project {
  id: string;
  title: string;
  description: string;
  image: string;
  technologies: string[];
  link?: string;
  github?: string;
  category: string;
  markdownContent?: string;
  embeds?: ProjectEmbed[];
  gallery?: string[];
  sectionOrder?: ProjectSectionType[];
}

interface ProjectsContextType {
  projects: Project[];
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  getProject: (id: string) => Project | undefined;
}

const defaultProjects: Project[] = [
  {
    id: '1',
    title: 'Sales Analytics Dashboard',
    description: 'Interactive dashboard analyzing sales trends, customer behavior, and revenue forecasting using Python and Tableau.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
    technologies: ['Python', 'Tableau', 'SQL', 'Pandas'],
    category: 'Business Intelligence',
    sectionOrder: ['hero', 'markdown', 'embeds', 'gallery'],
    markdownContent: `## Overview
This project analyzes sales data to uncover trends and provide actionable insights for business growth.

### Key Features
- Real-time sales tracking
- Customer segmentation analysis
- Revenue forecasting models
- Interactive visualizations

### Technologies Used
- **Python** for data processing
- **Tableau** for visualization
- **SQL** for data querying`,
  },
  {
    id: '2',
    title: 'Customer Segmentation Model',
    description: 'Machine learning model for customer segmentation using K-means clustering to optimize marketing strategies.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
    technologies: ['Python', 'Scikit-learn', 'Matplotlib', 'Jupyter'],
    category: 'Machine Learning',
  },
  {
    id: '3',
    title: 'Real-time Data Pipeline',
    description: 'ETL pipeline processing millions of records daily for real-time analytics and reporting.',
    image: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=800',
    technologies: ['Apache Spark', 'Airflow', 'PostgreSQL', 'Docker'],
    category: 'Data Engineering',
  },
];

const ProjectsContext = createContext<ProjectsContextType | undefined>(undefined);

export const ProjectsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem('portfolio-projects');
      return saved ? (JSON.parse(saved) as Project[]) : defaultProjects;
    } catch {
      return defaultProjects;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('portfolio-projects', JSON.stringify(projects));
    } catch {
      // If storage is blocked (private mode / strict settings), just keep state in memory.
    }
  }, [projects]);

  // Keep multiple tabs in sync (same browser)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'portfolio-projects') return;
      if (!e.newValue) return;
      try {
        setProjects(JSON.parse(e.newValue) as Project[]);
      } catch {
        // ignore
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addProject = (project: Omit<Project, 'id'>) => {
    const newProject: Project = {
      ...project,
      id: Date.now().toString(),
    };
    setProjects(prev => [...prev, newProject]);
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const getProject = (id: string) => {
    return projects.find(p => p.id === id);
  };

  return (
    <ProjectsContext.Provider value={{ projects, addProject, updateProject, deleteProject, getProject }}>
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectsContext);
  if (!context) throw new Error('useProjects must be used within ProjectsProvider');
  return context;
};
