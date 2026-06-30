import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_LANGUAGE, ensureLocale, translate } from '../i18n/translations';
import {
  applyLanguage,
  getLanguagePreference,
  LANGUAGE_CHANGED_EVENT,
} from '../services/languageService';
import { saveProfileOverrides } from '../services/userProfileStore';

const LanguageContext = createContext({
  language: DEFAULT_LANGUAGE,
  setLanguage: () => {},
  t: (key) => key,
});

function resolveLanguageFromEvent(event) {
  if (event?.detail?.language) {
    return event.detail.language;
  }
  return getLanguagePreference();
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => getLanguagePreference());
  const languageRef = useRef(language);
  const [, setLocaleVersion] = useState(0);

  const syncLanguageState = useCallback((next) => {
    if (languageRef.current === next) return;
    languageRef.current = next;
    setLanguageState(next);
  }, []);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    void ensureLocale(language).then(() => {
      setLocaleVersion((v) => v + 1);
    });
  }, [language]);

  useEffect(() => {
    const syncLanguage = (event) => {
      syncLanguageState(resolveLanguageFromEvent(event));
    };

    window.addEventListener(LANGUAGE_CHANGED_EVENT, syncLanguage);

    return () => {
      window.removeEventListener(LANGUAGE_CHANGED_EVENT, syncLanguage);
    };
  }, [syncLanguageState]);

  const setLanguage = useCallback((lang) => {
    const next = lang || DEFAULT_LANGUAGE;
    if (languageRef.current === next) return;

    languageRef.current = next;
    saveProfileOverrides({ language: next });
    applyLanguage(next);
    setLanguageState(next);
  }, []);

  const t = useCallback((key, paramsOrFallback) => {
    const currentLanguage = languageRef.current;
    const isParams =
      paramsOrFallback &&
      typeof paramsOrFallback === 'object' &&
      !Array.isArray(paramsOrFallback);
    const fallback = isParams ? undefined : paramsOrFallback;
    const params = isParams ? paramsOrFallback : undefined;
    const text = translate(currentLanguage, key, fallback);

    if (params && typeof text === 'string') {
      return text.replace(/\{(\w+)\}/g, (_, name) =>
        params[name] !== undefined ? String(params[name]) : `{${name}}`,
      );
    }

    return text;
  }, []);

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  return useContext(LanguageContext);
}
