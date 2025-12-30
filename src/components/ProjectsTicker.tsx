import React from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '@/contexts/ProjectsContext';

const ProjectsTicker: React.FC = () => {
  const { projects } = useProjects();

  if (projects.length === 0) return null;

  // Duplicate projects for seamless infinite scroll
  const tickerItems = [...projects, ...projects, ...projects];

  return (
    <div className="w-full overflow-hidden bg-secondary/30 py-6 border-y border-border/50">
      <div className="ticker-container">
        <div className="ticker-content flex gap-10 animate-ticker">
          {tickerItems.map((project, index) => (
            <Link
              key={`${project.id}-${index}`}
              to={`/projects/${project.id}`}
              className="flex items-center gap-4 whitespace-nowrap group"
            >
              {/* Project thumbnail (roughly 16:9 like 691×388) */}
              <div className="w-56 h-32 md:w-72 md:h-40 rounded-xl overflow-hidden border border-border/50 flex-shrink-0 bg-secondary">
                <img
                  src={project.image}
                  alt={`${project.title} project thumbnail`}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  {project.title}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-mono w-fit">
                  {project.category}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectsTicker;
