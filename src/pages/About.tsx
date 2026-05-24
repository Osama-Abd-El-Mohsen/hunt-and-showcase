import React from 'react';
import { FileText, MapPin, Mail, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';

const getResumePreviewSrc = (resumeUrl: string) => {
  if (resumeUrl.startsWith('data:application/pdf')) {
    return resumeUrl;
  }

  try {
    const url = new URL(resumeUrl);
    if (url.hostname.includes('drive.google.com')) {
      const fileIdFromPath = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1];
      const fileIdFromQuery = url.searchParams.get('id');
      const fileId = fileIdFromPath || fileIdFromQuery;
      if (fileId) {
        return `https://drive.google.com/file/d/${fileId}/preview`;
      }
    }
  } catch {
    // Fall back to the configured URL as-is.
  }

  return resumeUrl;
};

const About: React.FC = () => {
  const { settings } = useSiteSettings();
  const { t, tDual } = useLanguage();
  const aboutTitle = t(settings.widgetTitles['about-me']);
  const [aboutFirstWord, ...aboutRest] = aboutTitle.split(' ');
  const aboutRemainder = aboutRest.join(' ');
  const resumePreviewSrc = getResumePreviewSrc(settings.resumeUrl);

  return (
    <div className="min-h-screen pt-20">
      {/* Hero Section */}
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 data-dots opacity-30" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.8fr)] gap-12 items-center">
            <div className="animate-slide-up">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                <span className="text-foreground">{aboutFirstWord}</span>{' '}
                <span className="gradient-text">{aboutRemainder}</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-6">
                {tDual("I'm", 'أنا')} {t(settings.ownerName)}, {t(settings.aboutContent.description)}
              </p>
              <p className="text-muted-foreground mb-8">
                {t(settings.aboutContent.longDescription)}
              </p>
              
              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary" />
                  {t(settings.contactInfo.location)}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 text-primary" />
                  {settings.contactInfo.email}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 text-primary" />
                    {t(settings.aboutContent.experience)} {t(settings.widgetTitles['years-experience'])}
                </div>
              </div>

              {settings.resumeUrl ? (
                <Button asChild className="glow-effect">
                  <a href="#resume-preview">
                    <FileText className="mr-2 h-4 w-4" />
                    {tDual('Preview Resume', 'معاينة السيرة الذاتية')}
                  </a>
                </Button>
              ) : (
                <Button className="glow-effect" disabled>
                  <FileText className="mr-2 h-4 w-4" />
                  {tDual('Resume Coming Soon', 'السيرة الذاتية قريباً')}
                </Button>
              )}
            </div>

            <div className="relative mx-auto w-full max-w-sm animate-fade-in lg:max-w-xs">
              <div className="aspect-[4/5] rounded-3xl overflow-hidden card-elevated ring-1 ring-border/50">
                <img
                  src={settings.aboutContent.imageUrl}
                  alt={t(settings.ownerName)}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -left-4 rounded-2xl p-3 card-elevated bg-background/95 backdrop-blur-sm border border-border/60">
                <div className="text-2xl font-bold gradient-text leading-none">{t(settings.aboutContent.experience)}</div>
                <div className="text-sm text-muted-foreground">{tDual('Years of Experience', 'سنوات الخبرة')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {settings.resumeUrl && (
        <section id="resume-preview" className="py-20 bg-card border-y border-border/50">
          <div className="container mx-auto px-4 md:px-6">
            <div className="max-w-5xl mx-auto">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold">{tDual('Resume Preview', 'معاينة السيرة الذاتية')}</h2>
                  <p className="text-muted-foreground mt-2">
                    {tDual('Preview the CV directly on this page.', 'يمكنك معاينة السيرة الذاتية مباشرة في هذه الصفحة.')}
                  </p>
                </div>
                <Button asChild variant="outline">
                  <a href={settings.resumeUrl} target="_blank" rel="noopener noreferrer">
                    {tDual('Open in New Tab', 'فتح في نافذة جديدة')}
                  </a>
                </Button>
              </div>

              <div className="overflow-hidden rounded-3xl border border-border/60 bg-background shadow-2xl">
                <div className="flex items-center justify-between gap-4 border-b border-border/60 bg-background/80 px-4 py-3 backdrop-blur">
                  <div>
                    <p className="text-sm font-medium">{tDual('Interactive CV Preview', 'معاينة السيرة الذاتية')}</p>
                    <p className="text-xs text-muted-foreground">
                      {tDual('Use the open button if your browser blocks embedded PDFs.', 'استخدم زر الفتح إذا منع المتصفح المعاينة المضمنة.')}
                    </p>
                  </div>
                </div>
                <div className="h-[78vh] min-h-[620px] bg-muted/30">
                  <iframe
                    src={resumePreviewSrc}
                    title={tDual('Resume preview', 'معاينة السيرة الذاتية')}
                    className="h-full w-full"
                  />
                </div>
              </div>

              <p className="mt-4 text-sm text-muted-foreground">
                {resumePreviewSrc !== settings.resumeUrl
                  ? tDual('This preview uses the Google Drive preview link. Make sure the file is shared as Anyone with the link can view.', 'تستخدم هذه المعاينة رابط Google Drive. تأكد أن الملف مضبوط على Anyone with the link can view.')
                  : tDual('If the embedded preview still fails, open the CV in a new tab.', 'إذا فشلت المعاينة المضمنة، افتح السيرة الذاتية في نافذة جديدة.')}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Experience Section */}
      <section className="py-20 bg-card border-y border-border/50">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold mb-12 text-center">{t(settings.widgetTitles['experience-education'])}</h2>
          
          <div className="max-w-3xl mx-auto space-y-8">
            {settings.aboutContent.experienceItems.map((item, index) => (
              <div key={index} className="flex gap-4 md:gap-6 group">
                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 rounded-full bg-primary glow-effect" />
                  {index < settings.aboutContent.experienceItems.length - 1 && <div className="w-0.5 h-full bg-border mt-2" />}
                </div>
                <div className="pb-8">
                  <div className="text-sm text-primary font-medium mb-1">{t(item.period)}</div>
                  <h3 className="text-xl font-semibold mb-1">{t(item.title)}</h3>
                  <div className="text-muted-foreground text-sm mb-2">{t(item.company)}</div>
                  <p className="text-muted-foreground text-sm">{t(item.description)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold mb-12 text-center">{t(settings.widgetTitles['my-values'])}</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Data Integrity',
                description: 'Ensuring accuracy and reliability in every analysis I deliver.',
                icon: '🎯',
              },
              {
                title: 'Continuous Learning',
                description: 'Always exploring new tools, techniques, and methodologies.',
                icon: '📚',
              },
              {
                title: 'Clear Communication',
                description: 'Translating complex findings into actionable insights.',
                icon: '💬',
              },
            ].map((value, index) => (
              <div key={index} className="card-elevated p-8 text-center">
                <div className="text-4xl mb-4">{value.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                <p className="text-muted-foreground text-sm">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
