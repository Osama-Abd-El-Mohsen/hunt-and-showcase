import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';

const AboutPreview: React.FC = () => {
  const { settings } = useSiteSettings();
  const { t, tDual } = useLanguage();

  return (
    <section className="py-20 md:py-32 bg-card border-y border-border/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="max-w-3xl mx-auto text-center animate-slide-up">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            {t(settings.aboutContent.tagline)}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            {t(settings.aboutContent.title)}
          </h2>
          <p className="text-muted-foreground mb-6">
            {t(settings.aboutContent.description)}
          </p>
          <p className="text-muted-foreground mb-8 text-sm">
            {t(settings.aboutContent.longDescription)}
          </p>
          
          <div className="flex items-center justify-center gap-6 mb-8">
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text">{t(settings.aboutContent.experience)}</div>
              <div className="text-sm text-muted-foreground">{tDual('Years Experience', 'سنوات خبرة')}</div>
            </div>
          </div>
          
          <Button asChild variant="outline" size="lg">
            <Link to="/about">
              {tDual('Learn More', 'المزيد')} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default AboutPreview;
