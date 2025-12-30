import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';

const AboutPreview: React.FC = () => {
  const { settings } = useSiteSettings();

  return (
    <section className="py-20 md:py-32 bg-card border-y border-border/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative animate-fade-in">
            <div className="aspect-square max-w-md mx-auto rounded-2xl overflow-hidden card-elevated">
              <img
                src={settings.aboutContent.imageUrl}
                alt={settings.ownerName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -right-4 md:-bottom-6 md:-right-6 p-4 card-elevated bg-background">
              <div className="text-2xl md:text-3xl font-bold gradient-text">{settings.aboutContent.experience}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Years Experience</div>
            </div>
          </div>

          <div className="animate-slide-up">
            <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              {settings.aboutContent.tagline}
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              {settings.aboutContent.title}
            </h2>
            <p className="text-muted-foreground mb-6">
              {settings.aboutContent.description}
            </p>
            <p className="text-muted-foreground mb-8 text-sm">
              {settings.aboutContent.longDescription}
            </p>
            <Button asChild variant="outline" size="lg">
              <Link to="/about">
                Learn More <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutPreview;
