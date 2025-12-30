import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ContactInfo {
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  twitter: string;
}

export interface AboutContent {
  tagline: string;
  title: string;
  description: string;
  longDescription: string;
  experience: string;
  imageUrl: string;
}

export interface HomeContent {
  tagline: string;
  greeting: string;
  description: string;
  stats: { value: string; label: string }[];
  services: { title: string; description: string; icon: string }[];
}

export interface SiteSettings {
  id?: string;
  ownerName: string;
  logoUrl: string;
  resumeUrl: string;
  adminPassword: string;
  projectCategories: string[];
  contactInfo: ContactInfo;
  aboutContent: AboutContent;
  homeContent: HomeContent;
}

interface SiteSettingsContextType {
  settings: SiteSettings;
  loading: boolean;
  updateSettings: (updates: Partial<SiteSettings>) => Promise<void>;
  updateContactInfo: (updates: Partial<ContactInfo>) => Promise<void>;
  updateAboutContent: (updates: Partial<AboutContent>) => Promise<void>;
  updateHomeContent: (updates: Partial<HomeContent>) => Promise<void>;
  checkAdminPassword: (password: string) => boolean;
}

const defaultSettings: SiteSettings = {
  ownerName: 'Osama Mohamed Abd El Mohsen',
  logoUrl: '',
  resumeUrl: '',
  adminPassword: '!IamThuHunter!',
  projectCategories: ['Business Intelligence', 'Machine Learning', 'Data Engineering'],
  contactInfo: {
    email: 'osama@example.com',
    phone: '+20 123 456 7890',
    location: 'Cairo, Egypt',
    linkedin: '#',
    github: '#',
    twitter: '#',
  },
  aboutContent: {
    tagline: 'About Me',
    title: 'Passionate About Data-Driven Solutions',
    description:
      "I'm a dedicated data analyst with a passion for transforming complex datasets into meaningful insights that drive business decisions.",
    longDescription:
      'With expertise in statistical analysis, machine learning, and data visualization, I help organizations unlock the full potential of their data. My approach combines technical rigor with creative problem-solving to deliver solutions that make a real impact.',
    experience: '5+',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600',
  },
  homeContent: {
    tagline: 'Data Analyst & Insights Specialist',
    greeting: 'Transforming raw data into actionable insights.',
    description:
      'Transforming raw data into actionable insights. I help businesses make data-driven decisions through advanced analytics and visualization.',
    stats: [
      { value: '50+', label: 'Projects Completed' },
      { value: '1M+', label: 'Data Points Analyzed' },
      { value: '98%', label: 'Client Satisfaction' },
      { value: '5+', label: 'Years Experience' },
    ],
    services: [
      { title: 'Data Analysis', description: 'Deep dive into your data to uncover patterns, trends, and opportunities for growth.', icon: '📊' },
      { title: 'Visualization', description: 'Create stunning dashboards and reports that make data easy to understand.', icon: '📈' },
      { title: 'Predictive Modeling', description: 'Build machine learning models to forecast trends and predict outcomes.', icon: '🤖' },
    ],
  },
};

// Helpers to convert between DB row and SiteSettings
function rowToSettings(row: Record<string, unknown>): SiteSettings {
  return {
    id: row.id as string,
    ownerName: (row.owner_name as string) || defaultSettings.ownerName,
    logoUrl: (row.logo_url as string) || '',
    resumeUrl: (row.resume_url as string) || '',
    adminPassword: (row.admin_password as string) || defaultSettings.adminPassword,
    projectCategories: (row.project_categories as string[]) || defaultSettings.projectCategories,
    contactInfo: {
      email: (row.contact_email as string) || defaultSettings.contactInfo.email,
      phone: (row.contact_phone as string) || defaultSettings.contactInfo.phone,
      location: (row.contact_location as string) || defaultSettings.contactInfo.location,
      linkedin: (row.contact_linkedin as string) || defaultSettings.contactInfo.linkedin,
      github: (row.contact_github as string) || defaultSettings.contactInfo.github,
      twitter: (row.contact_twitter as string) || defaultSettings.contactInfo.twitter,
    },
    aboutContent: {
      tagline: (row.about_tagline as string) || defaultSettings.aboutContent.tagline,
      title: (row.about_title as string) || defaultSettings.aboutContent.title,
      description: (row.about_description as string) || defaultSettings.aboutContent.description,
      longDescription: (row.about_long_description as string) || defaultSettings.aboutContent.longDescription,
      experience: (row.about_experience as string) || defaultSettings.aboutContent.experience,
      imageUrl: (row.about_image_url as string) || defaultSettings.aboutContent.imageUrl,
    },
    homeContent: {
      tagline: (row.home_tagline as string) || defaultSettings.homeContent.tagline,
      greeting: defaultSettings.homeContent.greeting,
      description: (row.home_description as string) || defaultSettings.homeContent.description,
      stats: defaultSettings.homeContent.stats,
      services: defaultSettings.homeContent.services,
    },
  };
}

