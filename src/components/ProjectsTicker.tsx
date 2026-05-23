import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '@/contexts/ProjectsContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';

const ProjectsTicker: React.FC = () => {
  const { projects } = useProjects();
  const { t } = useLanguage();
  const { settings } = useSiteSettings();

  // Create enough copies for seamless infinite loop
  const tickerItems = useMemo(() => {
    if (projects.length === 0) return [];
    // Create 2 copies to ensure seamless looping
    return [...projects, ...projects];
  }, [projects]);

  if (projects.length === 0) return null;

  // Calculate animation duration based on project count
  const animationDuration = Math.max(30, projects.length * 8);

  return (
    <section className="py-12 bg-secondary/30 border-y border-border/50 overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-center">
          {t(settings.widgetTitles['featured-projects'])}
        </h2>
      </div>
      
      <div className="ticker-wrapper relative overflow-hidden">
        <div 
          className="ticker-track flex gap-8"
          style={{
            animation: `ticker-scroll ${animationDuration}s linear infinite`,
          }}
        >
          {tickerItems.map((project, index) => (
            <Link
              key={`${project.id}-${index}`}
              to={`/projects/${project.id}`}
              className="flex items-center gap-5 flex-shrink-0 group cursor-pointer"
            >
              <div className="w-[280px] h-[158px] md:w-[345px] md:h-[194px] lg:w-[400px] lg:h-[225px] rounded-xl overflow-hidden border border-border/50 flex-shrink-0 bg-secondary shadow-lg transition-transform duration-300 group-hover:scale-[1.02]">
                <img
                  src={project.image}
                  alt={t(project.title)}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="flex flex-col gap-2 min-w-[120px]">
                <span className="text-base md:text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                  {t(project.title)}
                </span>
                <span className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary font-mono w-fit">
                  {t(project.category)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes ticker-scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-100%);
          }
        }
        
        .ticker-wrapper:hover .ticker-track {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
};

export default ProjectsTicker;
