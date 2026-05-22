import React from 'react';
import { Mail, MapPin, Phone, Linkedin, Github } from 'lucide-react';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';

const Contact: React.FC = () => {
  const { settings } = useSiteSettings();
  const { t, tDual } = useLanguage();

  return (
    <div className="min-h-screen pt-20">
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-30" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="text-center mb-16 animate-slide-up">
            <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              {tDual('Get in Touch', 'تواصل معي')}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {tDual("Let's", 'لن')} <span className="gradient-text">{tDual('Connect', 'نتواصل')}</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {tDual('Have a project in mind or just want to chat about data? I\'d love to hear from you.', 'هل لديك مشروع أو تريد الحديث عن البيانات؟ يسعدني سماعك.')}
            </p>
          </div>

          <div className="max-w-2xl mx-auto animate-slide-up">
            <h2 className="text-2xl font-bold mb-6 text-center">Contact Information</h2>
            <h2 className="text-2xl font-bold mb-6 text-center">{tDual('Contact Information', 'معلومات التواصل')}</h2>
            <p className="text-muted-foreground mb-8 text-center">
              {tDual('Feel free to reach out through any of these channels. I typically respond within 24 hours.', 'تواصل عبر أي من هذه القنوات، وعادة أرد خلال 24 ساعة.')}
            </p>

            <div className="grid sm:grid-cols-2 gap-6 mb-8">
              {settings.contactInfo.email && (
                <a 
                  href={`mailto:${settings.contactInfo.email}`}
                  className="card-elevated p-6 flex items-center gap-4 hover:border-primary/50 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">{tDual('Email', 'البريد الإلكتروني')}</div>
                    <div className="font-medium break-all">{settings.contactInfo.email}</div>
                  </div>
                </a>
              )}

              {settings.contactInfo.phone && (
                <a 
                  href={`tel:${settings.contactInfo.phone}`}
                  className="card-elevated p-6 flex items-center gap-4 hover:border-primary/50 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">{tDual('Phone', 'الهاتف')}</div>
                    <div className="font-medium">{settings.contactInfo.phone}</div>
                  </div>
                </a>
              )}

              {settings.contactInfo.location && (
                <div className="card-elevated p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">{tDual('Location', 'الموقع')}</div>
                    <div className="font-medium">{t(settings.contactInfo.location)}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="text-center">
              <h3 className="font-semibold mb-4">{tDual('Follow Me', 'تابعني')}</h3>
              <div className="flex justify-center gap-3">
                {settings.contactInfo.linkedin && settings.contactInfo.linkedin !== '#' && (
                  <a 
                    href={settings.contactInfo.linkedin} 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    <Linkedin className="h-5 w-5" />
                  </a>
                )}
                {settings.contactInfo.github && settings.contactInfo.github !== '#' && (
                  <a 
                    href={settings.contactInfo.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    <Github className="h-5 w-5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
