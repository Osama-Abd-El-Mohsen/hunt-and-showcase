import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

type Language = 'en' | 'ar';
const MYMEMORY_ERROR_PATTERN =
  /no query specified|example request|get\?q=hello&langpair=en\|it|invalid language pair|quota/i;
const ENCODED_HTML_PATTERN = /&lt;|&gt;|&#x0*3c;|&#0*60;|&#x0*3e;|&#0*62;/i;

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
  tMeta: (text: string | undefined) => { text: string; autoTranslated: boolean };
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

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

export const sanitizeTranslationResult = (
  source: string,
  translated: string,
  target: Language
): string | null => {
  const normalizedSource = source.trim();
  const normalizedTranslated = translated.trim();

  if (!normalizedSource || !normalizedTranslated) return null;
  if (MYMEMORY_ERROR_PATTERN.test(normalizedTranslated)) return null;
  if (/[<>]/.test(normalizedTranslated) || ENCODED_HTML_PATTERN.test(normalizedTranslated)) return null;
  if (
    target === 'ar' &&
    /[A-Za-z]{3,}/.test(normalizedSource) &&
    /[A-Za-z]{6,}/.test(normalizedTranslated) &&
    !/[\u0600-\u06FF]/.test(normalizedTranslated)
  ) {
    return null;
  }

  return normalizedTranslated;
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const cacheRef = useRef<Record<string, string>>(loadCache());
  const pendingRef = useRef<Set<string>>(new Set());
  const [, forceRender] = useState(0);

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

  const requestTranslation = useCallback((source: string, target: Language) => {
    const normalizedSource = source.trim();
    if (!normalizedSource) return;

    const key = `${target}:${normalizedSource}`;
    if (cacheRef.current[key] !== undefined) return;
    if (pendingRef.current.has(key)) return;
    pendingRef.current.add(key);

    const langpair = target === 'ar' ? 'en|ar' : 'ar|en';
    fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(normalizedSource)}&langpair=${langpair}`)
      .then((r) => r.json())
      .then((data) => {
        const translated = sanitizeTranslationResult(
          normalizedSource,
          data?.responseData?.translatedText || '',
          target
        );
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

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, tMeta }}>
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
    const parsed = JSON.parse(text) as Partial<LocalizedValue>;
    if (typeof parsed === 'object' && parsed !== null && ('en' in parsed || 'ar' in parsed)) {
      return {
        en: typeof parsed.en === 'string' ? parsed.en : '',
        ar: typeof parsed.ar === 'string' ? parsed.ar : '',
        meta: parsed.meta,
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
  if (language === 'ar') {
    if (localized.ar) return { text: localized.ar, autoTranslated: !!localized.meta?.arAutoTranslated };
    return { text: localized.en, autoTranslated: false };
  }
  if (localized.en) return { text: localized.en, autoTranslated: !!localized.meta?.enAutoTranslated };
  return { text: localized.ar, autoTranslated: false };
};
