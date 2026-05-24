import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseStub } from '@/integrations/supabase/client';

export interface ContactInfo {
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  twitter: string;
}

export interface ExperienceItem {
  title: string;
  company: string;
  period: string;
  description: string;
  type: 'work' | 'education';
}

export interface AboutContent {
  tagline: string;
  title: string;
  description: string;
  longDescription: string;
  experience: string;
  imageUrl: string;
  experienceItems: ExperienceItem[];
}

export interface HomeContent {
  tagline: string;
  greeting: string;
  description: string;
}

export interface Skill {
  name: string;
  level?: number;
  category: string;
  subCategory: string;
}

export interface Certification {
  title: string;
  issuer: string;
  year: string;
  imageUrl?: string;
}

export interface SiteSettings {
  id?: string;
  ownerName: string;
  logoUrl: string;
  resumeUrl: string;
  adminPassword: string;
  projectCategories: string[];
  projectSubCategories: Record<string, string[]>;
  projectTypeTemplates?: Record<string, string[]>;
  contactInfo: ContactInfo;
  aboutContent: AboutContent;
  homeContent: HomeContent;
  skills: Skill[];
  certifications: Certification[];
  footerTagline: string;
  homeWidgetOrder: string[];
  widgetTitles: WidgetTitles;
}

interface SiteSettingsContextType {
  settings: SiteSettings;
  loading: boolean;
  updateSettings: (updates: Partial<SiteSettings>) => Promise<boolean>;
  updateContactInfo: (updates: Partial<ContactInfo>) => Promise<boolean>;
  updateAboutContent: (updates: Partial<AboutContent>) => Promise<boolean>;
  updateHomeContent: (updates: Partial<HomeContent>) => Promise<boolean>;
  updateSkills: (skills: Skill[]) => Promise<boolean>;
  updateCertifications: (certifications: Certification[]) => Promise<boolean>;
  checkAdminPassword: (password: string) => boolean;
}

const defaultSkills: Skill[] = [
  { name: 'AutoCAD', level: 95, category: 'MEP Skills', subCategory: 'AutoCAD' },
  { name: 'Python', level: 95, category: 'Programming Skills', subCategory: 'Machine Learning' },
  { name: 'SQL', level: 90, category: 'Programming Skills', subCategory: 'Data Analysis' },
  { name: 'R', level: 80, category: 'Programming Skills', subCategory: 'Data Analysis' },
  { name: 'Tableau', level: 90, category: 'Programming Skills', subCategory: 'Visualizations' },
  { name: 'Power BI', level: 85, category: 'Programming Skills', subCategory: 'Visualizations' },
  { name: 'Pandas', level: 95, category: 'Programming Skills', subCategory: 'Data Analysis' },
  { name: 'Scikit-learn', level: 88, category: 'Programming Skills', subCategory: 'Machine Learning' },
];

const defaultCertifications: Certification[] = [
  { title: 'Google Data Analytics', issuer: 'Google', year: '2023' },
  { title: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', year: '2022' },
  { title: 'Tableau Desktop Specialist', issuer: 'Tableau', year: '2022' },
];

export interface WidgetTitles {
  'projects-carousel': string;
  'skills-preview': string;
  'skills-technologies': string;
  'about-section': string;
  'contact-section': string;
  'hero-get-in-touch': string;
  'featured-projects': string;
  'get-in-touch': string;
  'contact-information': string;
  'about-me': string;
  'skills-expertise': string;
  'view-all-projects': string;
  'my-work': string;
  'featured': string;
  'projects': string;
  'ml-projects': string;
  'data-analysis': string;
  'mep-projects': string;
  'all-types': string;
  'all-categories': string;
  'no-projects-found': string;
  'follow-me': string;
  'experience-education': string;
  'my-values': string;
  'years-experience': string;
  'years-of-experience': string;
  'project-details': string;
  'dashboard-reports': string;
  'project-steps': string;
  'try-the-model': string;
  'live-model-demo': string;
  'view-full-project': string;
  'code': string;
  'view-report': string;
}

const localized = (en: string, ar: string) => JSON.stringify({ en, ar });

const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string');

const isRecordOfStringArrays = (value: unknown): value is Record<string, string[]> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.values(value as Record<string, unknown>).every(item => isStringArray(item));
};

const isRecordOfStrings = (value: unknown): value is Record<string, string> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.values(value as Record<string, unknown>).every(item => typeof item === 'string');
};

const isExperienceItems = (value: unknown): value is ExperienceItem[] => {
  if (!Array.isArray(value)) return false;

  return value.every(item => {
    if (!item || typeof item !== 'object') return false;
    const candidate = item as Record<string, unknown>;
    return (
      typeof candidate.title === 'string' &&
      typeof candidate.company === 'string' &&
      typeof candidate.period === 'string' &&
      typeof candidate.description === 'string' &&
      (candidate.type === 'work' || candidate.type === 'education')
    );
  });
};

