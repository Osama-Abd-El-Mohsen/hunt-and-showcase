import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Github, ExternalLink, FileText, Linkedin, Twitter, Mail, Copy, Check, X, ZoomIn } from 'lucide-react';
import { useProjects, ProjectSectionType } from '@/contexts/ProjectsContext';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import GallerySlideshow from '@/components/GallerySlideshow';
import ProjectSpecifications from '@/components/ProjectSpecifications';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';

const TRUSTED_EMBED_SCRIPT_HOSTS = ['tableau.com', 'public.tableau.com', 'tableauusercontent.com'];

const sanitizeEmbedHtml = (rawHtml: string, allowScripts: boolean) => {
  const parser = new DOMParser();
  const document = parser.parseFromString(rawHtml, 'text/html');

  document.querySelectorAll('script').forEach(script => {
    const src = script.getAttribute('src');

    if (!allowScripts) {
      script.remove();
      return;
    }

    if (src && !TRUSTED_EMBED_SCRIPT_HOSTS.some(host => src.includes(host))) {
      script.remove();
    }
  });

  document.querySelectorAll('*').forEach(element => {
    Array.from(element.attributes).forEach(attribute => {
      const attributeName = attribute.name.toLowerCase();
      const attributeValue = attribute.value.trim();

      if (attributeName.startsWith('on')) {
        element.removeAttribute(attribute.name);
      }

      if (
        (attributeName === 'href' || attributeName === 'src' || attributeName === 'xlink:href') &&
        /^javascript:/i.test(attributeValue)
      ) {
        element.removeAttribute(attribute.name);
      }
    });
  });

  return document.body.innerHTML;
};

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projects, loading } = useProjects();
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const [copied, setCopied] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [zoomImage, setZoomImage] = useState<{ src: string; alt: string } | null>(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [zoomPan, setZoomPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [panOrigin, setPanOrigin] = useState({ x: 0, y: 0 });
  const stepNavLockRef = useRef<number | null>(null);
  const stepNavUnlockTimerRef = useRef<number | null>(null);

  const project = projects.find(p => p.id === id);
  const projectTitle = project ? t(project.title) : '';
  const projectDescription = project ? t(project.description) : '';
  const projectMarkdown = project ? t(project.markdownContent) : '';
  const hasSteps = !!project?.steps?.length;
  const showFloatingStepsNav = project?.projectType === 'MEP' && hasSteps;
  const baseSectionOrder = useMemo<ProjectSectionType[]>(
    () => project?.sectionOrder || ['hero', 'markdown', 'embeds', 'gallery'],
    [project?.sectionOrder]
  );
  const sectionOrder = useMemo<ProjectSectionType[]>(
    () => baseSectionOrder.filter(section => section !== 'beforeAfter'),
    [baseSectionOrder]
  );
  const heroMedia = useMemo(() => {
    if (!project) return [];

    return project.gallery && project.gallery.length > 0
      ? [project.image, ...project.gallery.filter((img) => img !== project.image)]
      : [project.image];
  }, [project]);

  const currentStep = project?.steps?.[activeStepIndex];

  const jumpToStep = (idx: number) => {
    setActiveStepIndex(idx);
    stepNavLockRef.current = idx;

    if (stepNavUnlockTimerRef.current) {
      window.clearTimeout(stepNavUnlockTimerRef.current);
    }

    stepNavUnlockTimerRef.current = window.setTimeout(() => {
      if (stepNavLockRef.current === idx) {
        stepNavLockRef.current = null;
      }
    }, 700);

    document.getElementById(`step-${idx + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    if (!project || !showFloatingStepsNav || !project.steps?.length) return;

    const observer = new IntersectionObserver(
      entries => {
        const visibleEntry = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visibleEntry) {
          return;
        }

        const indexAttr = visibleEntry.target.getAttribute('data-step-index');
        if (!indexAttr) {
          return;
        }

        const nextIndex = Number(indexAttr);
        if (!Number.isNaN(nextIndex)) {
          if (stepNavLockRef.current !== null && stepNavLockRef.current !== nextIndex) {
            return;
          }

          setActiveStepIndex(nextIndex);
        }
      },
      { threshold: [0.25, 0.5, 0.75], rootMargin: '-15% 0px -50% 0px' }
    );

    const elements = project.steps
      .map((_, idx) => document.getElementById(`step-${idx + 1}`))
      .filter((el): el is HTMLElement => !!el);

    elements.forEach((el, idx) => {
      el.setAttribute('data-step-index', String(idx));
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [project, showFloatingStepsNav]);

  useEffect(() => {
    return () => {
      if (stepNavUnlockTimerRef.current) {
        window.clearTimeout(stepNavUnlockTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isPanning) return;

    const handlePointerMove = (e: PointerEvent) => {
      setZoomPan({
        x: panOrigin.x + (e.clientX - panStart.x),
        y: panOrigin.y + (e.clientY - panStart.y),
      });
    };

    const handlePointerUp = () => {
      setIsPanning(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isPanning, panOrigin, panStart]);

  useEffect(() => {
    if (zoomScale <= 1) {
      setZoomPan({ x: 0, y: 0 });
    }
  }, [zoomScale]);

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center text-muted-foreground">{t('Loading project...')}</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">{t('Project Not Found')}</h1>
          <Button onClick={() => navigate('/projects')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('Back to Projects')}
          </Button>
        </div>
      </div>
    );
  }

  // Helper to get embed URL with proper formatting
  const getEmbedUrl = (url: string, type?: string): string => {
    // For Power BI
    if (url.includes('powerbi.com') || type === 'powerbi') {
      return url;
    }
    // For Tableau
    if (url.includes('tableau.com') || type === 'tableau') {
      return url;
    }
    // Generic iframe
    return url;
  };

  // Section components
  const TableauEmbed: React.FC<{ rawHtml: string }> = ({ rawHtml }) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const safeHtml = sanitizeEmbedHtml(rawHtml, true);

      if (containerRef.current && safeHtml) {
        // Clear previous content
        containerRef.current.innerHTML = '';

        // Create a temporary div to parse the HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = safeHtml;

        // Move all children to the container
        while (tempDiv.firstChild) {
          containerRef.current.appendChild(tempDiv.firstChild);
        }

        // Execute scripts
        const scripts = containerRef.current.querySelectorAll('script');
        scripts.forEach(script => {
          const newScript = document.createElement('script');
          if (script.src) {
            newScript.src = script.src;
          } else {
            newScript.textContent = script.textContent;
          }
          script.parentNode?.replaceChild(newScript, script);
        });
      }
    }, [rawHtml]);

    return <div ref={containerRef} className="w-full" style={{ minHeight: '600px' }} />;
  };

  const renderHeroSection = () => {
    const projectUrl = `${window.location.origin}/projects/${project.id}`;
    const shareOnSocial = (platform: string) => {
      const title = encodeURIComponent(projectTitle);
      const description = encodeURIComponent(projectDescription);
      const url = encodeURIComponent(projectUrl);

      const shareLinks: { [key: string]: string } = {
        linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
        twitter: `https://twitter.com/intent/tweet?text=${title}&url=${url}`,
        email: `mailto:?subject=${title}&body=${description}%0A%0A${url}`,
      };

      if (shareLinks[platform]) {
        window.open(shareLinks[platform], '_blank', 'width=500,height=500');
      }
    };

    const copyLink = () => {
      navigator.clipboard.writeText(projectUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    return (
      <>
      <div key="hero" className="mb-8 overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-background via-background to-secondary/10 shadow-[0_24px_60px_rgba(0,0,0,0.08)]">
        <div className="grid items-start gap-0 lg:grid-cols-2">
          <div className="self-start border-b border-border/60 bg-background/70 p-3 sm:p-4 lg:border-b-0 lg:border-r lg:p-4 xl:p-5">
            <GallerySlideshow images={heroMedia} projectTitle={project.title} />
          </div>

          <div className="flex flex-col gap-5 p-4 sm:p-5 lg:p-6 xl:p-7">
            <div className="space-y-4">
              <Badge variant="secondary" className="w-fit">
                {t(project.category)}
              </Badge>
              <div className="space-y-3">
                <h1 className="max-w-2xl text-3xl md:text-[2.6rem] font-bold tracking-tight leading-tight">{projectTitle}</h1>
                <p className="max-w-2xl text-muted-foreground leading-relaxed">{projectDescription}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-border/60 bg-card/70 p-4 sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground mb-3">Tech Stack</p>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map(tech => (
                  <Badge key={tech} variant="outline" className="px-3 py-1 text-xs border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 transition-colors">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {project.github && (
                <Button variant="secondary" className="bg-secondary hover:bg-secondary/80" asChild>
                  <a href={project.github} target="_blank" rel="noopener noreferrer">
                    <Github className="mr-2 h-4 w-4" />
                    {t(settings.widgetTitles['code'])}
                  </a>
                </Button>
              )}
              {project.link && (
                <Button className="glow-effect" asChild>
                  <a href={project.link} target="_blank" rel="noopener noreferrer">
                    <FileText className="mr-2 h-4 w-4" />
                    {t(settings.widgetTitles['view-report'])}
                  </a>
                </Button>
              )}
            </div>

            <div className="pt-4 border-t border-border/30">
              <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Share Project</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => shareOnSocial('linkedin')}
                  className="gap-2 border-primary/20 hover:bg-primary/10"
                >
                  <Linkedin className="h-4 w-4" />
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => shareOnSocial('twitter')}
                  className="gap-2 border-primary/20 hover:bg-primary/10"
                >
                  <Twitter className="h-4 w-4" />
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => shareOnSocial('email')}
                  className="gap-2 border-primary/20 hover:bg-primary/10"
                >
                  <Mail className="h-4 w-4" />
                  Email
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyLink}
                  className="gap-2 border-primary/20 hover:bg-primary/10"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : 'Copy Link'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {project.specifications && project.specifications.length > 0 && (
        <div className="mb-10">
          <ProjectSpecifications specifications={project.specifications} compact />
        </div>
        )}
        </>
    );
  };

  const renderMarkdownSection = () => {
    if (!projectMarkdown) return null;
    return (
      <section key="markdown" className="mb-12">
        <h2 className="text-2xl font-bold mb-6">{t(settings.widgetTitles['project-details'])}</h2>
        <div className="card-elevated p-8 prose prose-invert max-w-none">
          <ReactMarkdown
            components={{
              h1: ({ children }) => <h1 className="text-2xl font-bold mb-4 text-foreground">{children}</h1>,
              h2: ({ children }) => <h2 className="text-xl font-bold mb-3 text-foreground">{children}</h2>,
              h3: ({ children }) => <h3 className="text-lg font-semibold mb-2 text-foreground">{children}</h3>,
              p: ({ children }) => <p className="text-muted-foreground mb-4">{children}</p>,
              ul: ({ children }) => <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal list-inside text-muted-foreground mb-4 space-y-1">{children}</ol>,
              li: ({ children }) => <li className="text-muted-foreground">{children}</li>,
              code: ({ children }) => <code className="px-2 py-1 rounded bg-secondary text-primary font-mono text-sm">{children}</code>,
              pre: ({ children }) => <pre className="p-4 rounded-lg bg-secondary overflow-x-auto mb-4">{children}</pre>,
              blockquote: ({ children }) => <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground mb-4">{children}</blockquote>,
              a: ({ href, children }) => <a href={href} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">{children}</a>,
            }}
          >
            {projectMarkdown}
          </ReactMarkdown>
        </div>
      </section>
    );
  };

  const renderEmbedsSection = () => {
    if (!project.embeds || project.embeds.length === 0) return null;
    
    // Filter only enabled embeds (default to enabled if not specified)
    const enabledEmbeds = project.embeds.filter(embed => embed.enabled !== false);
    if (enabledEmbeds.length === 0) return null;
    
    return (
      <section key="embeds" className="mb-12">
        <h2 className="text-2xl font-bold mb-6">{t(settings.widgetTitles['dashboard-reports'])}</h2>
        <div className="space-y-8">
          {enabledEmbeds.map((embed, index) => (
            <div key={index} className="card-elevated overflow-hidden">
              {embed.title && (
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-semibold">{embed.title}</h3>
                  {embed.url && (
                    <a 
                      href={embed.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline text-sm flex items-center gap-1"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open in new tab
                    </a>
                  )}
                </div>
              )}
              <div className="relative" style={{ minHeight: '400px' }}>
                {embed.rawHtml ? (
                  // For Tableau or other HTML+script embeds, render with script execution
                  embed.type === 'tableau' ?
                    <TableauEmbed rawHtml={embed.rawHtml} /> :
                    <div
                      className="w-full"
                      style={{ minHeight: '600px' }}
                      dangerouslySetInnerHTML={{ __html: sanitizeEmbedHtml(embed.rawHtml, false) }}
                    />
                ) : (
                  // Standard iframe embed (Power BI, etc.)
                  <div className="aspect-video">
                    <iframe
                      src={getEmbedUrl(embed.url, embed.type)}
                      title={embed.title || `Embed ${index + 1}`}
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  const renderGallerySection = () => {
    return null;
  };

  const renderStepsSection = () => {
    if (!project.steps || project.steps.length === 0) return null;
    const containsArabic = (s?: string) => {
      if (!s) return false;
      return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(s);
    };

    return (
      <section key="steps" className="mb-12 scroll-mt-28">
        <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold">{t(settings.widgetTitles['project-steps'])}</h2>
            <p className="text-sm text-muted-foreground mt-1">Chronological execution details, organized for fast scanning.</p>
          </div>
          <div className="rounded-full border border-border/70 bg-secondary/10 px-3 py-1.5 text-xs font-medium text-muted-foreground">
            {project.steps.length} steps
          </div>
        </div>
        <div className="space-y-6">
          {project.steps.map((step, idx) => (
            (() => {
              const stepTitle = t(step.title);
              const stepDescription = t(step.description);
              const stepIsRTL = containsArabic(stepTitle) || containsArabic(stepDescription);

              return (
            <div
              key={idx}
              id={`step-${idx + 1}`}
              className="card-elevated overflow-hidden hover:shadow-lg transition-shadow duration-300"
              style={{ contentVisibility: 'auto', containIntrinsicSize: '720px 560px' }}
            >
              {/* Step Header */}
              <div className="p-4 sm:p-6 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent flex items-center gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground text-lg font-bold shadow-md">
                    {idx + 1}
                  </div>
                </div>
                <div className={`flex-1 min-w-0 ${stepIsRTL ? 'text-right' : 'text-left'}`} dir={stepIsRTL ? 'rtl' : 'ltr'}>
                  {stepTitle && (
                    <h3 className="text-lg font-semibold truncate">{stepTitle}</h3>
                  )}
                  {stepTitle && stepDescription && (
                    <p className="text-sm text-muted-foreground line-clamp-1">Step {idx + 1} of {project.steps.length}</p>
                  )}
                </div>
              </div>

              {/* Step Content */}
              <div className="p-4 sm:p-6 md:grid md:grid-cols-[1.12fr_0.88fr] md:gap-6 md:items-start">
                {/* Image */}
                {step.image ? (
                  <div className={`w-full mx-auto rounded-xl overflow-hidden bg-muted group relative min-h-[280px] md:min-h-[360px] ${stepIsRTL ? 'md:order-1' : 'md:order-2'}`}>
                    <img 
                      src={step.image} 
                      alt={stepTitle || stepDescription || `Step ${idx + 1}`} 
                      className="w-full h-full object-cover cursor-zoom-in" 
                      loading="lazy"
                      decoding="async"
                      onClick={() => {
                        setZoomImage({ src: step.image, alt: stepTitle || stepDescription || `Step ${idx + 1}` });
                        setZoomScale(1);
                        setZoomPan({ x: 0, y: 0 });
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setZoomImage({ src: step.image, alt: stepTitle || stepDescription || `Step ${idx + 1}` });
                        setZoomScale(1);
                        setZoomPan({ x: 0, y: 0 });
                      }}
                      className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/20 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <div className="bg-background/80 backdrop-blur-md text-foreground rounded-full px-4 py-2 flex items-center gap-2 shadow-lg transform scale-95 group-hover:scale-100 transition-transform">
                        <ZoomIn className="w-4 h-4" />
                        <span className="text-sm font-medium">Tap to zoom</span>
                      </div>
                    </button>
                  </div>
                ) : null}

                {/* Description */}
                {(stepTitle || stepDescription) ? (
                  <div
                    className={`leading-relaxed text-muted-foreground ${stepIsRTL ? 'md:order-2 md:text-right' : 'md:order-1 md:text-left'} ${!stepTitle ? 'mt-0' : 'mt-3 md:mt-0'}`}
                    dir={stepIsRTL ? 'rtl' : 'ltr'}
                  >
                    {stepTitle ? <h3 className="text-lg font-semibold text-foreground mb-2">{stepTitle}</h3> : null}
                    <p>{stepDescription}</p>
                  </div>
                ) : null}
              </div>

              {/* Step Progress Indicator */}
              {idx < project.steps.length - 1 && (
                <div className="px-4 sm:px-6 pb-4 flex justify-center">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="h-1 w-6 bg-primary/30" />
                    <span>Next</span>
                    <div className="h-1 w-6 bg-primary/30" />
                  </div>
                </div>
              )}
            </div>
              );
            })()
          ))}
        </div>
      </section>
    );
  };

  const renderModelDemoSection = () => {
    if (!project.modelDemoUrl) return null;
    return (
      <section key="model-demo" className="mb-12">
        <h2 className="text-2xl font-bold mb-6">🤖 {t(settings.widgetTitles['try-the-model'])}</h2>
        <div className="card-elevated overflow-hidden rounded-xl">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold">{t(settings.widgetTitles['live-model-demo'])}</h3>
            <a 
              href={project.modelDemoUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline text-sm flex items-center gap-1"
            >
              <ExternalLink className="h-4 w-4" />
              Open in new tab
            </a>
          </div>
          <div className="relative" style={{ minHeight: '600px' }}>
            <iframe
              src={project.modelDemoUrl}
              title="Model Demo"
              className="w-full border-0"
              style={{ height: '700px' }}
                loading="lazy"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    );
  };

  const renderSection = (sectionType: ProjectSectionType) => {
    switch (sectionType) {
      case 'hero':
        return renderHeroSection();
      case 'markdown':
        return renderMarkdownSection();
      case 'embeds':
        return renderEmbedsSection();
      case 'gallery':
        return renderGallerySection();
      case 'steps':
        return renderStepsSection();
      default:
        return null;
    }
  };

  const getSectionLabel = (type: ProjectSectionType): string => {
    const labels: { [key in ProjectSectionType]: string } = {
      hero: 'Overview',
      markdown: 'Details',
      embeds: 'Dashboards',
      gallery: 'Gallery',
      steps: 'Steps',
      beforeAfter: 'Transformation',
    };
    return labels[type];
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      {showFloatingStepsNav && (
        <>
          <aside className="fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden xl:block pointer-events-none">
            <div className="pointer-events-auto w-60 rounded-2xl border border-border/70 bg-card/90 p-3 shadow-xl backdrop-blur-md lg:w-64">
              <div className="mb-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">Step Navigator</p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">Current step</p>
                    <p className="truncate font-semibold text-sm">{currentStep ? t(currentStep.title) || `Step ${activeStepIndex + 1}` : `Step ${activeStepIndex + 1}`}</p>
                  </div>
                  <div className="shrink-0 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    {activeStepIndex + 1}/{project.steps!.length}
                  </div>
                </div>
                <div className="mt-3 h-1.5 rounded-full bg-secondary/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${((activeStepIndex + 1) / project.steps!.length) * 100}%` }}
                  />
                </div>
              </div>
              <div className="max-h-[54vh] overflow-y-auto pr-1 space-y-2">
                {project.steps!.map((step, idx) => {
                  const isActive = activeStepIndex === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        jumpToStep(idx);
                      }}
                      className={`w-full overflow-hidden rounded-xl border p-3 text-left transition-all ${
                        isActive
                          ? 'border-primary bg-primary/10 shadow-sm'
                          : 'border-border/70 bg-background/70 hover:border-primary/30 hover:bg-secondary/40'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${isActive ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                          {idx + 1}
                        </div>
                        <div className="min-w-0 flex-1 overflow-hidden">
                          <p className="truncate text-sm font-semibold leading-snug">{t(step.title) || `Step ${idx + 1}`}</p>
                          <p className="mt-1 truncate text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{isActive ? 'Active' : 'Jump to step'}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 xl:hidden w-[calc(100%-2rem)] max-w-2xl pointer-events-none">
            <div className="pointer-events-auto rounded-2xl border border-border/70 bg-card/90 p-3 shadow-xl backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">Step Navigator</p>
                  <p className="truncate text-sm font-semibold">{currentStep ? t(currentStep.title) || `Step ${activeStepIndex + 1}` : `Step ${activeStepIndex + 1}`}</p>
                </div>
                <div className="shrink-0 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  {activeStepIndex + 1}/{project.steps!.length}
                </div>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {project.steps!.map((step, idx) => {
                  const isActive = activeStepIndex === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        jumpToStep(idx);
                      }}
                      className={`flex max-w-full items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-all ${
                        isActive
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background hover:bg-secondary'
                      }`}
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-current/20 text-[10px]">{idx + 1}</span>
                      <span className="max-w-[7rem] truncate">{t(step.title) || `Step ${idx + 1}`}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      <div className="container mx-auto px-4 md:px-6">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => navigate('/projects')} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Projects
        </Button>

        {/* Main Content */}
        <div>
          {/* Render sections in order */}
          {renderHeroSection()}
          {sectionOrder.filter(section => section !== 'hero').map(section => (
            <div key={section} id={`section-${section}`} className="scroll-mt-24">
              {renderSection(section)}
            </div>
          ))}
          
          {/* Model Demo - always after sections for ML projects */}
          {project.projectType === 'ML' && renderModelDemoSection()}
        </div>
      </div>

      {zoomImage && (
        <div className="fixed inset-0 z-50 bg-black/85 p-4 md:p-8" onClick={() => setZoomImage(null)}>
          <div className="absolute top-4 left-4 right-4 flex items-center gap-3 z-10">
            <div className="flex-1 rounded-md bg-black/45 px-3 py-2 flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
              <span className="text-xs text-white/80 whitespace-nowrap">Zoom</span>
              <input
                type="range"
                min={50}
                max={500}
                step={5}
                value={Math.round(zoomScale * 100)}
                onChange={(e) => setZoomScale(Number(e.target.value) / 100)}
                className="w-full accent-white"
              />
              <span className="text-xs text-white/80 w-12 text-right">{Math.round(zoomScale * 100)}%</span>
            </div>
            <Button type="button" variant="secondary" size="icon" onClick={() => setZoomImage(null)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="h-full w-full flex items-center justify-center overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div
              className={`select-none ${zoomScale > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'}`}
              onPointerDown={(e) => {
                if (zoomScale <= 1) return;
                setIsPanning(true);
                setPanStart({ x: e.clientX, y: e.clientY });
                setPanOrigin(zoomPan);
              }}
            >
              <img
                src={zoomImage.src}
                alt={zoomImage.alt}
                draggable={false}
                className="max-w-[90vw] max-h-[85vh] object-contain transition-transform duration-75"
                style={{ transform: `translate(${zoomPan.x}px, ${zoomPan.y}px) scale(${zoomScale})` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
