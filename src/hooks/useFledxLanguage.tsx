import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getFledxLangDir,
  isFledxRtl,
  loadStoredFledxLang,
  persistFledxLang,
  translateFledx,
  type FledxLang,
} from '../utils/fledxI18n.ts';

interface FledxLanguageContextValue {
  lang: FledxLang;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  setLang: (next: FledxLang) => void;
  t: (key: string, fallback?: string) => string;
}

const FledxLanguageContext = createContext<FledxLanguageContextValue>({
  lang: 'en',
  dir: 'ltr',
  isRtl: false,
  setLang: () => {},
  t: (key, fallback) => translateFledx('en', key, fallback),
});

export const FledxLanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<FledxLang>(() => loadStoredFledxLang());

  const setLang = useCallback((next: FledxLang) => {
    setLangState(next);
    persistFledxLang(next);
  }, []);

  const dir = getFledxLangDir(lang);
  const isRtl = isFledxRtl(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const t = useCallback(
    (key: string, fallback?: string) => translateFledx(lang, key, fallback),
    [lang]
  );

  const value = useMemo<FledxLanguageContextValue>(
    () => ({ lang, dir, isRtl, setLang, t }),
    [lang, dir, isRtl, setLang, t]
  );

  return (
    <FledxLanguageContext.Provider value={value}>
      <div dir={dir} data-fledx-lang={lang} className="min-h-screen">
        {children}
      </div>
    </FledxLanguageContext.Provider>
  );
};

export function useFledxLanguage(): FledxLanguageContextValue {
  return useContext(FledxLanguageContext);
}