const isSkillArray = (value: unknown): value is Skill[] => {
  if (!Array.isArray(value)) return false;

  return value.every(item => {
    if (!item || typeof item !== 'object') return false;
    const candidate = item as Record<string, unknown>;
    return (
      typeof candidate.name === 'string' &&
      typeof candidate.level === 'number' &&
      typeof candidate.category === 'string'
    );
  });
};

const normalizeSkill = (skill: Skill | (Record<string, unknown> & { name?: unknown; level?: unknown; category?: unknown; subCategory?: unknown })): Skill => {
  const category = typeof skill.category === 'string' ? skill.category : 'Programming Skills';
  const subCategory = typeof skill.subCategory === 'string' ? skill.subCategory : '';

  if (category === 'MEP Skills' || category === 'MEP') {
    return {
      name: typeof skill.name === 'string' ? skill.name : '',
      level: typeof skill.level === 'number' ? skill.level : 80,
      category: 'MEP Skills',
      subCategory: subCategory || 'AutoCAD',
    };
  }

  if (
    category === 'Programming Skills' ||
    category === 'Visualization Skills' ||
    category === 'Data Analysis Skills' ||
    category === 'Machine Learning Skills'
  ) {
    const legacyMap: Record<string, string> = {
      'Programming Skills': 'Programming',
      'Visualization Skills': 'Visualizations',
      'Data Analysis Skills': 'Data Analysis',
      'Machine Learning Skills': 'Machine Learning',
    };

    return {
      name: typeof skill.name === 'string' ? skill.name : '',
      level: typeof skill.level === 'number' ? skill.level : 80,
      category: 'Programming Skills',
      subCategory: subCategory || legacyMap[category] || 'Programming',
    };
  }

  return {
    name: typeof skill.name === 'string' ? skill.name : '',
    level: typeof skill.level === 'number' ? skill.level : 80,
    category,
    subCategory: subCategory || 'General',
  };
};

const isCertificationArray = (value: unknown): value is Certification[] => {
  if (!Array.isArray(value)) return false;

  return value.every(item => {
    if (!item || typeof item !== 'object') return false;
    const candidate = item as Record<string, unknown>;
    return (
      typeof candidate.title === 'string' &&
      typeof candidate.issuer === 'string' &&
      typeof candidate.year === 'string'
    );
  });
};

const normalizeWidgetTitles = (value: unknown): WidgetTitles => ({
  ...defaultSettings.widgetTitles,
  ...(isRecordOfStrings(value) ? value : {}),
});

const normalizeSettings = (row: Record<string, unknown>): SiteSettings => {
  const skills = row.skills;
  const certifications = row.certifications;
  const projectSubCategories = row.project_sub_categories;
  const widgetTitles = row.widget_titles;
  const projectTypeTemplates = row.project_type_templates;
  const experienceItems = row.about_experience_items;
  const homeWidgetOrder = row.home_widget_order;

  return {
    id: row.id as string,
    ownerName: (row.owner_name as string) || defaultSettings.ownerName,
    logoUrl: (row.logo_url as string) || '',
    resumeUrl: (row.resume_url as string) || '',
    adminPassword: (row.admin_password as string) || defaultSettings.adminPassword,
    projectCategories: isStringArray(row.project_categories) ? row.project_categories : defaultSettings.projectCategories,
    // Merge DB-provided subcategories with defaults to ensure new types like MEP are present
    projectSubCategories: {
      ...defaultSettings.projectSubCategories,
      ...(isRecordOfStringArrays(projectSubCategories) ? projectSubCategories : {}),
    },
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
      experienceItems: isExperienceItems(experienceItems) ? experienceItems : defaultSettings.aboutContent.experienceItems,
    },
    homeContent: {
      tagline: (row.home_tagline as string) || defaultSettings.homeContent.tagline,
      greeting: defaultSettings.homeContent.greeting,
      description: (row.home_description as string) || defaultSettings.homeContent.description,
    },
    skills: isSkillArray(skills) && skills.length > 0 ? skills.map(normalizeSkill) : defaultSettings.skills,
    certifications: isCertificationArray(certifications) && certifications.length > 0 ? certifications : defaultCertifications,
    footerTagline: (row.footer_tagline as string) || '',
    homeWidgetOrder: isStringArray(homeWidgetOrder) && homeWidgetOrder.length > 0 ? homeWidgetOrder : defaultSettings.homeWidgetOrder,
    widgetTitles: normalizeWidgetTitles(widgetTitles),
    projectTypeTemplates: isRecordOfStringArrays(projectTypeTemplates)
      ? projectTypeTemplates
      : defaultSettings.projectTypeTemplates,
  };
};

