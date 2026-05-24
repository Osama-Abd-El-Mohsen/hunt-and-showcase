import React from 'react';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const domainTabs = [
  { id: 'mep', label: 'MEP', category: 'MEP Skills' },
  { id: 'programming', label: 'Programming', category: 'Programming Skills' },
];

const Skills: React.FC = () => {
  const { settings } = useSiteSettings();
  const { t } = useLanguage();
  const skillsTitle = t(settings.widgetTitles['skills-technologies']);
  const [skillsFirstWord, ...skillsRest] = skillsTitle.split(' ');
  const skillsRemainder = skillsRest.join(' ');

  const skillsByCategory = settings.skills.reduce((acc, skill) => {
    if (!acc[skill.category]) {
      acc[skill.category] = [];
    }
    acc[skill.category].push(skill);
    return acc;
  }, {} as Record<string, typeof settings.skills>);

  const tools = settings.skills.map((skill) => skill.name);

  const renderSubCategoryCard = (category: string, subCategory: string, skills: typeof settings.skills, index: number) => {
    const categorySkills = skills.filter(skill => (skill.subCategory || 'General').trim() === subCategory);

    if (categorySkills.length === 0) {
      return null;
    }

    return (
      <div
        key={`${category}-${subCategory}`}
        className="card-elevated p-8 animate-slide-up"
        style={{ animationDelay: `${index * 0.1}s` }}
      >
        <h3 className="text-xl font-semibold mb-2 text-primary">{subCategory}</h3>
        <p className="text-sm text-muted-foreground mb-6">{category}</p>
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
    );
  };

  return (
    <div className="min-h-screen pt-20">
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 data-dots opacity-30" />
        <div className="absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute bottom-8 right-8 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-6xl mx-auto">
            <div className="mb-10 space-y-3 md:mb-14">
              <div className="mx-auto max-w-3xl text-center">
                <h1 className="text-4xl font-bold leading-tight md:text-5xl">
                  <span className="text-foreground">{skillsFirstWord}</span>{' '}
                  <span className="gradient-text">{skillsRemainder}</span>
                </h1>
              </div>
            </div>
          </div>

          <Tabs defaultValue="mep" className="mb-24">
            <TabsList className="grid h-auto w-full grid-cols-1 gap-3 rounded-[1.75rem] border border-border/60 bg-card/70 p-3 backdrop-blur-sm md:grid-cols-2">
              {domainTabs.map(tab => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="rounded-2xl border border-border/60 bg-background/70 px-5 py-4 text-base font-semibold transition-all data-[state=active]:border-primary/40 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg"
                >
                  <span>{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            {domainTabs.map(tab => {
              const tabSkills = skillsByCategory[tab.category] || [];
              const visibleSubCategories = Array.from(
                new Set(tabSkills.map(skill => (skill.subCategory || 'General').trim() || 'General'))
              );

              return (
                <TabsContent key={tab.id} value={tab.id} className="mt-10 space-y-6">
                  <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {visibleSubCategories.length > 0 ? (
                      visibleSubCategories.map((subCategory, subCategoryIndex) => renderSubCategoryCard(tab.category, subCategory, tabSkills, subCategoryIndex))
                    ) : (
                      <div className="card-elevated p-8 md:col-span-2 text-center text-muted-foreground">
                        No skills have been assigned to this tab yet. Add items from the admin panel to populate it.
                      </div>
                    )}
                  </div>
                </TabsContent>
              );
            })}
          </Tabs>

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