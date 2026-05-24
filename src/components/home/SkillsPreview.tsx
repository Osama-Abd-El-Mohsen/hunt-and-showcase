import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const domainTabs = [
  { id: 'mep', label: 'MEP', category: 'MEP Skills' },
  { id: 'programming', label: 'Programming', category: 'Programming Skills' },
];

const SkillsPreview: React.FC = () => {
  const { settings } = useSiteSettings();
  const { t, tDual } = useLanguage();
  const skillsByCategory = settings.skills.reduce((acc, skill) => {
    if (!acc[skill.category]) {
      acc[skill.category] = [];
    }
    acc[skill.category].push(skill);
    return acc;
  }, {} as Record<string, typeof settings.skills>);

  const totals = domainTabs.map(tab => ({
    label: tab.label,
    count: (skillsByCategory[tab.category] || []).length,
  }));

  const getUniqueSubCategories = (category: string) => Array.from(
    new Set((skillsByCategory[category] || []).map(skill => (skill.subCategory || 'General').trim() || 'General'))
  );

  return (
    <div className="w-full">
      <div className="card-elevated overflow-hidden border border-border/60 bg-gradient-to-br from-card via-card to-primary/5 shadow-[0_24px_80px_-48px_hsl(var(--primary)/0.45)]">
        <div className="grid gap-6 p-6 md:grid-cols-[1.05fr_0.95fr] md:p-8">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
              <Layers3 className="h-4 w-4" />
              {tDual('Skills', 'المهارات')}
            </span>
            <h3 className="text-2xl md:text-3xl font-bold leading-tight">
              {tDual('Structured skills by domain', 'مهارات منظمة حسب المجال')}
            </h3>
            <p className="max-w-xl text-sm md:text-base text-muted-foreground">
              {tDual('Review the skill areas grouped into MEP and Programming.', 'استعرض مجالات المهارات مجمعة إلى MEP والبرمجة.')}
            </p>

            <div className="flex flex-wrap gap-3">
              {totals.map(item => (
                <div key={item.label} className="rounded-2xl border border-border/60 bg-background/80 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{item.label}</p>
                  <p className="text-xl font-semibold text-foreground">{item.count}</p>
                </div>
              ))}
            </div>

            <Button asChild variant="outline" size="lg" className="mt-2">
              <Link to="/skills">
                {tDual('View All Skills', 'كل المهارات')} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <Tabs defaultValue="mep" className="flex h-[34rem] flex-col rounded-[2rem] border border-border/60 bg-background/70 p-4 backdrop-blur-sm">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-2 rounded-2xl bg-muted/40 p-2">
              {domainTabs.map(tab => (
                <TabsTrigger key={tab.id} value={tab.id} className="rounded-xl px-3 py-3 text-sm font-semibold transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1 [scrollbar-gutter:stable]">
            {domainTabs.map(tab => {
              const tabSkills = skillsByCategory[tab.category] || [];
              const visibleSubCategories = getUniqueSubCategories(tab.category);

              return (
                <TabsContent key={tab.id} value={tab.id} className="space-y-3">
                  {visibleSubCategories.length > 0 ? (
                    visibleSubCategories.map(subCategory => (
                      <div key={subCategory} className="rounded-2xl border border-border/60 bg-card/90 p-4 shadow-sm">
                        <p className="mb-3 text-sm font-semibold text-primary">{subCategory}</p>
                        <div className="flex flex-wrap gap-2">
                          {tabSkills.filter(skill => (skill.subCategory || 'General').trim() === subCategory).slice(0, 6).map(skill => (
                            <span key={skill.name} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
                              {t(skill.name)}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border/60 bg-card/80 p-6 text-center text-sm text-muted-foreground">
                      {tDual('No skills added for this domain yet.', 'لا توجد مهارات مضافة لهذا المجال بعد.')}
                    </div>
                  )}
                </TabsContent>
              );
            })}
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default SkillsPreview;
