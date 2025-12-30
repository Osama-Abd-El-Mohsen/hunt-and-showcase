import React, { createContext, useContext, useState, useEffect } from 'react';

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
  ownerName: string;
  logoUrl: string;
  adminPassword: string;
  projectCategories: string[];
  contactInfo: ContactInfo;
  aboutContent: AboutContent;
  homeContent: HomeContent;
}

interface SiteSettingsContextType {
  settings: SiteSettings;
  updateSettings: (updates: Partial<SiteSettings>) => void;
  updateContactInfo: (updates: Partial<ContactInfo>) => void;
  updateAboutContent: (updates: Partial<AboutContent>) => void;
  updateHomeContent: (updates: Partial<HomeContent>) => void;
  checkAdminPassword: (password: string) => boolean;
}

const defaultSettings: SiteSettings = {
  ownerName: 'Osama Mohamed Abd El Mohsen',
  logoUrl: '',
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
    description: "I'm a dedicated data analyst with a passion for transforming complex datasets into meaningful insights that drive business decisions.",
    longDescription: 'With expertise in statistical analysis, machine learning, and data visualization, I help organizations unlock the full potential of their data. My approach combines technical rigor with creative problem-solving to deliver solutions that make a real impact.',
    experience: '5+',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600',
  },
  homeContent: {
    tagline: 'Data Analyst & Insights Specialist',
    greeting: 'Transforming raw data into actionable insights. I help businesses make data-driven decisions through advanced analytics and visualization.',
    description: 'Transforming raw data into actionable insights. I help businesses make data-driven decisions through advanced analytics and visualization.',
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

const SiteSettingsContext = createContext<SiteSettingsContextType | undefined>(undefined);

export const SiteSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(() => {
    const saved = localStorage.getItem('portfolio-site-settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...defaultSettings, ...parsed };
    }
    return defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem('portfolio-site-settings', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = (updates: Partial<SiteSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  const updateContactInfo = (updates: Partial<ContactInfo>) => {
    setSettings(prev => ({ ...prev, contactInfo: { ...prev.contactInfo, ...updates } }));
  };

  const updateAboutContent = (updates: Partial<AboutContent>) => {
    setSettings(prev => ({ ...prev, aboutContent: { ...prev.aboutContent, ...updates } }));
  };

  const updateHomeContent = (updates: Partial<HomeContent>) => {
    setSettings(prev => ({ ...prev, homeContent: { ...prev.homeContent, ...updates } }));
  };

  const checkAdminPassword = (password: string): boolean => {
    return password === settings.adminPassword;
  };

  return (
    <SiteSettingsContext.Provider value={{
      settings,
      updateSettings,
      updateContactInfo,
      updateAboutContent,
      updateHomeContent,
      checkAdminPassword,
    }}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => {
  const context = useContext(SiteSettingsContext);
  if (!context) throw new Error('useSiteSettings must be used within SiteSettingsProvider');
  return context;
};
