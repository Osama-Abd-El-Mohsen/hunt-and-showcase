import React from 'react';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';

const Skills: React.FC = () => {
  const { settings } = useSiteSettings();
  const { t } = useLanguage();

  const skillsByCategory = settings.skills.reduce((acc, skill) => {
    if (!acc[skill.category]) {
      acc[skill.category] = [];
    }
    acc[skill.category].push(skill);
    return acc;
  }, {} as Record<string, typeof settings.skills>);

  const tools = settings.skills.map((skill) => skill.name);

  return (
    <div className="min-h-screen pt-20">
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 data-dots opacity-30" />

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="text-center mb-16 animate-slide-up">
            <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              {t(settings.widgetTitles['skills-technologies'])}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text">{t(settings.widgetTitles['skills-technologies'])}</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A comprehensive overview of my technical skills and the tools I use to deliver data-driven solutions.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
            {Object.entries(skillsByCategory).map(([category, categorySkills], categoryIndex) => (
              <div
                key={category}
                className="card-elevated p-8 animate-slide-up"
                style={{ animationDelay: `${categoryIndex * 0.1}s` }}
              >
                <h3 className="text-xl font-semibold mb-6 text-primary">{category}</h3>
                <div className="flex flex-wrap gap-2">
                  {categorySkills.map((skill) => (
                    <span
                      key={skill.name}
                      className="px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-sm font-medium"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-bold mb-8">{t(settings.widgetTitles['skills-technologies'])}</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {tools.map((tool, index) => (
                <span
                  key={tool}
                  className="px-4 py-2 rounded-full bg-secondary text-secondary-foreground font-mono text-sm hover:bg-primary hover:text-primary-foreground transition-colors cursor-default animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-card border-y border-border/50">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold mb-12 text-center">Certifications</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {settings.certifications.map((cert, index) => (
              <div key={index} className="card-elevated p-6 text-center overflow-hidden">
                {cert.imageUrl ? (
                  <div className="mb-4 rounded-lg border border-border bg-secondary/20 p-3">
                    <img
                      src={cert.imageUrl}
                      alt={`${cert.title} certification image`}
                      loading="lazy"
                      className="w-full h-72 md:h-80 object-contain"
                    />
                  </div>
                ) : (
                  <div className="text-4xl mb-4">🏆</div>
                )}
                <h3 className="font-semibold mb-1">{cert.title}</h3>
                <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                <p className="text-xs text-primary mt-2">{cert.year}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Skills;