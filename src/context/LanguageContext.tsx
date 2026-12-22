import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { interpolate, pickLocalized, translations } from '../i18n';
import type { Language, LocalizedText } from '../types';
import { readStorage, writeStorage } from '../services/storage';

interface LanguageContextValue {
  language: Language;
  dir: 'ltr' | 'rtl';
  isRTL: boolean;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (typeof translations)['en'] | (typeof translations)['ar'];
  tf: (template: string, params?: Record<string, string | number>) => string;
  loc: (text: LocalizedText) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = readStorage<Language>('language', 'en');
    return saved === 'ar' ? 'ar' : 'en';
  });

  const dir = language === 'ar' ? 'rtl' : 'ltr';
  const isRTL = language === 'ar';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    document.title =
      language === 'ar'
        ? 'سَنَا — مختارات عصرية للمعيشة والتصميم'
        : 'SANA — Curated Living & Modern Objects';
    writeStorage('language', language);
  }, [language, dir]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const loc = useCallback(
    (text: LocalizedText) => pickLocalized(text, language),
    [language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      dir,
      isRTL,
      setLanguage,
      toggleLanguage,
      t: translations[language],
      tf: interpolate,
      loc,
    }),
    [language, dir, isRTL, setLanguage, toggleLanguage, loc]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
