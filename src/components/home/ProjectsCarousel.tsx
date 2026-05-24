import React, { useState, useEffect } from 'react';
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
  const safeIndex = projects.length > 0 ? currentIndex % projects.length : 0;
  const currentProject = projects[safeIndex];
  const resolvedTitle = currentProject ? t(currentProject.title) : '';
  const resolvedDescription = currentProject ? t(currentProject.description) : '';
  const resolvedCategory = currentProject ? t(currentProject.category) : '';
  const actionLabel = t(settings.widgetTitles['view-full-project']);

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

  if (projects.length === 0) return null;

  const goToPrevious = () => {
    setIsAutoPlaying(false); // Pause auto-play when user interacts
    setCurrentIndex((prev) => (prev === 0 ? projects.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setIsAutoPlaying(false); // Pause auto-play when user interacts
    setCurrentIndex((prev) => (prev === projects.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="w-full">
      <div className="relative flex w-full flex-col overflow-hidden rounded-[2rem] border border-border/60 bg-gradient-to-br from-card via-card to-primary/5 p-4 shadow-[0_28px_90px_-45px_hsl(var(--primary)/0.45)] md:h-[34rem] md:p-6 lg:h-[36rem]">
        <div className="absolute -right-12 top-0 h-40 w-40 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute bottom-0 left-8 h-48 w-48 rounded-full bg-accent/15 blur-3xl" />

        <div className="relative z-10 grid flex-1 min-h-0 gap-6 lg:grid-cols-[1.15fr_0.85fr]" key={currentProject.id}>
          <Link
            to={`/projects/${currentProject.id}`}
            className="group relative block h-full overflow-hidden rounded-[1.75rem] border border-border/60 bg-background/60 shadow-2xl"
          >
            <div className="h-full min-h-[16rem]">
              <img
                src={currentProject.image}
                alt={resolvedTitle}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 md:p-8">
              <div className="space-y-2">
                <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  {resolvedCategory}
                </span>
                <h3 className="max-w-xl text-2xl font-bold text-foreground md:text-3xl">{resolvedTitle}</h3>
              </div>
              <span className="hidden items-center gap-2 rounded-full border border-border/60 bg-background/80 px-4 py-2 text-sm font-medium text-foreground md:inline-flex">
                {actionLabel} <ExternalLink className="h-4 w-4" />
              </span>
            </div>
          </Link>

          <div className="flex h-full min-h-0 flex-col justify-between gap-6 rounded-[1.75rem] border border-border/60 bg-background/80 p-5 md:p-6">
            <div className="min-h-0 space-y-5 overflow-y-auto pr-1 [scrollbar-gutter:stable]">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-secondary-foreground">
                  Featured Project
                </span>
                <span className="text-sm text-muted-foreground">
                  {safeIndex + 1} / {projects.length}
                </span>
              </div>

              <p className="text-muted-foreground leading-relaxed">{resolvedDescription}</p>

              <div className="space-y-3">
                <p className="text-sm font-semibold text-foreground/70">Tech Stack</p>
                <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto pr-1 [scrollbar-gutter:stable]">
                  {currentProject.technologies.slice(0, 8).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <Button asChild size="lg" className="w-full glow-effect">
              <Link to={`/projects/${currentProject.id}`}>
                {actionLabel} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative z-10 mt-6 flex items-center justify-between gap-4">
          <Button
            variant="outline"
            className="h-12 w-12 rounded-full border-border/60 bg-background/70 backdrop-blur-sm transition-all hover:border-primary/50 hover:bg-background"
            onClick={goToPrevious}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>

          <div className="flex flex-1 justify-center gap-3 overflow-x-auto py-1">
            {projects.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setIsAutoPlaying(false);
                  setCurrentIndex(index);
                }}
                className={`rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? 'h-3 w-10 bg-primary'
                    : 'h-2.5 w-2.5 bg-muted-foreground/30 hover:h-3 hover:w-3 hover:bg-muted-foreground/50'
                }`}
                title={`Go to project ${index + 1}`}
              />
            ))}
          </div>

          <Button
            variant="outline"
            size="icon"
            className="h-12 w-12 rounded-full border-border/60 bg-background/70 backdrop-blur-sm transition-all hover:border-primary/50 hover:bg-background"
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
