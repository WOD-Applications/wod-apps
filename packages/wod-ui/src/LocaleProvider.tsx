import React, { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { getLocales } from 'expo-localization';
import { resolveLanguage, translate, type Language, type MessageKey } from './messages';

type Translator = (key: MessageKey, values?: Record<string, string | number>) => string;

const LocaleContext = createContext<Translator>((key, values) => translate('en', key, values));

function getLanguage(): Language {
  return resolveLanguage(getLocales()[0]?.languageCode);
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(getLanguage);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setLanguage(getLanguage());
    });
    return () => subscription.remove();
  }, []);
  const t = useMemo<Translator>(() => (key, values) => translate(language, key, values), [language]);
  return <LocaleContext.Provider value={t}>{children}</LocaleContext.Provider>;
}

export function useTranslations() {
  return useContext(LocaleContext);
}