const defaultSettings: SiteSettings = {
  ownerName: 'Osama Mohamed Abd El Mohsen',
  logoUrl: '',
  resumeUrl: '',
  adminPassword: '!IamThuHunter!',
  projectCategories: ['ML', 'Data Analysis', 'MEP'],
  projectSubCategories: {
    'ML': ['Classification', 'Regression', 'NLP', 'Computer Vision', 'Time Series', 'Clustering'],
    'Data Analysis': ['Data Visualization', 'Business Intelligence', 'Data Engineering', 'Statistical Analysis', 'Exploratory Analysis'],
    'MEP': ['HVAC', 'FireFighthing', 'Plumbing'],
  },
  projectTypeTemplates: {
    'ML': ['title', 'description', 'image', 'embedLink', 'markdownContent'],
    'Data Analysis': ['title', 'description', 'image', 'gallery'],
    'MEP': ['title', 'description', 'image', 'steps'],
  },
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
    experienceItems: [
      {
        title: 'Senior Data Analyst',
        company: 'Tech Solutions Inc.',
        period: '2022 - Present',
        description: 'Leading data analytics initiatives and building predictive models for enterprise clients.',
        type: 'work',
      },
      {
        title: 'Data Analyst',
        company: 'Analytics Pro',
        period: '2020 - 2022',
        description: 'Developed dashboards and automated reporting systems using Python and Tableau.',
        type: 'work',
      },
      {
        title: 'Junior Data Analyst',
        company: 'DataStart',
        period: '2019 - 2020',
        description: 'Started my career analyzing customer data and creating business intelligence reports.',
        type: 'work',
      },
      {
        title: 'Bachelor in Computer Science',
        company: 'Cairo University',
        period: '2015 - 2019',
        description: 'Specialized in data science and machine learning fundamentals.',
        type: 'education',
      },
    ],
  },
  homeContent: {
    tagline: 'Data Analyst & Insights Specialist',
    greeting: 'Transforming raw data into actionable insights.',
    description:
      'Transforming raw data into actionable insights. I help businesses make data-driven decisions through advanced analytics and visualization.',
  },
  skills: defaultSkills,
  certifications: defaultCertifications,
  footerTagline: '',
  homeWidgetOrder: ['projects-carousel', 'skills-preview', 'about-section', 'contact-section'],
  widgetTitles: {
    'projects-carousel': localized('Featured Projects', 'المشاريع المميزة'),
    'skills-preview': localized('Skills & Expertise', 'المهارات والخبرة'),
    'skills-technologies': localized('Skills & Technologies', 'المهارات والتقنيات'),
    'about-section': localized('About Me', 'عني'),
    'contact-section': localized('Get In Touch', 'تواصل معي'),
    'hero-get-in-touch': localized('Get In Touch', 'تواصل معي'),
    'featured-projects': localized('Featured Projects', 'المشاريع المميزة'),
    'get-in-touch': localized('Get In Touch', 'تواصل معي'),
    'contact-information': localized('Contact Information', 'معلومات التواصل'),
    'about-me': localized('About Me', 'عني'),
    'skills-expertise': localized('Skills & Expertise', 'المهارات والخبرة'),
    'view-all-projects': localized('View All Projects', 'عرض جميع المشاريع'),
    'my-work': localized('My Work', 'أعمالي'),
    'featured': localized('Featured', 'المشاريع المميزة'),
    'projects': localized('Projects', 'المشاريع'),
    'ml-projects': localized('ML Projects', 'مشاريع تعلم الآلة'),
    'data-analysis': localized('Data Analysis', 'تحليل البيانات'),
    'mep-projects': localized('MEP Projects', 'مشاريع MEP'),
    'all-types': localized('All Types', 'كل الأنواع'),
    'all-categories': localized('All Categories', 'كل الفئات'),
    'no-projects-found': localized('No projects found in this category.', 'لا توجد مشاريع في هذه الفئة.'),
    'follow-me': localized('Follow Me', 'تابعني'),
    'experience-education': localized('Experience & Education', 'الخبرة والتعليم'),
    'my-values': localized('My Values', 'قيمي'),
    'years-experience': localized('Years Experience', 'سنوات خبرة'),
    'years-of-experience': localized('Years of Experience', 'سنوات الخبرة'),
    'project-details': localized('Project Details', 'تفاصيل المشروع'),
    'dashboard-reports': localized('Dashboard & Reports', 'لوحات المعلومات والتقارير'),
    'project-steps': localized('Project Steps', 'خطوات المشروع'),
    'try-the-model': localized('Try the Model', 'جرّب النموذج'),
    'live-model-demo': localized('Live Model Demo', 'عرض حي للنموذج'),
    'view-full-project': localized('View Full Project', 'عرض المشروع الكامل'),
    'code': localized('Code', 'الكود'),
    'view-report': localized('View Report', 'عرض التقرير'),
  },
};
// Helpers to convert between DB row and SiteSettings
function rowToSettings(row: Record<string, unknown>): SiteSettings {
  return normalizeSettings(row);
}

