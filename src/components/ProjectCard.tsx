import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { Github, FileText } from 'lucide-react';
import { Project } from '@/contexts/ProjectsContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import LocalizedText from '@/components/LocalizedText';

interface ProjectCardProps {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const { t } = useLanguage();

  return (
    <div className="group card-elevated h-full overflow-hidden transition-all duration-300 hover:scale-[1.02] flex flex-col">
      <Link to={`/projects/${project.id}`} className="block relative h-48 overflow-hidden">
        <img
          src={project.image}
          alt={t(project.title)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
          decoding="async"
          fetchPriority="low"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </Link>

      <div className="p-6 flex flex-col flex-1 min-h-0">
        <Link to={`/projects/${project.id}`}>
          <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2 min-h-[3.5rem]">
            <LocalizedText value={project.title} showAiLabel={false} />
          </h3>
        </Link>

        <p className="text-muted-foreground text-sm mb-4 line-clamp-2 flex-1 min-h-[2.5rem]">
          <LocalizedText value={project.description} />
        </p>

        <div className="flex flex-wrap gap-2 mb-4 min-h-[3rem] content-start">
          <Badge variant={project.projectType === 'ML' ? 'default' : 'outline'} className="text-xs">
            {project.projectType === 'ML' ? '🤖 ML' : project.projectType === 'Data Analysis' ? '📊 DA' : '🧭 MEP'}
          </Badge>
          {project.projectType === 'ML' && project.subCategory && (
            <Badge variant="secondary" className="text-xs">
              {t(project.subCategory)}
            </Badge>
          )}
          {project.projectType === 'Data Analysis' && project.category && (
            <Badge variant="secondary" className="text-xs">
              {t(project.category)}
            </Badge>
          )}
          {project.technologies.slice(0, 2).map((tech) => (
            <Badge key={tech} variant="outline" className="text-xs font-mono">
              {tech}
            </Badge>
          ))}
          {project.technologies.length > 2 && (
            <Badge variant="outline" className="text-xs">
              +{project.technologies.length - 2}
            </Badge>
          )}
        </div>

        <div className="flex gap-2 pt-2 border-t border-border mt-auto">
          {project.github && (
            <Button
              variant="secondary"
              size="sm"
              className="flex-1 bg-secondary hover:bg-secondary/80"
              asChild
              onClick={(e) => e.stopPropagation()}
            >
              <a href={project.github} target="_blank" rel="noopener noreferrer">
                <Github className="mr-2 h-4 w-4" />
                Code
              </a>
            </Button>
          )}
          <Button size="sm" className="flex-1 glow-effect" asChild>
            <Link to={`/projects/${project.id}`}>
              <FileText className="mr-2 h-4 w-4" />
              View Report
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default memo(ProjectCard);