function settingsToRow(s: Partial<SiteSettings>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (s.ownerName !== undefined) row.owner_name = s.ownerName;
  if (s.logoUrl !== undefined) row.logo_url = s.logoUrl;
  if (s.resumeUrl !== undefined) row.resume_url = s.resumeUrl;
  if (s.adminPassword !== undefined) row.admin_password = s.adminPassword;
  if (s.projectCategories !== undefined) row.project_categories = s.projectCategories;
  if (s.contactInfo) {
    if (s.contactInfo.email !== undefined) row.contact_email = s.contactInfo.email;
    if (s.contactInfo.phone !== undefined) row.contact_phone = s.contactInfo.phone;
    if (s.contactInfo.location !== undefined) row.contact_location = s.contactInfo.location;
    if (s.contactInfo.linkedin !== undefined) row.contact_linkedin = s.contactInfo.linkedin;
    if (s.contactInfo.github !== undefined) row.contact_github = s.contactInfo.github;
    if (s.contactInfo.twitter !== undefined) row.contact_twitter = s.contactInfo.twitter;
  }
  if (s.aboutContent) {
    if (s.aboutContent.tagline !== undefined) row.about_tagline = s.aboutContent.tagline;
    if (s.aboutContent.title !== undefined) row.about_title = s.aboutContent.title;
    if (s.aboutContent.description !== undefined) row.about_description = s.aboutContent.description;
    if (s.aboutContent.longDescription !== undefined) row.about_long_description = s.aboutContent.longDescription;
    if (s.aboutContent.experience !== undefined) row.about_experience = s.aboutContent.experience;
    if (s.aboutContent.imageUrl !== undefined) row.about_image_url = s.aboutContent.imageUrl;
  }
  if (s.homeContent) {
    if (s.homeContent.tagline !== undefined) row.home_tagline = s.homeContent.tagline;
    if (s.homeContent.description !== undefined) row.home_description = s.homeContent.description;
  }
  return row;
}

const SiteSettingsContext = createContext<SiteSettingsContextType | undefined>(undefined);

export const SiteSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    const { data, error } = await supabase.from('site_settings').select('*').limit(1).maybeSingle();
    if (error) {
      console.error('Error fetching site settings:', error);
    }
    if (data) {
      setSettings(rowToSettings(data));
    } else {
      // No settings row exists yet. Create one with defaults.
      const { data: inserted, error: insertErr } = await supabase
        .from('site_settings')
        .insert([settingsToRow(defaultSettings)])
        .select()
        .single();
      if (insertErr) {
        console.error('Error inserting default settings:', insertErr);
      } else if (inserted) {
        setSettings(rowToSettings(inserted));
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const persist = async (updates: Record<string, unknown>) => {
    if (!settings.id) {
      await fetchSettings();
    }
    const { error } = await supabase.from('site_settings').update(updates).eq('id', settings.id);
    if (error) {
      console.error('Error updating site settings:', error);
    }
  };

  const updateSettings = async (updates: Partial<SiteSettings>) => {
    const row = settingsToRow(updates);
    await persist(row);
    setSettings(prev => ({ ...prev, ...updates }));
  };

  const updateContactInfo = async (updates: Partial<ContactInfo>) => {
    const row = settingsToRow({ contactInfo: { ...settings.contactInfo, ...updates } });
    await persist(row);
    setSettings(prev => ({ ...prev, contactInfo: { ...prev.contactInfo, ...updates } }));
  };

  const updateAboutContent = async (updates: Partial<AboutContent>) => {
    const row = settingsToRow({ aboutContent: { ...settings.aboutContent, ...updates } });
    await persist(row);
    setSettings(prev => ({ ...prev, aboutContent: { ...prev.aboutContent, ...updates } }));
  };

  const updateHomeContent = async (updates: Partial<HomeContent>) => {
    // Persist tagline and description to DB
    const row = settingsToRow({ homeContent: { ...settings.homeContent, ...updates } });
    await persist(row);
    setSettings(prev => ({ ...prev, homeContent: { ...prev.homeContent, ...updates } }));
  };

  const checkAdminPassword = (password: string): boolean => {
    return password === settings.adminPassword;
  };

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        loading,
        updateSettings,
        updateContactInfo,
        updateAboutContent,
        updateHomeContent,
        checkAdminPassword,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => {
  const context = useContext(SiteSettingsContext);
  if (!context) throw new Error('useSiteSettings must be used within SiteSettingsProvider');
  return context;
};
