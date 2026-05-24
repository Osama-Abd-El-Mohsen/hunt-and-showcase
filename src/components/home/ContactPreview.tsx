import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone, MessageCircleMore, Globe2, BadgeCheck, Clock3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';

const ContactPreview: React.FC = () => {
  const { settings } = useSiteSettings();
  const { t, tDual } = useLanguage();

  return (
    <section className="py-20 md:py-32">
      <div className="container mx-auto px-4 md:px-6">
        <div className="card-elevated overflow-hidden border border-border/60 bg-gradient-to-br from-card via-card to-accent/10">
          <div className="grid gap-8 p-6 md:grid-cols-[1.1fr_0.9fr] md:p-10">
            <div className="space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                <MessageCircleMore className="h-4 w-4" />
                {tDual('Get in Touch', 'تواصل معي')}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                {tDual("Let's Connect", 'تواصل معي')}
              </h2>
              <p className="max-w-xl text-muted-foreground">
                {tDual('Have a project in mind? I would love to hear from you and help turn it into a polished result.', 'هل لديك مشروع في بالك؟ يسعدني سماع فكرتك وتحويلها إلى نتيجة مميزة.')}
              </p>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                  <BadgeCheck className="mb-3 h-5 w-5 text-primary" />
                  <p className="text-sm font-semibold">{tDual('Fast Response', 'رد سريع')}</p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                  <Clock3 className="mb-3 h-5 w-5 text-primary" />
                  <p className="text-sm font-semibold">{tDual('Usually within 24h', 'عادة خلال 24 ساعة')}</p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                  <ArrowRight className="mb-3 h-5 w-5 text-primary" />
                  <p className="text-sm font-semibold">{tDual('Open to opportunities', 'مفتوح للفرص')}</p>
                </div>
              </div>

              <Button asChild size="lg" className="glow-effect">
                <Link to="/contact">
                  {tDual('Contact Me', 'تواصل معي')} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-4">
              {settings.contactInfo.email && (
                <a
                  href={`mailto:${settings.contactInfo.email}`}
                  className="rounded-2xl border border-border/60 bg-background/85 p-5 transition-transform hover:-translate-y-1"
                >
                  <div className="mb-3 inline-flex items-center justify-center rounded-xl bg-primary/10 p-3 text-primary">
                    <Mail className="h-5 w-5" />
                  </div>
                  <p className="text-sm text-muted-foreground">{tDual('Email', 'البريد الإلكتروني')}</p>
                  <p className="mt-1 break-all text-base font-semibold">{settings.contactInfo.email}</p>
                </a>
              )}
              {settings.contactInfo.phone && (
                <a
                  href={`tel:${settings.contactInfo.phone}`}
                  className="rounded-2xl border border-border/60 bg-background/85 p-5 transition-transform hover:-translate-y-1"
                >
                  <div className="mb-3 inline-flex items-center justify-center rounded-xl bg-primary/10 p-3 text-primary">
                    <Phone className="h-5 w-5" />
                  </div>
                  <p className="text-sm text-muted-foreground">{tDual('Phone', 'الهاتف')}</p>
                  <p className="mt-1 text-base font-semibold">{settings.contactInfo.phone}</p>
                </a>
              )}
              {settings.contactInfo.location && (
                <div className="rounded-2xl border border-border/60 bg-background/85 p-5">
                  <div className="mb-3 inline-flex items-center justify-center rounded-xl bg-primary/10 p-3 text-primary">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <p className="text-sm text-muted-foreground">{tDual('Location', 'الموقع')}</p>
                  <p className="mt-1 text-base font-semibold">{t(settings.contactInfo.location)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactPreview;
