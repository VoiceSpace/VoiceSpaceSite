import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import english from './locales/en.json';

const LanguageContext = createContext(null);
const storageKey = 'voicespace-language';

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem(storageKey) === 'en' ? 'en' : 'ru'; }
    catch { return 'ru'; }
  });
  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem(storageKey, language); } catch { /* Language still works without storage. */ }
  }, [language]);
  const changeLanguage = useCallback(value => {
    if (value === 'ru' || value === 'en') setLanguage(value);
  }, []);
  const t = useCallback((text, values = {}) => {
    const translated = language === 'en' ? english[text] ?? text : text;
    return translated.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
  }, [language]);
  return <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  return useContext(LanguageContext);
}
