import React, { useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Github, ExternalLink, FileText } from 'lucide-react';
import { useProjects, ProjectSectionType } from '@/contexts/ProjectsContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import GallerySlideshow from '@/components/GallerySlideshow';
import { useLanguage } from '@/contexts/LanguageContext';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projects } = useProjects();
  const { t } = useLanguage();

  const project = projects.find(p => p.id === id);
  const projectTitle = project ? t(project.title) : '';
  const projectDescription = project ? t(project.description) : '';
  const projectMarkdown = project ? t(project.markdownContent) : '';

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

  // Default section order
  const sectionOrder: ProjectSectionType[] = project.sectionOrder || ['hero', 'markdown', 'embeds', 'gallery'];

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
          alt={projectTitle}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex flex-col justify-center">
        <div className="flex gap-2 mb-4 flex-wrap">
          <Badge variant="secondary">
            {project.projectType === 'ML' ? '🤖 ML' : project.projectType === 'Data Analysis' ? '📊 Data Analysis' : '🧭 MEP'}
          </Badge>
          {project.projectType === 'ML' && project.subCategory && (
            <Badge variant="outline">{project.subCategory}</Badge>
          )}
          {project.projectType === 'Data Analysis' && project.category && (
            <Badge variant="outline">{project.category}</Badge>
          )}
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{projectTitle}</h1>
        <p className="text-muted-foreground mb-6">{projectDescription}</p>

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
    if (!projectMarkdown) return null;
    return (
      <section key="markdown" className="mb-12">
        <div className="prose prose-lg max-w-none dark:prose-invert">
          <ReactMarkdown>{projectMarkdown}</ReactMarkdown>
        </div>
      </section>
    );
  };

  const renderModelDemoSection = () => {
    if (!project.modelDemoUrl || project.projectType !== 'ML') return null;
    return (
      <section key="model-demo" className="mb-12">
        <h2 className="text-2xl font-bold mb-6">Try the Model</h2>
        <div className="card-elevated overflow-hidden p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="font-semibold">Interactive Model Demo</p>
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
          <div className="w-full">
            <iframe
              src={project.modelDemoUrl}
              style={{ height: '450px', width: '100%' }}
              frameBorder="0"
              allow="camera;microphone;clipboard-read;clipboard-write"
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          💡 Tip: If the embed doesn't display, click "Open in new tab" to view the application directly.
        </p>
      </section>
    );
  };

  const renderEmbedsSection = () => {
    if (!project.embeds || project.embeds.length === 0) return null;

    // Filter out disabled embeds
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
        <h2 className="text-2xl font-bold mb-6">Project Gallery</h2>
        <GallerySlideshow images={project.gallery} projectTitle={projectTitle} />
      </section>
    );
  };

  // Render sections based on order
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
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen pt-20">
      <div className="container mx-auto px-4 md:px-6 py-12">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => navigate('/projects')} className="mb-8">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Projects
        </Button>

        {/* Render sections in specified order */}
        {sectionOrder.map(sectionType => renderSection(sectionType))}

        {/* Model Demo Section - added automatically for ML projects */}
        {project.modelDemoUrl && project.projectType === 'ML' && renderModelDemoSection()}
      </div>
    </div>
  );
};

export default ProjectDetail;