import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar';

export interface LocalizedValue {
  en: string;
  ar: string;
  meta?: {
    enAutoTranslated?: boolean;
    arAutoTranslated?: boolean;
  };
}

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (text: string | undefined) => string;
  tDual: (en: string, ar: string) => string;
  tMeta: (text: string | undefined) => { text: string; autoTranslated: boolean };
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const savedLang = localStorage.getItem('site_language') as Language;
    if (savedLang === 'ar' || savedLang === 'en') {
      setLanguageState(savedLang);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('site_language', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const tMeta = (text: string | undefined) => resolveLocalizedText(text, language);

  const t = (text: string | undefined): string => {
    return tMeta(text).text;
  };

  const tDual = (en: string, ar: string): string => {
    return language === 'ar' ? ar || en : en || ar;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, tDual, tMeta }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const parseTranslation = (text: string | undefined) => {
  return parseLocalized(text);
};

export const buildTranslation = (en: string, ar: string) => {
  return serializeLocalized({ en, ar });
};

export const parseLocalized = (text: string | undefined): LocalizedValue => {
  if (!text) return { en: '', ar: '' };

  try {
    const parsed = JSON.parse(text) as Partial<LocalizedValue>;
    if (typeof parsed === 'object' && parsed !== null && ('en' in parsed || 'ar' in parsed)) {
      return {
        en: typeof parsed.en === 'string' ? parsed.en : '',
        ar: typeof parsed.ar === 'string' ? parsed.ar : '',
        meta: parsed.meta,
      };
    }
  } catch {
    // Fallback to legacy formats below
  }

  if (text.includes('|||')) {
    const parts = text.split('|||');
    return {
      en: parts[0] || '',
      ar: parts[1] || '',
    };
  }

  return { en: text, ar: '' };
};

export const serializeLocalized = (value: LocalizedValue): string => {
  const payload: LocalizedValue = {
    en: value.en || '',
    ar: value.ar || '',
    meta: value.meta,
  };
  return JSON.stringify(payload);
};

export const resolveLocalizedText = (
  raw: string | undefined,
  language: Language
): { text: string; autoTranslated: boolean } => {
  const localized = parseLocalized(raw);
  const hasArabic = /[\u0600-\u06FF]/.test(localized.ar || localized.en);

  if (language === 'ar') {
    if (localized.ar) {
      return {
        text: localized.ar,
        autoTranslated: !!localized.meta?.arAutoTranslated,
      };
    }
    return {
      text: localized.en,
      autoTranslated: hasArabic ? false : !!localized.meta?.enAutoTranslated,
    };
  }

  if (localized.en) {
    return {
      text: localized.en,
      autoTranslated: !!localized.meta?.enAutoTranslated,
    };
  }

  return {
    text: localized.ar,
    autoTranslated: hasArabic ? false : !!localized.meta?.arAutoTranslated,
  };
};
