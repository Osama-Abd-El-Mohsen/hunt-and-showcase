import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '@/contexts/ProjectsContext';

const ProjectsTicker: React.FC = () => {
  const { projects } = useProjects();
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentWidth, setContentWidth] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      // Get width of single set of projects
      const singleSetWidth = contentRef.current.scrollWidth / 2;
      setContentWidth(singleSetWidth);
    }
  }, [projects]);

  if (projects.length === 0) return null;

  // Duplicate projects once for seamless loop
  const tickerItems = [...projects, ...projects];

  return (
    <div 
      ref={containerRef}
      className="w-full overflow-hidden bg-secondary/30 py-8 border-y border-border/50"
    >
      <div className="ticker-wrapper relative">
        <div 
          ref={contentRef}
          className="ticker-track flex gap-8"
          style={{
            animation: contentWidth > 0 ? `ticker-scroll ${Math.max(20, projects.length * 8)}s linear infinite` : 'none',
          }}
        >
          {tickerItems.map((project, index) => (
            <Link
              key={`${project.id}-${index}`}
              to={`/projects/${project.id}`}
              className="flex items-center gap-5 flex-shrink-0 group"
            >
              {/* Large project thumbnail - 691×388 aspect ratio (16:9 roughly) */}
              <div className="w-[280px] h-[158px] md:w-[345px] md:h-[194px] lg:w-[400px] lg:h-[225px] rounded-xl overflow-hidden border border-border/50 flex-shrink-0 bg-secondary shadow-lg">
                <img
                  src={project.image}
                  alt={`${project.title} project thumbnail`}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="flex flex-col gap-2 min-w-[120px]">
                <span className="text-base md:text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                  {project.title}
                </span>
                <span className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary font-mono w-fit">
                  {project.category}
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
            transform: translateX(-50%);
          }
        }
        
        .ticker-wrapper:hover .ticker-track {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};

export default ProjectsTicker;
