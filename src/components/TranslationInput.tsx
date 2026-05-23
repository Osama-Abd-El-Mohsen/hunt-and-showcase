import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { parseLocalized, sanitizeTranslationResult, serializeLocalized } from '@/contexts/LanguageContext';

interface TranslationInputProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  type?: 'input' | 'textarea';
  required?: boolean;
}

export const TranslationInput: React.FC<TranslationInputProps> = ({ 
  value, 
  onChange, 
  label, 
  type = 'input',
  required = false
}) => {
  const [enText, setEnText] = useState('');
  const [arText, setArText] = useState('');
  const [enAuto, setEnAuto] = useState(false);
  const [arAuto, setArAuto] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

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
    const newEn = e.target.value;
    setEnText(newEn);
    setEnAuto(false);
    saveValue(newEn, arText, {
      enAutoTranslated: false,
      arAutoTranslated: arAuto,
    });
  };

  const handleChangeAr = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newAr = e.target.value;
    setArText(newAr);
    setArAuto(false);
    saveValue(enText, newAr, {
      enAutoTranslated: enAuto,
      arAutoTranslated: false,
    });
  };

  const autoTranslate = async () => {
    const missingArabic = !arText && !!enText;
    const missingEnglish = !enText && !!arText;

    if (!missingArabic && !missingEnglish) {
      return;
    }

    const source = (missingArabic ? enText : arText).trim();
    const langpair = missingArabic ? 'en|ar' : 'ar|en';
    const targetLanguage = missingArabic ? 'ar' : 'en';

    if (!source) {
      return;
    }

    try {
      setIsTranslating(true);
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(source)}&langpair=${langpair}`
      );
      const data = await response.json();
      const translated = sanitizeTranslationResult(
        source,
        data?.responseData?.translatedText || '',
        targetLanguage
      );

      if (!translated) {
        return;
      }

      if (missingArabic) {
        setArText(translated);
        setArAuto(true);
        saveValue(enText, translated, {
          enAutoTranslated: false,
          arAutoTranslated: true,
        });
      } else {
        setEnText(translated);
        setEnAuto(true);
        saveValue(translated, arText, {
          enAutoTranslated: true,
          arAutoTranslated: false,
        });
      }
    } catch {
      // Ignore network errors and keep user-entered values untouched.
    } finally {
      setIsTranslating(false);
    }
  };

  const Component = type === 'input' ? Input : Textarea;

  return (
    <div className="space-y-2 border p-3 rounded-md bg-muted/30">
      <Label className="text-sm font-semibold">{label}</Label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          Keep both languages separate. If one side is empty, auto-translate can fill it.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={autoTranslate} disabled={isTranslating}>
          {isTranslating ? 'Translating...' : 'Auto Translate Missing'}
        </Button>
      </div>
    </div>
  );
};
