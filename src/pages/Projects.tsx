import React, { useEffect, useMemo, useState, useDeferredValue } from 'react';
import { useProjects, ProjectType } from '@/contexts/ProjectsContext';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';
import ProjectCard from '@/components/ProjectCard';

const Projects: React.FC = () => {
  const { projects } = useProjects();
  const { settings } = useSiteSettings();
  const { t, tDual } = useLanguage();
  const [activeType, setActiveType] = useState<ProjectType>('MEP');
  const [activeSubCategory, setActiveSubCategory] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const deferredProjects = useDeferredValue(projects);

  const typeProjects = useMemo(
    () => deferredProjects.filter(p => p.projectType === activeType),
    [deferredProjects, activeType]
  );

  // Ensure ML is the default view when available; otherwise use the first configured category
  useEffect(() => {
    const cats = settings.projectCategories || [];
    if (cats.includes('MEP')) setActiveType('MEP');
    else if (cats.length > 0) setActiveType(cats[0] as ProjectType);
    else setActiveType('MEP');
  }, [settings.projectCategories]);
  
  // For ML projects: show available sub-categories
  const availableSubCategories = activeType === 'ML' 
    ? settings.projectSubCategories['ML'] || []
    : [];

  // For Data Analysis: show available sub-categories
  const availableCategories = activeType === 'Data Analysis'
    ? settings.projectSubCategories['Data Analysis'] || []
    : [];

  // For MEP: show available categories/sub-categories
  const availableMEPCategories = activeType === 'MEP'
    ? settings.projectSubCategories['MEP'] || []
    : [];

  // Filter projects based on type and category/sub-category
  const filteredProjects = useMemo(() => {
    if (activeType === 'ML') {
      return typeProjects.filter(p => {
        if (activeSubCategory) return p.subCategory === activeSubCategory;
        return true;
      });
    }

    if (activeType === 'Data Analysis') {
      return typeProjects.filter(p => {
        if (activeCategory) return p.category === activeCategory;
        return true;
      });
    }

    if (activeType === 'MEP') {
      return typeProjects.filter(p => {
        if (activeCategory) return p.category === activeCategory;
        return true;
      });
    }

    return typeProjects;
  }, [activeType, activeCategory, activeSubCategory, typeProjects]);

  return (
    <div className="min-h-screen pt-20">
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-30" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="text-center mb-16 animate-slide-up">
            <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              {t(settings.widgetTitles['my-work'])}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {t(settings.widgetTitles['featured-projects'])}
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {tDual('A collection of my data analysis and machine learning projects, showcasing my expertise in turning data into actionable insights.', 'مجموعة من مشاريعي في تحليل البيانات وتعلم الآلة، وتوضح قدرتي على تحويل البيانات إلى رؤى قابلة للتنفيذ.')}
            </p>
          </div>

          {/* ML / Data Analysis Toggle */}
          <div className="flex justify-center gap-3 mb-8">
            <button
              onClick={() => { 
                setActiveType('ML'); 
                setActiveSubCategory(null);
                setActiveCategory(null);
              }}
              className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeType === 'ML'
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              🤖 {t(settings.widgetTitles['ml-projects'])}
            </button>
            <button
              onClick={() => { 
                setActiveType('Data Analysis'); 
                setActiveSubCategory(null);
                setActiveCategory(null);
              }}
              className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeType === 'Data Analysis'
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              📊 {t(settings.widgetTitles['data-analysis'])}
            </button>
            <button
              onClick={() => { 
                setActiveType('MEP'); 
                setActiveSubCategory(null);
                setActiveCategory(null);
              }}
              className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeType === 'MEP'
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              🧭 {t(settings.widgetTitles['mep-projects'])}
            </button>
          </div>

          {/* ML Sub-Category Filter */}
          {activeType === 'ML' && (
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              <button
                onClick={() => setActiveSubCategory(null)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  activeSubCategory === null
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                ✨ {t(settings.widgetTitles['all-types'])}
              </button>
              {availableSubCategories.map(subCat => (
                <button
                  key={subCat}
                  onClick={() => setActiveSubCategory(subCat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeSubCategory === subCat
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                  }`}
                >
                  {t(subCat)}
                </button>
              ))}
            </div>
          )}

          {/* Data Analysis Category Filter */}
          {activeType === 'Data Analysis' && (
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              <button
                onClick={() => setActiveCategory(null)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  activeCategory === null
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                ✨ {t(settings.widgetTitles['all-categories'])}
              </button>
              {availableCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === cat
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                  }`}
                >
                  {t(cat)}
                </button>
              ))}
            </div>
          )}

          {/* MEP Category Filter */}
          {activeType === 'MEP' && (
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              <button
                onClick={() => setActiveCategory(null)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  activeCategory === null
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                ✨ {t(settings.widgetTitles['all-categories'])}
              </button>
              {availableMEPCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === cat
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                  }`}
                >
                  {t(cat)}
                </button>
              ))}
            </div>
          )}

          {/* Projects Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project, index) => (
              <div
                key={project.id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <ProjectCard project={project} />
              </div>
            ))}
          </div>

          {filteredProjects.length === 0 && (
            <div className="text-center py-16">
              <p className="text-muted-foreground">{t(settings.widgetTitles['no-projects-found'])}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Projects;
