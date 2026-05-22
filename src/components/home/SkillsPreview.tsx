import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';

const SkillsPreview: React.FC = () => {
  const { settings } = useSiteSettings();
  const { t, tDual } = useLanguage();
  const tools = settings.skills.slice(0, 12).map(s => t(s.name));

  return (
    <div className="w-full">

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
              {tDual('View All Skills', 'كل المهارات')} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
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
    </div>
  );
};

export default SkillsPreview;
