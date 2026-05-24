import React from 'react';
import { Mail, MapPin, Phone, Linkedin, Github, MessageCircleMore, Clock3, BadgeCheck, ArrowRight } from 'lucide-react';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';

const Contact: React.FC = () => {
  const { settings } = useSiteSettings();
  const { t, tDual } = useLanguage();

  return (
    <div className="min-h-screen pt-20">
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-5xl mx-auto">
            <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] items-stretch">
              <div className="card-elevated overflow-hidden border border-border/60 bg-gradient-to-br from-card via-card to-accent/10 p-6 md:p-10">
                <div className="space-y-6">
                  <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                    <MessageCircleMore className="h-4 w-4" />
                    {tDual('Get in Touch', 'تواصل معي')}
                  </span>
                  <div className="space-y-4">
                    <h1 className="text-4xl md:text-6xl font-bold leading-[1.05]">
                      {tDual("Let's", 'لنتواصل')} <span className="gradient-text">{tDual('Connect', 'معًا')}</span>
                    </h1>
                    <p className="max-w-2xl text-base md:text-lg text-muted-foreground">
                      {tDual('Have a project in mind or want to discuss data, dashboards, or engineering work? Send a message and I will reply as soon as possible.', 'هل لديك مشروع أو تريد مناقشة البيانات أو لوحات المعلومات أو الأعمال الهندسية؟ أرسل رسالة وسأرد عليك في أقرب وقت ممكن.')}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                      <BadgeCheck className="mb-3 h-5 w-5 text-primary" />
                      <p className="text-sm font-semibold">{tDual('Clear Communication', 'تواصل واضح')}</p>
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
                    <a href={`mailto:${settings.contactInfo.email || ''}`}>
                      {tDual('Send Email', 'أرسل بريدًا')} <ArrowRight className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="card-elevated p-6 md:p-8 border border-border/60 bg-card/90">
                  <h2 className="text-2xl font-bold mb-2">{tDual('Contact Information', 'معلومات التواصل')}</h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    {tDual('Choose the channel that is easiest for you.', 'اختر القناة الأسهل لك.')}
                  </p>

                  <div className="grid gap-4">
                    {settings.contactInfo.email && (
                      <a href={`mailto:${settings.contactInfo.email}`} className="rounded-2xl border border-border/60 bg-background/80 p-4 transition-transform hover:-translate-y-1">
                        <div className="flex items-center gap-4">
                          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Mail className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground">{tDual('Email', 'البريد الإلكتروني')}</div>
                            <div className="font-medium break-all">{settings.contactInfo.email}</div>
                          </div>
                        </div>
                      </a>
                    )}

                    {settings.contactInfo.phone && (
                      <a href={`tel:${settings.contactInfo.phone}`} className="rounded-2xl border border-border/60 bg-background/80 p-4 transition-transform hover:-translate-y-1">
                        <div className="flex items-center gap-4">
                          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Phone className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground">{tDual('Phone', 'الهاتف')}</div>
                            <div className="font-medium">{settings.contactInfo.phone}</div>
                          </div>
                        </div>
                      </a>
                    )}

                    {settings.contactInfo.location && (
                      <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                        <div className="flex items-center gap-4">
                          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <MapPin className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground">{tDual('Location', 'الموقع')}</div>
                            <div className="font-medium">{t(settings.contactInfo.location)}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="card-elevated p-6 md:p-8 border border-border/60 bg-card/90">
                  <h3 className="font-semibold mb-4">{tDual('Follow Me', 'تابعني')}</h3>
                  <div className="flex gap-3">
                    {settings.contactInfo.linkedin && settings.contactInfo.linkedin !== '#' && (
                      <a href={settings.contactInfo.linkedin} target="_blank" rel="noopener noreferrer" className="flex-1 rounded-2xl bg-secondary px-4 py-3 text-center transition-colors hover:bg-primary hover:text-primary-foreground">
                        <Linkedin className="mx-auto h-5 w-5" />
                      </a>
                    )}
                    {settings.contactInfo.github && settings.contactInfo.github !== '#' && (
                      <a href={settings.contactInfo.github} target="_blank" rel="noopener noreferrer" className="flex-1 rounded-2xl bg-secondary px-4 py-3 text-center transition-colors hover:bg-primary hover:text-primary-foreground">
                        <Github className="mx-auto h-5 w-5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="text-center">
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
