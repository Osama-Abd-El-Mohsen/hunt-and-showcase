import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';

const ContactPreview: React.FC = () => {
  const { settings } = useSiteSettings();

  return (
    <section className="py-20 md:py-32">
      <div className="container mx-auto px-4 md:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            Get in Touch
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Let's Work <span className="gradient-text">Together</span>
          </h2>
          <p className="text-muted-foreground mb-12 max-w-2xl mx-auto">
            Have a project in mind or just want to chat about data? I'd love to hear from you.
          </p>

          <div className="grid sm:grid-cols-3 gap-6 mb-12">
            <div className="card-elevated p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div className="text-sm text-muted-foreground mb-1">Email</div>
              <div className="font-medium text-sm">{settings.contactInfo.email}</div>
            </div>

            <div className="card-elevated p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Phone className="h-5 w-5 text-primary" />
              </div>
              <div className="text-sm text-muted-foreground mb-1">Phone</div>
              <div className="font-medium text-sm">{settings.contactInfo.phone}</div>
            </div>

            <div className="card-elevated p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div className="text-sm text-muted-foreground mb-1">Location</div>
              <div className="font-medium text-sm">{settings.contactInfo.location}</div>
            </div>
          </div>

          <Button asChild size="lg" className="glow-effect">
            <Link to="/contact">
              Send a Message <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default ContactPreview;
