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
        <div className="ticker-content flex gap-8 animate-ticker">
          {tickerItems.map((project, index) => (
            <Link
              key={`${project.id}-${index}`}
              to={`/projects/${project.id}`}
              className="flex items-center gap-3 whitespace-nowrap group"
            >
              {/* Project thumbnail */}
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-lg overflow-hidden border border-border/50 flex-shrink-0">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                {project.title}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-mono">
                {project.category}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectsTicker;
