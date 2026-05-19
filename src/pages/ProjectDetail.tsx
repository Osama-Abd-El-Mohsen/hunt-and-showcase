import React, { useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Github, ExternalLink, FileText } from 'lucide-react';
import { useProjects, ProjectSectionType } from '@/contexts/ProjectsContext';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import GallerySlideshow from '@/components/GallerySlideshow';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projects } = useProjects();

  const project = projects.find(p => p.id === id);

  if (!project) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Project Not Found</h1>
          <Button onClick={() => navigate('/projects')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Projects
          </Button>
        </div>
      </div>
    );
  }

  // Default section order - add 'model-demo' for ML projects
  const baseSectionOrder: ProjectSectionType[] = project.sectionOrder || ['hero', 'markdown', 'embeds', 'gallery'];
  const sectionOrder: ProjectSectionType[] = baseSectionOrder;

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
      if (containerRef.current && rawHtml) {
        // Clear previous content
        containerRef.current.innerHTML = '';

        // Create a temporary div to parse the HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = rawHtml;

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

  const renderHeroSection = () => (
    <div key="hero" className="grid lg:grid-cols-2 gap-8 mb-12">
      <div className="relative aspect-video rounded-xl overflow-hidden card-elevated">
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="flex flex-col justify-center">
        <Badge variant="secondary" className="w-fit mb-4">
          {project.category}
        </Badge>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{project.title}</h1>
        <p className="text-muted-foreground mb-6">{project.description}</p>
        
        {/* Technologies */}
        <div className="flex flex-wrap gap-2 mb-6">
          {project.technologies.map(tech => (
            <span
              key={tech}
              className="px-3 py-1 text-sm rounded-full bg-primary/10 text-primary font-mono"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          {project.github && (
            <Button variant="secondary" className="bg-secondary hover:bg-secondary/80" asChild>
              <a href={project.github} target="_blank" rel="noopener noreferrer">
                <Github className="mr-2 h-4 w-4" />
                Code
              </a>
            </Button>
          )}
          {project.link && (
            <Button className="glow-effect" asChild>
              <a href={project.link} target="_blank" rel="noopener noreferrer">
                <FileText className="mr-2 h-4 w-4" />
                View Report
              </a>
            </Button>
          )}
        </div>
      </div>
    </div>
  );

  const renderMarkdownSection = () => {
    if (!project.markdownContent) return null;
    return (
      <section key="markdown" className="mb-12">
        <h2 className="text-2xl font-bold mb-6">Project Details</h2>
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
            {project.markdownContent}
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
        <h2 className="text-2xl font-bold mb-6">Dashboard & Reports</h2>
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
                      dangerouslySetInnerHTML={{ __html: embed.rawHtml }}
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
    if (!project.gallery || project.gallery.length === 0) return null;
    return (
      <section key="gallery" className="mb-12">
        <h2 className="text-2xl font-bold mb-6">Gallery</h2>
        <GallerySlideshow images={project.gallery} projectTitle={project.title} />
      </section>
    );
  };

  const renderStepsSection = () => {
    if (!project.steps || project.steps.length === 0) return null;
    const containsArabic = (s?: string) => {
      if (!s) return false;
      return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(s);
    };

    const isRTL = project.steps.some(step => containsArabic(step.title) || containsArabic(step.description));

    const linePositionClass = isRTL ? 'right-6' : 'left-6';
    const dotOffsetClass = isRTL ? 'right-0' : 'left-0';
    const paddingSideClass = isRTL ? 'pr-16' : 'pl-16';
    const textAlignClass = isRTL ? 'text-right' : 'text-left';

    return (
      <section key="steps" className="mb-12">
        <h2 className="text-2xl font-bold mb-6">Method Execution Plan</h2>
        <div className="card-elevated p-6">
          <div className="relative">
            <div className={`absolute ${linePositionClass} top-0 bottom-0 w-0.5 bg-border`} />
            <div className="space-y-12">
              {project.steps.map((step, idx) => (
                <div key={idx} className={`relative ${paddingSideClass}`} dir={isRTL ? 'rtl' : 'ltr'}>
                  <div className={`absolute ${dotOffsetClass} top-2 w-12 flex items-start justify-center`}>
                    <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary text-primary-foreground font-semibold">{idx + 1}</div>
                  </div>

                  <div className="w-full">
                    {step.image ? (
                      <div className="mb-4">
                        <img src={step.image} alt={step.title || step.description || `Step ${idx + 1}`} className="w-full rounded-md shadow-sm object-cover" style={{ maxHeight: '60vh', width: '100%' }} />
                      </div>
                    ) : null}

                    <div className={textAlignClass}>
                      {step.title ? <h3 className="text-lg font-semibold mb-2">{step.title}</h3> : null}
                      {step.description ? <p className="text-muted-foreground leading-relaxed">{step.description}</p> : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderModelDemoSection = () => {
    if (!project.modelDemoUrl) return null;
    return (
      <section key="model-demo" className="mb-12">
        <h2 className="text-2xl font-bold mb-6">🤖 Try the Model</h2>
        <div className="card-elevated overflow-hidden rounded-xl">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold">Live Model Demo</h3>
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

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4 md:px-6">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => navigate('/projects')} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Projects
        </Button>

        {/* Render sections in order */}
        {sectionOrder.map(section => renderSection(section))}
        
        {/* Model Demo - always after sections for ML projects */}
        {project.projectType === 'ML' && renderModelDemoSection()}
      </div>
    </div>
  );
};

export default ProjectDetail;
