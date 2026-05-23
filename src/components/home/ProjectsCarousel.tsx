import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProjects } from '@/contexts/ProjectsContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';

const ProjectsCarousel: React.FC = () => {
  const { projects } = useProjects();
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Auto-slide functionality
  useEffect(() => {
    if (projects.length <= 1 || !isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev === projects.length - 1 ? 0 : prev + 1));
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [projects.length, isAutoPlaying]);

  // Resume auto-play after user inactivity
  useEffect(() => {
    if (isAutoPlaying) return;

    const timeout = setTimeout(() => {
      setIsAutoPlaying(true);
    }, 10000); // Resume after 10 seconds of inactivity

    return () => clearTimeout(timeout);
  }, [isAutoPlaying]);

  // Return early AFTER all hooks
  if (projects.length === 0) return null;

  const goToPrevious = () => {
    setIsAutoPlaying(false); // Pause auto-play when user interacts
    setCurrentIndex((prev) => (prev === 0 ? projects.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setIsAutoPlaying(false); // Pause auto-play when user interacts
    setCurrentIndex((prev) => (prev === projects.length - 1 ? 0 : prev + 1));
  };

  const currentProject = projects[currentIndex];
  const resolvedTitle = useMemo(() => t(currentProject.title), [currentProject.title, t]);
  const resolvedDescription = useMemo(() => t(currentProject.description), [currentProject.description, t]);
  const resolvedCategory = useMemo(() => t(currentProject.category), [currentProject.category, t]);
  const actionLabel = useMemo(() => t(settings.widgetTitles['view-full-project']), [settings.widgetTitles, t]);

  return (
    <div className="w-full">
        <div className="relative w-full">
          {/* Project Card - Enhanced Layout */}
          <div className="grid lg:grid-cols-3 gap-8 items-center mb-12" key={currentProject.id}>
            {/* Image Section */}
            <div className="lg:col-span-2">
              <Link 
                to={`/projects/${currentProject.id}`}
                className="relative rounded-3xl overflow-hidden card-elevated group cursor-pointer block shadow-2xl"
              >
                <div className="aspect-video">
                  <img
                    src={currentProject.image}
                    alt={resolvedTitle}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                  <span className="text-foreground font-semibold flex items-center gap-2 text-lg">
                    {actionLabel} <ExternalLink className="h-5 w-5" />
                  </span>
                </div>
              </Link>
            </div>

            {/* Info Section */}
            <div className="space-y-6 lg:col-span-1">
              <div>
                <span className="inline-block px-4 py-2 rounded-full bg-primary/20 text-primary text-xs font-bold tracking-widest uppercase">
                  {resolvedCategory}
                </span>
              </div>
              <div>
                <h3 className="text-3xl font-bold mb-3">{resolvedTitle}</h3>
                <p className="text-muted-foreground leading-relaxed">{resolvedDescription}</p>
              </div>
              
              <div className="space-y-3">
                <p className="text-sm font-semibold text-foreground/70">Tech Stack</p>
                <div className="flex flex-wrap gap-2">
                  {currentProject.technologies.slice(0, 6).map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 text-xs font-medium rounded-full bg-gradient-to-r from-primary/10 to-accent/10 text-primary border border-primary/20 hover:border-primary/50 transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <Button asChild size="lg" className="w-full glow-effect">
                <Link to={`/projects/${currentProject.id}`}>
                  {actionLabel} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              className="rounded-full h-12 w-12 bg-background/50 backdrop-blur-sm hover:bg-background hover:border-primary/50 transition-all"
              onClick={goToPrevious}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>

            {/* Dots Navigation */}
            <div className="flex justify-center gap-3">
              {projects.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setCurrentIndex(index);
                  }}
                  className={`transition-all duration-300 rounded-full ${
                    index === currentIndex
                      ? 'bg-primary h-3 w-8'
                      : 'bg-muted-foreground/30 h-2 w-2 hover:bg-muted-foreground/50 hover:h-2.5 hover:w-2.5'
                  }`}
                  title={`Go to project ${index + 1}`}
                />
              ))}
            </div>

            <Button
              variant="outline"
              size="icon"
              className="rounded-full h-12 w-12 bg-background/50 backdrop-blur-sm hover:bg-background hover:border-primary/50 transition-all"
              onClick={goToNext}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
    </div>
  );
};

export default ProjectsCarousel;
