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
  const [homeWidgetOrder, setHomeWidgetOrder] = useState<string[]>(
    settings.homeWidgetOrder || ['projects-carousel', 'skills-preview', 'about-section', 'contact-section']
  );
  const [widgetTitles, setWidgetTitles] = useState(settings.widgetTitles || {
    'projects-carousel': 'Featured Projects',
    'skills-preview': 'Skills & Expertise',
    'about-section': 'About Me',
    'contact-section': 'Get In Touch',
  });

  useEffect(() => {
    if (isReadyForPassword) {
      setShowPasswordModal(true);
    }
  }, [isReadyForPassword]);

  useEffect(() => {
    // Load widget order from localStorage
    const savedOrder = localStorage.getItem('homeWidgetOrder');
    const savedTitles = localStorage.getItem('widgetTitles');
    if (savedOrder) {
      try {
        setHomeWidgetOrder(JSON.parse(savedOrder));
      } catch (error) {
        console.error('Error parsing home widget order:', error);
      }
    }
    if (savedTitles) {
      try {
        setWidgetTitles(JSON.parse(savedTitles));
      } catch (error) {
        console.error('Error parsing widget titles:', error);
      }
    }
  }, []);

  // Section heading wrapper for widgets
  const SectionHeader: React.FC<{ title: string; eyebrow?: string; align?: 'left' | 'center' }> = ({ title, eyebrow, align = 'left' }) => (
    <div className={`mb-8 ${align === 'center' ? 'text-center' : ''}`}>
      {eyebrow && (
        <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          {eyebrow}
        </span>
      )}
      <h2 className="text-3xl md:text-4xl font-bold">{title}</h2>
    </div>
  );

  // About Section
  const AboutSection: React.FC<{ title?: string }> = ({ title }) => (
    <section className="py-20 md:py-32 bg-card/50 border-y border-border/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <SectionHeader title={title || 'About Me'} eyebrow="About Me" />
            <p className="text-lg text-muted-foreground mb-4">
              {settings.aboutContent.description}
            </p>
            <p className="text-muted-foreground mb-8">
              {settings.aboutContent.longDescription}
            </p>
            <div className="flex items-center gap-8 mb-8">
              <div>
                <p className="text-3xl font-bold text-primary">{settings.aboutContent.experience}</p>
                <p className="text-sm text-muted-foreground">Years Experience</p>
              </div>
            </div>
            <Button asChild size="lg" className="glow-effect">
              <Link to="/about">
                Learn More <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="space-y-6">
            {settings.aboutContent.experienceItems.slice(0, 3).map((item, idx) => (
              <div key={idx} className="p-6 rounded-xl card-elevated border border-border/50 hover:border-primary/30 transition-colors">
                <div className="flex items-start gap-4">
                  <div className={`h-3 w-3 rounded-full mt-2 flex-shrink-0 ${
                    item.type === 'work' ? 'bg-primary' : 'bg-accent'
                  }`} />
                  <div className="flex-1">
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.company} • {item.period}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );

  // Contact Section
  const ContactSection: React.FC<{ title?: string }> = ({ title }) => (
    <section className="py-20 md:py-32 bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <SectionHeader title={title || "Let's Connect"} eyebrow="Get In Touch" align="center" />
          <p className="text-lg text-muted-foreground mb-12">
            Have a question or want to work together? Feel free to reach out!
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {settings.contactInfo.email && (
              <div className="card-elevated p-6 rounded-xl border border-border/50 hover:border-primary/30 transition-colors">
                <p className="text-sm text-muted-foreground mb-2">Email</p>
                <a href={`mailto:${settings.contactInfo.email}`} className="text-primary font-semibold hover:underline break-all">
                  {settings.contactInfo.email}
                </a>
              </div>
            )}
            {settings.contactInfo.phone && (
              <div className="card-elevated p-6 rounded-xl border border-border/50 hover:border-primary/30 transition-colors">
                <p className="text-sm text-muted-foreground mb-2">Phone</p>
                <a href={`tel:${settings.contactInfo.phone}`} className="text-primary font-semibold hover:underline">
                  {settings.contactInfo.phone}
                </a>
              </div>
            )}
            {settings.contactInfo.location && (
              <div className="card-elevated p-6 rounded-xl border border-border/50 hover:border-primary/30 transition-colors">
                <p className="text-sm text-muted-foreground mb-2">Location</p>
                <p className="text-primary font-semibold">{settings.contactInfo.location}</p>
              </div>
            )}
          </div>

          <Button asChild size="lg" className="glow-effect">
            <Link to="/contact">
              Send Message <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );

  // Split name into first and last for side-by-side display
  const nameParts = settings.ownerName.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  // Function to render widgets based on order
  const renderWidget = (widgetId: string) => {
    switch (widgetId) {
      case 'projects-carousel':
        return (
          <section
            key={widgetId}
            className="py-20 md:py-32 bg-card/50 border-y border-border/50"
          >
            <div className="container mx-auto px-4 md:px-6">
              <SectionHeader title={widgetTitles['projects-carousel']} eyebrow="Featured" />
              <ProjectsCarousel />
            </div>
          </section>
        );
      case 'skills-preview':
        return (
          <section
            key={widgetId}
            className="py-20 md:py-32 bg-gradient-to-b from-background to-muted/30 border-y border-border/50"
          >
            <div className="container mx-auto px-4 md:px-6">
              <SectionHeader title={widgetTitles['skills-preview']} eyebrow="Skills" />
              <SkillsPreview />
            </div>
          </section>
        );
      case 'about-section':
        return <AboutSection key={widgetId} title={widgetTitles['about-section']} />;
      case 'contact-section':
        return <ContactSection key={widgetId} title={widgetTitles['contact-section']} />;
      default:
        return null;
    }
  };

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
                <div className="relative w-full max-w-[280px] sm:max-w-[320px] md:max-w-[380px] lg:max-w-[420px] mx-auto lg:mx-0">
                  <div className="aspect-square w-full rounded-2xl overflow-hidden border-4 border-primary/20 shadow-2xl">
                    <img
                      src={settings.aboutContent.imageUrl}
                      alt={settings.ownerName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Decorative elements */}
                  <div className="absolute -bottom-4 -right-4 w-16 h-16 sm:w-24 sm:h-24 bg-primary/20 rounded-xl blur-xl" />
                  <div className="absolute -top-4 -left-4 w-12 h-12 sm:w-16 sm:h-16 bg-accent/30 rounded-full blur-lg" />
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
