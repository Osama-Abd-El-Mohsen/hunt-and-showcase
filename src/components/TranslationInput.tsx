import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { parseLocalized, serializeLocalized } from '@/contexts/LanguageContext';
interface TranslationInputProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  type?: 'input' | 'textarea';
  required?: boolean;
  mode?: 'split' | 'toggle';
}

export const TranslationInput: React.FC<TranslationInputProps> = ({ 
  value, 
  onChange, 
  label, 
  type = 'input',
  required = false,
  mode = 'split',
}) => {
  const [enText, setEnText] = useState('');
  const [arText, setArText] = useState('');
  const [enAuto, setEnAuto] = useState(false);
  const [arAuto, setArAuto] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [activeLanguage, setActiveLanguage] = useState<'en' | 'ar'>('en');
  const lastAutoTranslateKey = useRef('');
  const inflightAutoTranslateKey = useRef('');

  const detectTextLanguage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return null;

    const arabicMatches = trimmed.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g)?.length || 0;
    const latinMatches = trimmed.match(/[A-Za-z]/g)?.length || 0;

    if (arabicMatches > latinMatches) return 'ar';
    if (latinMatches > arabicMatches) return 'en';
    return null;
  };

  const isRejectedTranslationSource = (text: string) => {
    const trimmed = text.trim();

    if (!trimmed) {
      return true;
    }

    if (/^https?:\/\//i.test(trimmed) || /^www\./i.test(trimmed)) {
      return true;
    }

    return /^[\d\s.,/_-]+$/.test(trimmed);
  };

  const isRejectedTranslationText = (text: string) => {
    const trimmed = text.trim();

    if (!trimmed) {
      return true;
    }

    if (/^https?:\/\//i.test(trimmed) || /^www\./i.test(trimmed)) {
      return true;
    }

    return /^[\d\s.,/_-]+$/.test(trimmed);
  };

  const applyEnglishValue = (newEn: string, nextArText: string = arText, nextArAuto: boolean = arAuto) => {
    setEnText(newEn);
    setEnAuto(false);
    saveValue(newEn, nextArText, {
      enAutoTranslated: false,
      arAutoTranslated: nextArAuto,
    });
  };

  const applyArabicValue = (newAr: string, nextEnText: string = enText, nextEnAuto: boolean = enAuto) => {
    setArText(newAr);
    setArAuto(false);
    saveValue(nextEnText, newAr, {
      enAutoTranslated: nextEnAuto,
      arAutoTranslated: false,
    });
  };

  useEffect(() => {
    const parsed = parseLocalized(value);
    const { en, ar } = parsed;
    setEnText(en);
    setArText(ar);
    setEnAuto(!!parsed.meta?.enAutoTranslated);
    setArAuto(!!parsed.meta?.arAutoTranslated);
  }, [value]);

  const saveValue = (
    en: string,
    ar: string,
    meta?: { enAutoTranslated?: boolean; arAutoTranslated?: boolean }
  ) => {
    onChange(
      serializeLocalized({
        en,
        ar,
        meta,
      })
    );
  };

  const handleChangeEn = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const detected = detectTextLanguage(newValue);

    if (detected === 'ar' && mode === 'toggle') {
      setActiveLanguage('ar');
      applyArabicValue(newValue, enText, enAuto);
      return;
    }

    applyEnglishValue(newValue);
  };

  const handleChangeAr = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const detected = detectTextLanguage(newValue);

    if (detected === 'en' && mode === 'toggle') {
      setActiveLanguage('en');
      applyEnglishValue(newValue, arText, arAuto);
      return;
    }

    applyArabicValue(newValue);
  };

  const autoTranslate = async (forcedDirection?: 'en|ar' | 'ar|en') => {
    const englishDetected = detectTextLanguage(enText);
    const arabicDetected = detectTextLanguage(arText);

    const direction =
      forcedDirection ??
      (enText && (!arText || arAuto)
        ? englishDetected === 'ar'
          ? 'ar|en'
          : 'en|ar'
        : arText && (!enText || enAuto)
          ? arabicDetected === 'en'
            ? 'en|ar'
            : 'ar|en'
          : null);

    if (!direction) {
      return;
    }

    const source = (direction === 'en|ar' ? enText : arText).trim();

    if (!source) {
      return;
    }

    const langpair = direction;
    const translationKey = `${langpair}:${source}`;
    const sourceSnapshot = source;

    if (isRejectedTranslationSource(source)) {
      return;
    }

    if (
      lastAutoTranslateKey.current === translationKey ||
      inflightAutoTranslateKey.current === translationKey
    ) {
      return;
    }

    try {
      setIsTranslating(true);
      inflightAutoTranslateKey.current = translationKey;
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(source)}&langpair=${langpair}`
      );

      if (!response.ok) {
        return;
      }

      const data = await response.json();
      const translated = (data?.responseData?.translatedText || '').trim();
      const responseStatus = typeof data?.responseStatus === 'number' ? data.responseStatus : 200;

      if (
        !translated ||
        responseStatus !== 200 ||
        isRejectedTranslationText(translated) ||
        /[\uFFFD]/.test(translated)
      ) {
        return;
      }

      if (direction === 'en|ar') {
        if (enText.trim() !== sourceSnapshot) {
          return;
        }

        setArText(translated);
        setArAuto(true);
        saveValue(enText, translated, {
          enAutoTranslated: false,
          arAutoTranslated: true,
        });
      } else {
        if (arText.trim() !== sourceSnapshot) {
          return;
        }

        setEnText(translated);
        setEnAuto(true);
        saveValue(translated, arText, {
          enAutoTranslated: true,
          arAutoTranslated: false,
        });
      }

      lastAutoTranslateKey.current = translationKey;
    } catch {
      // Ignore network errors and keep user-entered values untouched.
    } finally {
      inflightAutoTranslateKey.current = '';
      setIsTranslating(false);
    }
  };

  useEffect(() => {
    if (isTranslating) {
      return;
    }

    const englishDetected = detectTextLanguage(enText);
    const arabicDetected = detectTextLanguage(arText);
    const shouldTranslateArabic = !!enText && (!arText || arAuto);
    const shouldTranslateEnglish = !!arText && (!enText || enAuto);

    if (!shouldTranslateArabic && !shouldTranslateEnglish) {
      return;
    }

    const translationKey = shouldTranslateArabic
      ? `${englishDetected === 'ar' ? 'ar|en' : 'en|ar'}:${enText}`
      : `${arabicDetected === 'en' ? 'en|ar' : 'ar|en'}:${arText}`;

    if (lastAutoTranslateKey.current === translationKey) {
      return;
    }

    const timer = window.setTimeout(() => {
      void autoTranslate(
        shouldTranslateArabic
          ? (englishDetected === 'ar' ? 'ar|en' : 'en|ar')
          : (arabicDetected === 'en' ? 'en|ar' : 'ar|en')
      );
    }, 500);

    return () => window.clearTimeout(timer);
  }, [arAuto, arText, enAuto, enText, isTranslating]);

  const Component = type === 'input' ? Input : Textarea;

  if (mode === 'toggle') {
    const currentValue = activeLanguage === 'en' ? enText : arText;
    const currentPlaceholder = activeLanguage === 'en' ? `${label} in English` : `${label} in Arabic`;
    const currentDir = activeLanguage === 'en' ? 'ltr' : 'rtl';
    const handleToggleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const detected = detectTextLanguage(e.target.value);

      if (detected === 'ar') {
        setActiveLanguage('ar');
        applyArabicValue(e.target.value, enText, enAuto);
        return;
      }

      if (detected === 'en') {
        setActiveLanguage('en');
        applyEnglishValue(e.target.value, arText, arAuto);
        return;
      }

      if (activeLanguage === 'en') {
        handleChangeEn(e);
      } else {
        handleChangeAr(e);
      }
    };

    return (
      <div className="space-y-2 border p-3 rounded-md bg-muted/30">
        <div className="flex items-center justify-between gap-3">
          <Label className="text-sm font-semibold">{label}</Label>
          <div className="inline-flex rounded-md border border-border bg-background p-1">
            <button
              type="button"
              onClick={() => setActiveLanguage('en')}
              className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors ${
                activeLanguage === 'en' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setActiveLanguage('ar')}
              className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors ${
                activeLanguage === 'ar' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              AR
            </button>
          </div>
        </div>

        <div>
          <Label className="text-xs text-muted-foreground mb-1 block">
            {activeLanguage === 'en' ? 'English' : 'Arabic (عربي)'}
          </Label>
          <Component
            value={currentValue}
            onChange={handleToggleChange}
            placeholder={currentPlaceholder}
            required={required}
            dir={currentDir}
          />
          {activeLanguage === 'en' ? enAuto && <p className="text-[10px] text-muted-foreground mt-1">translated by AI</p> : arAuto && <p className="text-[10px] text-muted-foreground mt-1">translated by AI</p>}
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Use the EN/AR tabs to edit each translation separately.
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => autoTranslate()} disabled={isTranslating}>
            {isTranslating ? 'Translating...' : 'Auto Translate Missing'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 border p-3 rounded-md bg-muted/30">
      <Label className="text-sm font-semibold">{label}</Label>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <Label className="text-xs text-muted-foreground mb-1 block">English</Label>
          <Component 
            value={enText} 
            onChange={handleChangeEn} 
            placeholder={`${label} in English`}
            required={required}
            dir="ltr"
          />
          {enAuto && <p className="text-[10px] text-muted-foreground mt-1">translated by AI</p>}
        </div>
        <div>
          <Label className="text-xs text-muted-foreground mb-1 block">Arabic (عربي)</Label>
          <Component 
            value={arText} 
            onChange={handleChangeAr} 
            placeholder={`${label} in Arabic`}
            dir="rtl"
          />
          {arAuto && <p className="text-[10px] text-muted-foreground mt-1">translated by AI</p>}
        </div>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Keep both languages in sync. If one side is empty, auto-fill can generate it.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => autoTranslate()} disabled={isTranslating}>
          {isTranslating ? 'Translating...' : 'Auto Translate Missing'}
        </Button>
      </div>
    </div>
  );
};
