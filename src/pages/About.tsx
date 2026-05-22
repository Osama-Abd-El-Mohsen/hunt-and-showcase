import React from 'react';
import { Download, MapPin, Mail, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';

const About: React.FC = () => {
  const { settings } = useSiteSettings();
  const { t, tDual } = useLanguage();

  return (
    <div className="min-h-screen pt-20">
      {/* Hero Section */}
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 data-dots opacity-30" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-up">
              <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                {t(settings.aboutContent.tagline)}
              </span>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                {t(settings.aboutContent.title).split(' ').slice(0, 2).join(' ')}{' '}
                <span className="gradient-text">{t(settings.aboutContent.title).split(' ').slice(2).join(' ')}</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-6">
                {tDual("I'm", 'أنا')} {t(settings.ownerName)}, {t(settings.aboutContent.description)}
              </p>
              <p className="text-muted-foreground mb-8">
                {t(settings.aboutContent.longDescription)}
              </p>
              
              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary" />
                  {t(settings.contactInfo.location)}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 text-primary" />
                  {settings.contactInfo.email}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 text-primary" />
                    {t(settings.aboutContent.experience)} {tDual('Years Experience', 'سنوات خبرة')}
                </div>
              </div>

              {settings.resumeUrl ? (
                <Button asChild className="glow-effect">
                  <a href={settings.resumeUrl} target="_blank" rel="noopener noreferrer">
                    <Download className="mr-2 h-4 w-4" />
                    {tDual('Download Resume', 'تحميل السيرة الذاتية')}
                  </a>
                </Button>
              ) : (
                <Button className="glow-effect" disabled>
                  <Download className="mr-2 h-4 w-4" />
                  {tDual('Resume Coming Soon', 'السيرة الذاتية قريباً')}
                </Button>
              )}
            </div>

            <div className="relative animate-fade-in">
              <div className="aspect-square rounded-2xl overflow-hidden card-elevated">
                <img
                  src={settings.aboutContent.imageUrl}
                  alt={t(settings.ownerName)}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 p-4 card-elevated bg-background">
                <div className="text-3xl font-bold gradient-text">{t(settings.aboutContent.experience)}</div>
                <div className="text-sm text-muted-foreground">{tDual('Years of Experience', 'سنوات الخبرة')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Experience Section */}
      <section className="py-20 bg-card border-y border-border/50">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold mb-12 text-center">{tDual('Experience & Education', 'الخبرة والتعليم')}</h2>
          
          <div className="max-w-3xl mx-auto space-y-8">
            {settings.aboutContent.experienceItems.map((item, index) => (
              <div key={index} className="flex gap-4 md:gap-6 group">
                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 rounded-full bg-primary glow-effect" />
                  {index < settings.aboutContent.experienceItems.length - 1 && <div className="w-0.5 h-full bg-border mt-2" />}
                </div>
                <div className="pb-8">
                  <div className="text-sm text-primary font-medium mb-1">{t(item.period)}</div>
                  <h3 className="text-xl font-semibold mb-1">{t(item.title)}</h3>
                  <div className="text-muted-foreground text-sm mb-2">{t(item.company)}</div>
                  <p className="text-muted-foreground text-sm">{t(item.description)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold mb-12 text-center">{tDual('My Values', 'قيمي')}</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Data Integrity',
                description: 'Ensuring accuracy and reliability in every analysis I deliver.',
                icon: '🎯',
              },
              {
                title: 'Continuous Learning',
                description: 'Always exploring new tools, techniques, and methodologies.',
                icon: '📚',
              },
              {
                title: 'Clear Communication',
                description: 'Translating complex findings into actionable insights.',
                icon: '💬',
              },
            ].map((value, index) => (
              <div key={index} className="card-elevated p-8 text-center">
                <div className="text-4xl mb-4">{value.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                <p className="text-muted-foreground text-sm">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
