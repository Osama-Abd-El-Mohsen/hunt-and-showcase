import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSecretAccess } from '@/contexts/SecretAccessContext';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import PasswordModal from '@/components/PasswordModal';
import ProjectsCarousel from '@/components/home/ProjectsCarousel';
import SkillsPreview from '@/components/home/SkillsPreview';

const Home: React.FC = () => {
  const { isReadyForPassword } = useSecretAccess();
  const { settings } = useSiteSettings();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [homeWidgetOrder, setHomeWidgetOrder] = useState<string[]>(['projects-carousel', 'skills-preview']);

  useEffect(() => {
    if (isReadyForPassword) {
      setShowPasswordModal(true);
    }
  }, [isReadyForPassword]);

  useEffect(() => {
    // Load widget order from localStorage
    const savedOrder = localStorage.getItem('homeWidgetOrder');
    if (savedOrder) {
      try {
        setHomeWidgetOrder(JSON.parse(savedOrder));
      } catch (error) {
        console.error('Error parsing home widget order:', error);
      }
    }
  }, []);

  // Function to render widgets based on order
  const renderWidget = (widgetId: string) => {
    switch (widgetId) {
      case 'projects-carousel':
        return <ProjectsCarousel key={widgetId} />;
      case 'skills-preview':
        return <SkillsPreview key={widgetId} />;
      default:
        return null;
    }
  };

  // Split name into first and last for side-by-side display
  const nameParts = settings.ownerName.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-background to-muted min-h-[90vh] flex items-center relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-50" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse-slow" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Text Content */}
            <div className="order-2 lg:order-1">
              <div className="animate-slide-up">
                <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                  {settings.homeContent.tagline}
                </span>
              </div>
              
              <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-2">
                  Hi, I'm{' '}
                  <span className="gradient-text">{firstName}</span>
                  {lastName && (
                    <span className="gradient-text"> {lastName}</span>
                  )}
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

            {/* Profile Image - Right side, larger */}
            <div className="order-1 lg:order-2 flex justify-center lg:justify-end animate-fade-in">
              {settings.aboutContent.imageUrl && (
                <div className="relative">
                  <div className="w-64 h-64 md:w-80 md:h-80 lg:w-96 lg:h-96 rounded-2xl overflow-hidden border-4 border-primary/20 shadow-2xl">
                    <img
                      src={settings.aboutContent.imageUrl}
                      alt={settings.ownerName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Decorative elements */}
                  <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary/20 rounded-xl blur-xl" />
                  <div className="absolute -top-4 -left-4 w-16 h-16 bg-accent/30 rounded-full blur-lg" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Home Widgets */}
      {homeWidgetOrder.map(widgetId => renderWidget(widgetId))}

      <PasswordModal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} />
    </div>
  );
};

export default Home;
