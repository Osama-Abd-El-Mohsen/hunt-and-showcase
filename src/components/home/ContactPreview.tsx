import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';

const ContactPreview: React.FC = () => {
  const { settings } = useSiteSettings();
  const { t, tDual } = useLanguage();

  return (
    <section className="py-20 md:py-32">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            {tDual('Get in Touch', 'تواصل معي')}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {tDual("Let's", 'لن')} <span className="gradient-text">{tDual('Connect', 'نتواصل')}</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {tDual('Have a project in mind? I\'d love to hear from you.', 'هل لديك مشروع في بالك؟ يسعدني التواصل معك.')}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-10">
          {settings.contactInfo.email && (
            <a 
              href={`mailto:${settings.contactInfo.email}`}
              className="card-elevated p-6 text-center hover:border-primary/50 transition-colors"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-4">
                <Mail className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-1">{tDual('Email', 'البريد الإلكتروني')}</h3>
              <p className="text-sm text-muted-foreground break-all">{settings.contactInfo.email}</p>
            </a>
          )}
          {settings.contactInfo.phone && (
            <a 
              href={`tel:${settings.contactInfo.phone}`}
              className="card-elevated p-6 text-center hover:border-primary/50 transition-colors"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-4">
                <Phone className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-1">{tDual('Phone', 'الهاتف')}</h3>
              <p className="text-sm text-muted-foreground">{settings.contactInfo.phone}</p>
            </a>
          )}
          {settings.contactInfo.location && (
            <div className="card-elevated p-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-4">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-1">{tDual('Location', 'الموقع')}</h3>
              <p className="text-sm text-muted-foreground">{t(settings.contactInfo.location)}</p>
            </div>
          )}
        </div>

        <div className="text-center">
          <Button asChild size="lg" className="glow-effect">
            <Link to="/contact">
              {tDual('Contact Me', 'تواصل معي')} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default ContactPreview;