function settingsToRow(s: Partial<SiteSettings>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (s.ownerName !== undefined) row.owner_name = s.ownerName;
  if (s.logoUrl !== undefined) row.logo_url = s.logoUrl;
  if (s.resumeUrl !== undefined) row.resume_url = s.resumeUrl;
  if (s.adminPassword !== undefined) row.admin_password = s.adminPassword;
  if (s.projectCategories !== undefined) row.project_categories = s.projectCategories;
  if (s.projectSubCategories !== undefined) row.project_sub_categories = s.projectSubCategories;
  if (s.projectTypeTemplates !== undefined) row.project_type_templates = s.projectTypeTemplates;
  if (s.skills !== undefined) row.skills = s.skills;
  if (s.certifications !== undefined) row.certifications = s.certifications;
  if (s.footerTagline !== undefined) row.footer_tagline = s.footerTagline;
  if (s.homeWidgetOrder !== undefined) row.home_widget_order = s.homeWidgetOrder;
  if (s.widgetTitles !== undefined) row.widget_titles = s.widgetTitles;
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
    if (s.aboutContent.experienceItems !== undefined) row.about_experience_items = s.aboutContent.experienceItems;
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
    if (isSupabaseStub) {
      setSettings(defaultSettings);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.from('site_settings').select('*').limit(1).maybeSingle();
      if (error) {
        console.error('Error fetching site settings:', error);
        setSettings(defaultSettings);
        setLoading(false);
        return;
      }
      
      if (data) {
        setSettings(rowToSettings(data));
      } else {
        // No settings row exists yet. Create one with defaults.
        // This only happens on first app setup
        const { data: inserted, error: insertErr } = await supabase
          .from('site_settings')
          .insert([settingsToRow(defaultSettings)])
          .select()
          .single();
        if (insertErr) {
          console.error('Error inserting default settings:', insertErr);
          // If insert fails (likely due to duplicate), just use defaults
          setSettings(defaultSettings);
        } else if (inserted) {
          setSettings(rowToSettings(inserted));
        } else {
          setSettings(defaultSettings);
        }
      }
    } catch (err) {
      console.error('Unexpected error in fetchSettings:', err);
      setSettings(defaultSettings);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const persist = async (updates: Record<string, unknown>): Promise<boolean> => {
    try {
      // Always fetch the latest ID to ensure we're updating the correct row
      // This is critical to prevent creating new rows
      const { data: latestRow, error: fetchError } = await supabase
        .from('site_settings')
        .select('id')
        .limit(1)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching settings ID:', fetchError);
        return false;
      }

      const id = latestRow?.id as string | undefined;

      if (!id) {
        console.error('Error updating site settings: no settings row found');
        return false;
      }

      const { error } = await supabase
        .from('site_settings')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) {
        console.error('Error updating site settings:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.error('Unexpected error in persist:', err);
      return false;
    }
  };

  const updateSettings = async (updates: Partial<SiteSettings>): Promise<boolean> => {
    const row = settingsToRow(updates);
    const success = await persist(row);
    if (success) {
      setSettings(prev => ({ ...prev, ...updates }));
    }
    return success;
  };

  const updateContactInfo = async (updates: Partial<ContactInfo>): Promise<boolean> => {
    const row = settingsToRow({ contactInfo: { ...settings.contactInfo, ...updates } });
    const success = await persist(row);
    if (success) {
      setSettings(prev => ({ ...prev, contactInfo: { ...prev.contactInfo, ...updates } }));
    }
    return success;
  };

  const updateAboutContent = async (updates: Partial<AboutContent>): Promise<boolean> => {
    const row = settingsToRow({ aboutContent: { ...settings.aboutContent, ...updates } });
    const success = await persist(row);
    if (success) {
      setSettings(prev => ({ ...prev, aboutContent: { ...prev.aboutContent, ...updates } }));
    }
    return success;
  };

  const updateHomeContent = async (updates: Partial<HomeContent>): Promise<boolean> => {
    const row = settingsToRow({ homeContent: { ...settings.homeContent, ...updates } });
    const success = await persist(row);
    if (success) {
      setSettings(prev => ({ ...prev, homeContent: { ...prev.homeContent, ...updates } }));
    }
    return success;
  };

  const updateSkills = async (skills: Skill[]): Promise<boolean> => {
    const success = await persist({ skills });
    if (success) {
      setSettings(prev => ({ ...prev, skills }));
    }
    return success;
  };

  const updateCertifications = async (certifications: Certification[]): Promise<boolean> => {
    const success = await persist({ certifications });
    if (success) {
      setSettings(prev => ({ ...prev, certifications }));
    }
    return success;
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
        updateSkills,
        updateCertifications,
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
