import React, { useState } from 'react';
import { useProjects, ProjectType } from '@/contexts/ProjectsContext';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import ProjectCard from '@/components/ProjectCard';

const Projects: React.FC = () => {
  const { projects } = useProjects();
  const { settings } = useSiteSettings();
  const [activeType, setActiveType] = useState<ProjectType>('ML');
  const [activeCategory, setActiveCategory] = useState('All');

  const typeProjects = projects.filter(p => p.projectType === activeType);
  
  const categories = activeType === 'Data Analysis' 
    ? ['All', ...settings.projectCategories] 
    : [];

  const filteredProjects = activeCategory === 'All'
    ? typeProjects
    : typeProjects.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen pt-20">
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-30" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="text-center mb-16 animate-slide-up">
            <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              My Work
            </span>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Featured <span className="gradient-text">Projects</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A collection of my data analysis and machine learning projects, showcasing my expertise in turning data into actionable insights.
            </p>
          </div>

          {/* ML / Data Analysis Toggle */}
          <div className="flex justify-center gap-3 mb-8">
            <button
              onClick={() => { setActiveType('ML'); setActiveCategory('All'); }}
              className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeType === 'ML'
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              🤖 Machine Learning
            </button>
            <button
              onClick={() => { setActiveType('Data Analysis'); setActiveCategory('All'); }}
              className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeType === 'Data Analysis'
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              📊 Data Analysis
            </button>
          </div>

          {/* Subcategory Filter - only for Data Analysis */}
          {categories.length > 0 && (
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === category
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                  }`}
                >
                  {category}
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
              <p className="text-muted-foreground">No projects found in this category.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Projects;
