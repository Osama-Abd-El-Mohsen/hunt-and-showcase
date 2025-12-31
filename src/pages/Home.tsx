import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSecretAccess } from '@/contexts/SecretAccessContext';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import PasswordModal from '@/components/PasswordModal';
import ProjectsTicker from '@/components/ProjectsTicker';
import AboutPreview from '@/components/home/AboutPreview';
import ProjectsPreview from '@/components/home/ProjectsPreview';
import SkillsPreview from '@/components/home/SkillsPreview';

const Home: React.FC = () => {
  const { isReadyForPassword } = useSecretAccess();
  const { settings } = useSiteSettings();
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    if (isReadyForPassword) {
      setShowPasswordModal(true);
    }
  }, [isReadyForPassword]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-gradient min-h-[90vh] flex items-center relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-50" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse-slow" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-4xl">
            <div className="animate-slide-up">
              <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                {settings.homeContent.tagline}
              </span>
            </div>
            
            {/* Profile image + Name side by side */}
            <div className="flex items-center gap-6 mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              {settings.aboutContent.imageUrl && (
                <div className="w-20 h-20 md:w-28 md:h-28 rounded-full overflow-hidden border-4 border-primary/20 shadow-lg flex-shrink-0">
                  <img
                    src={settings.aboutContent.imageUrl}
                    alt={settings.ownerName}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold">
                Hi, I'm{' '}
                <span className="gradient-text">{settings.ownerName}</span>
              </h1>
            </div>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
              {settings.homeContent.description}
            </p>
            
            <div className="flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <Button asChild size="lg" className="glow-effect">
                <Link to="/projects">
                  View Projects <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/contact">Get in Touch</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Projects Ticker */}
      <ProjectsTicker />

      {/* About Preview Section */}
      <AboutPreview />

      {/* Projects Preview Section */}
      <ProjectsPreview />

      {/* Skills Preview Section */}
      <SkillsPreview />

      <PasswordModal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} />
    </div>
  );
};

export default Home;
