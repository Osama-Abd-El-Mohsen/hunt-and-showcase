import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Database, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSecretAccess } from '@/contexts/SecretAccessContext';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import PasswordModal from '@/components/PasswordModal';
import ProjectsTicker from '@/components/ProjectsTicker';
import AboutPreview from '@/components/home/AboutPreview';
import ProjectsPreview from '@/components/home/ProjectsPreview';
import SkillsPreview from '@/components/home/SkillsPreview';
import ContactPreview from '@/components/home/ContactPreview';

const Home: React.FC = () => {
  const { isReadyForPassword } = useSecretAccess();
  const { settings } = useSiteSettings();
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    if (isReadyForPassword) {
      setShowPasswordModal(true);
    }
  }, [isReadyForPassword]);

  const nameParts = settings.ownerName.split(' ');
  const firstName = nameParts.slice(0, 2).join(' ');
  const lastName = nameParts.slice(2).join(' ');

  const iconMap: { [key: number]: typeof BarChart3 } = {
    0: BarChart3,
    1: Database,
    2: TrendingUp,
    3: BarChart3,
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-gradient min-h-[90vh] flex items-center relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-50" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse-slow" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-3xl">
            <div className="animate-slide-up">
              <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                {settings.homeContent.tagline}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Hi, I'm{' '}
              <span className="gradient-text">{firstName}</span>
              {lastName && (
                <>
                  <br />
                  {lastName}
                </>
              )}
            </h1>
            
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

      {/* Stats Section */}
      <section className="py-20 bg-card border-y border-border/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {settings.homeContent.stats.map((stat, index) => {
              const IconComponent = iconMap[index % 4];
              return (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-4">
                    <IconComponent className="h-6 w-6" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold gradient-text mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* What I Do Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What I Do</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              I specialize in turning complex data into clear, actionable insights that drive business growth.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {settings.homeContent.services.map((service, index) => (
              <div
                key={index}
                className="card-elevated p-8 text-center hover:border-primary/50 transition-colors"
              >
                <div className="text-4xl mb-4">{service.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{service.title}</h3>
                <p className="text-muted-foreground text-sm">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Preview Section */}
      <AboutPreview />

      {/* Projects Preview Section */}
      <ProjectsPreview />

      {/* Skills Preview Section */}
      <SkillsPreview />

      {/* Contact Preview Section */}
      <ContactPreview />

      <PasswordModal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} />
    </div>
  );
};

export default Home;
