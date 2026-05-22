import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSecretAccess } from '@/contexts/SecretAccessContext';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';
import PasswordModal from '@/components/PasswordModal';
import ProjectsCarousel from '@/components/home/ProjectsCarousel';
import SkillsPreview from '@/components/home/SkillsPreview';
import { motion } from 'framer-motion';

const Home: React.FC = () => {
  const { isReadyForPassword } = useSecretAccess();
  const { settings } = useSiteSettings();
  const { t, tDual } = useLanguage();
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const defaultWidgetOrder = ['projects-carousel', 'skills-preview', 'about-section', 'contact-section'];
  const defaultWidgetTitles = {
    'projects-carousel': 'Featured Projects',
    'skills-preview': 'Skills & Expertise',
    'about-section': 'About Me',
    'contact-section': 'Get In Touch',
  };

  const homeWidgetOrder = (settings.homeWidgetOrder && settings.homeWidgetOrder.length > 0)
    ? settings.homeWidgetOrder
    : defaultWidgetOrder;

  const widgetTitles = settings.widgetTitles || defaultWidgetTitles;

  useEffect(() => {
    if (isReadyForPassword) {
      setShowPasswordModal(true);
    }
  }, [isReadyForPassword]);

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
            <SectionHeader title={title || tDual('About Me', 'عني')} eyebrow={tDual('About Me', 'عني')} />
            <p className="text-lg text-muted-foreground mb-4">
              {t(settings.aboutContent.description)}
            </p>
            <p className="text-muted-foreground mb-8">
              {t(settings.aboutContent.longDescription)}
            </p>
            <div className="flex items-center gap-8 mb-8">
              <div>
                <p className="text-3xl font-bold text-primary">{t(settings.aboutContent.experience)}</p>
                <p className="text-sm text-muted-foreground">{tDual('Years Experience', 'سنوات خبرة')}</p>
              </div>
            </div>
            <Button asChild size="lg" className="glow-effect">
              <Link to="/about">
                {tDual('Learn More', 'المزيد')} <ArrowRight className="ml-2 h-4 w-4" />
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
                    <h3 className="font-semibold">{t(item.title)}</h3>
                    <p className="text-sm text-muted-foreground">{t(item.company)} • {t(item.period)}</p>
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
          <SectionHeader title={title || tDual("Let's Connect", 'تواصل معي')} eyebrow={tDual('Get In Touch', 'تواصل معي')} align="center" />
          <p className="text-lg text-muted-foreground mb-12">
            {tDual('Have a question or want to work together? Feel free to reach out!', 'هل لديك سؤال أو تريد العمل معًا؟ تواصل معي.')}
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {settings.contactInfo.email && (
              <div className="card-elevated p-6 rounded-xl border border-border/50 hover:border-primary/30 transition-colors">
                <p className="text-sm text-muted-foreground mb-2">{tDual('Email', 'البريد الإلكتروني')}</p>
                <a href={`mailto:${settings.contactInfo.email}`} className="text-primary font-semibold hover:underline break-all">
                  {settings.contactInfo.email}
                </a>
              </div>
            )}
            {settings.contactInfo.phone && (
              <div className="card-elevated p-6 rounded-xl border border-border/50 hover:border-primary/30 transition-colors">
                <p className="text-sm text-muted-foreground mb-2">{tDual('Phone', 'الهاتف')}</p>
                <a href={`tel:${settings.contactInfo.phone}`} className="text-primary font-semibold hover:underline">
                  {settings.contactInfo.phone}
                </a>
              </div>
            )}
            {settings.contactInfo.location && (
              <div className="card-elevated p-6 rounded-xl border border-border/50 hover:border-primary/30 transition-colors">
                <p className="text-sm text-muted-foreground mb-2">{tDual('Location', 'الموقع')}</p>
                <p className="text-primary font-semibold">{t(settings.contactInfo.location)}</p>
              </div>
            )}
          </div>

          <Button asChild size="lg" className="glow-effect">
            <Link to="/contact">
              {tDual('Send Message', 'أرسل رسالة')} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );

  // Split name into first and last for side-by-side display
  const displayName = t(settings.ownerName);
  const nameParts = displayName.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  // Function to render widgets based on order
  const renderWidget = (widgetId: string) => {
    switch (widgetId) {
      case 'projects-carousel':
        return (
          <motion.section
            key={widgetId}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="py-20 md:py-32 bg-card/50 border-y border-border/50"
          >
            <div className="container mx-auto px-4 md:px-6">
              <SectionHeader title={t(widgetTitles['projects-carousel'])} eyebrow={tDual('Featured', 'المميزة')} />
              <ProjectsCarousel />
            </div>
          </motion.section>
        );
      case 'skills-preview':
        return (
          <motion.section
            key={widgetId}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="py-20 md:py-32 bg-gradient-to-b from-background to-muted/30 border-y border-border/50"
          >
            <div className="container mx-auto px-4 md:px-6">
              <SectionHeader title={t(widgetTitles['skills-preview'])} eyebrow={tDual('Skills', 'المهارات')} />
              <SkillsPreview />
            </div>
          </motion.section>
        );
      case 'about-section':
        return (
          <motion.div
            key={widgetId}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <AboutSection title={t(widgetTitles['about-section'])} />
          </motion.div>
        );
      case 'contact-section':
        return (
          <motion.div
            key={widgetId}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <ContactSection title={t(widgetTitles['contact-section'])} />
          </motion.div>
        );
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
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Text Content */}
            <motion.div 
              className="order-2 lg:order-1 text-center lg:text-start"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div>
                <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-medium mb-5 lg:mb-6">
                  {t(settings.homeContent.tagline)}
                </span>
              </div>
              
              <div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.05] mb-3">
                  {tDual("Hi, I'm", 'مرحباً، أنا')} <span className="gradient-text">{t(firstName)}</span>
                  {lastName && (
                    <span className="gradient-text"> {t(lastName)}</span>
                  )}
                </h1>
              </div>
              
              <p className="mx-auto lg:mx-0 text-base sm:text-lg md:text-xl text-muted-foreground mb-6 lg:mb-8 max-w-xl leading-7" style={{ animationDelay: '0.2s' }}>
                {t(settings.homeContent.description)}
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 sm:gap-4" style={{ animationDelay: '0.3s' }}>
                <Button asChild size="lg" className="glow-effect">
                  <Link to="/projects" className="min-w-[12rem] justify-center">
                    {tDual('View Projects', 'عرض المشاريع')} <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="min-w-[12rem] justify-center">
                  <Link to="/contact">{tDual('Get in Touch', 'تواصل معي')}</Link>
                </Button>
              </div>
            </motion.div>

            {/* Profile Image - Right side, larger */}
            <motion.div 
              className="order-1 lg:order-2 flex justify-center lg:justify-end"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {settings.aboutContent.imageUrl && (
                <div className="relative w-full max-w-[220px] sm:max-w-[280px] md:max-w-[340px] lg:max-w-[420px] mx-auto lg:mx-0">
                  <div className="aspect-[4/5] sm:aspect-square w-full rounded-[1.5rem] overflow-hidden border-4 border-primary/20 shadow-2xl">
                    <img
                      src={settings.aboutContent.imageUrl}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Decorative elements */}
                  <div className="absolute -bottom-3 -right-3 w-12 h-12 sm:w-24 sm:h-24 bg-primary/20 rounded-xl blur-xl" />
                  <div className="absolute -top-3 -left-3 w-10 h-10 sm:w-16 sm:h-16 bg-accent/30 rounded-full blur-lg" />
                </div>
              )}
            </motion.div>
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
