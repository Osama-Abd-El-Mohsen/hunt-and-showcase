import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';

const SkillsPreview: React.FC = () => {
  const { settings } = useSiteSettings();
  const tools = settings.skills.slice(0, 12).map(s => s.name);

  return (
    <section className="py-16 md:py-24 bg-card border-y border-border/50 overflow-hidden">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-10">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Expertise
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Skills & <span className="gradient-text">Technologies</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            A quick overview of my core technical skills and tools.
          </p>
        </div>

        {/* Skills Ticker */}
        <div className="relative overflow-hidden mb-10">
          <div 
            className="flex gap-4"
            style={{
              animation: 'skills-scroll 25s linear infinite',
            }}
          >
            {/* Duplicate for seamless loop */}
            {[...tools, ...tools, ...tools].map((tool, index) => (
              <span
                key={`${tool}-${index}`}
                className="px-6 py-3 rounded-full bg-secondary text-secondary-foreground font-mono text-sm whitespace-nowrap hover:bg-primary hover:text-primary-foreground transition-colors flex-shrink-0"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>

        <div className="text-center">
          <Button asChild variant="outline" size="lg">
            <Link to="/skills">
              View All Skills <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      <style>{`
        @keyframes skills-scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.333%);
          }
        }
      `}</style>
    </section>
  );
};

export default SkillsPreview;
