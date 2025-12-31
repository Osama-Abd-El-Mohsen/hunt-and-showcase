import React, { forwardRef } from 'react';
import { Github, Linkedin, Twitter, Mail } from 'lucide-react';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';

const Footer = forwardRef<HTMLElement>((_, ref) => {
  const { settings } = useSiteSettings();

  const tagline = settings.footerTagline || settings.homeContent.tagline;

  return (
    <footer ref={ref} className="bg-card border-t border-border/50 py-12">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <span className="text-xl font-bold gradient-text">{settings.ownerName}</span>
            <p className="text-sm text-muted-foreground mt-1">
              {tagline}
            </p>
          </div>

          <div className="flex items-center gap-4">
            {settings.contactInfo.github && settings.contactInfo.github !== '#' && (
              <a 
                href={settings.contactInfo.github}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="GitHub"
              >
                <Github className="h-5 w-5" />
              </a>
            )}
            {settings.contactInfo.linkedin && settings.contactInfo.linkedin !== '#' && (
              <a 
                href={settings.contactInfo.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
            )}
            {settings.contactInfo.twitter && settings.contactInfo.twitter !== '#' && (
              <a 
                href={settings.contactInfo.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
            )}
            {settings.contactInfo.email && (
              <a 
                href={`mailto:${settings.contactInfo.email}`}
                className="p-2 rounded-full bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="Email"
              >
                <Mail className="h-5 w-5" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-border/50 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {settings.ownerName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;
