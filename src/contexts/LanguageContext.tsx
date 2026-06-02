import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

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

<<<<<<< HEAD
const getInitialLanguage = (): Language => {
  if (typeof window === 'undefined') {
    return 'en';
  }
=======
// Translation cache (persisted in localStorage) — key: `${target}:${source}` => translated text
const CACHE_KEY = 'auto_translation_cache_v1';
const loadCache = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
  } catch {
    return {};
  }
};
const saveCache = (cache: Record<string, string>) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* ignore quota */
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const cacheRef = useRef<Record<string, string>>(loadCache());
  const pendingRef = useRef<Set<string>>(new Set());
  const [, forceRender] = useState(0);
>>>>>>> 82e5d035401c1f55a64fac5b197ee97798dc20c1

  const savedLang = window.localStorage.getItem('site_language');
  return savedLang === 'ar' ? 'ar' : 'en';
};

const syncDocumentLanguage = (lang: Language) => {
  if (typeof document === 'undefined') {
    return;
  }

  const direction = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.dir = direction;
  document.documentElement.lang = lang;

  if (document.body) {
    document.body.dir = direction;
    document.body.lang = lang;
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => getInitialLanguage());

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('site_language', lang);
    syncDocumentLanguage(lang);
  };

  useEffect(() => {
    syncDocumentLanguage(language);
  }, [language]);

  const requestTranslation = useCallback((source: string, target: Language) => {
    const key = `${target}:${source}`;
    if (cacheRef.current[key] !== undefined) return;
    if (pendingRef.current.has(key)) return;
    pendingRef.current.add(key);

    const langpair = target === 'ar' ? 'en|ar' : 'ar|en';
    fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(source)}&langpair=${langpair}`)
      .then((r) => r.json())
      .then((data) => {
        const translated = (data?.responseData?.translatedText || '').trim();
        if (translated) {
          cacheRef.current[key] = translated;
          saveCache(cacheRef.current);
          forceRender((n) => n + 1);
        }
      })
      .catch(() => {
        /* keep silent; will retry on next render */
      })
      .finally(() => {
        pendingRef.current.delete(key);
      });
  }, []);

  const tMeta = useCallback(
    (text: string | undefined) => {
      const localized = parseLocalized(text);

      const wanted = language === 'ar' ? localized.ar : localized.en;
      const wantedAuto =
        language === 'ar' ? !!localized.meta?.arAutoTranslated : !!localized.meta?.enAutoTranslated;
      const other = language === 'ar' ? localized.en : localized.ar;

      if (wanted) {
        return { text: wanted, autoTranslated: wantedAuto };
      }

      if (other) {
        // Need to auto-translate from `other` -> `language`
        const key = `${language}:${other}`;
        const cached = cacheRef.current[key];
        if (cached) {
          return { text: cached, autoTranslated: true };
        }
        requestTranslation(other, language);
        // Fallback to the other language while translation loads
        return { text: other, autoTranslated: false };
      }

      return { text: '', autoTranslated: false };
    },
    [language, requestTranslation]
  );

  const t = (text: string | undefined): string => tMeta(text).text;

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

export const parseTranslation = (text: string | undefined) => parseLocalized(text);
export const buildTranslation = (en: string, ar: string) => serializeLocalized({ en, ar });

export const parseLocalized = (text: string | undefined): LocalizedValue => {
  if (!text) return { en: '', ar: '' };

  try {
    const parsed = JSON.parse(text) as unknown;
    if (typeof parsed === 'object' && parsed !== null && ('en' in parsed || 'ar' in parsed)) {
      const candidate = parsed as Partial<LocalizedValue>;
      const meta = candidate.meta;

      return {
        en: typeof candidate.en === 'string' ? candidate.en : '',
        ar: typeof candidate.ar === 'string' ? candidate.ar : '',
        meta: meta && typeof meta === 'object'
          ? {
              enAutoTranslated: (meta as Record<string, unknown>).enAutoTranslated === true,
              arAutoTranslated: (meta as Record<string, unknown>).arAutoTranslated === true,
            }
          : undefined,
      };
    }
  } catch {
    // Legacy formats below
  }

  if (text.includes('|||')) {
    const parts = text.split('|||');
    return { en: parts[0] || '', ar: parts[1] || '' };
  }

  // Single value: detect if it's Arabic; assign to appropriate side
  const isArabic = /[\u0600-\u06FF]/.test(text);
  return isArabic ? { en: '', ar: text } : { en: text, ar: '' };
};

const resolveLocalizedField = (value: string | undefined, language: Language, depth = 0): string => {
  if (!value) {
    return '';
  }

  if (depth >= 3) {
    return value;
  }

  const parsed = parseLocalized(value);
  if (parsed.en === value && !parsed.ar && !parsed.meta) {
    return value;
  }

  const nextValue = language === 'ar' ? parsed.ar || parsed.en : parsed.en || parsed.ar;

  if (!nextValue || nextValue === value) {
    return nextValue || value;
  }

  return resolveLocalizedField(nextValue, language, depth + 1);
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
<<<<<<< HEAD
  const hasArabic = /[\u0600-\u06FF]/.test(localized.ar || localized.en);
  const resolvedText = resolveLocalizedField(language === 'ar' ? localized.ar || localized.en : localized.en || localized.ar, language);

  if (language === 'ar') {
    if (localized.ar) {
      return {
        text: resolvedText,
        autoTranslated: !!localized.meta?.arAutoTranslated,
      };
    }
    return {
      text: resolvedText,
      autoTranslated: hasArabic ? false : !!localized.meta?.enAutoTranslated,
    };
  }

  if (localized.en) {
    return {
      text: resolvedText,
      autoTranslated: !!localized.meta?.enAutoTranslated,
    };
  }

  return {
    text: resolvedText,
    autoTranslated: hasArabic ? false : !!localized.meta?.arAutoTranslated,
  };
=======
  if (language === 'ar') {
    if (localized.ar) return { text: localized.ar, autoTranslated: !!localized.meta?.arAutoTranslated };
    return { text: localized.en, autoTranslated: false };
  }
  if (localized.en) return { text: localized.en, autoTranslated: !!localized.meta?.enAutoTranslated };
  return { text: localized.ar, autoTranslated: false };
>>>>>>> 82e5d035401c1f55a64fac5b197ee97798dc20c1
};
