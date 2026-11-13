'use client';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import COPY from '@/data/copy-en.json';

/**
 * Thai | English for the guest side.
 * t('ข้อความไทย') returns the Thai text, or its English from src/data/copy-en.json (the same copy deck as the design: docs/copy-deck-en.md).
 * For text that is not in the copy deck, pass the English yourself: t('ข้อความไทย', 'English text').
 * The choice is kept in the browser (localStorage), so it stays when you move between screens.
 * English is the default (Krit, 13 Nov 2026); the ไทย | EN switch lives only on My CAPTURES ID (/id/me, also its sign-in view).
 */
export type Lang = 'th' | 'en';
const DICT = COPY as Record<string, string>;
const KEY = 'captures-id-lang';

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (th: string, en?: string) => string };
const LangContext = createContext<Ctx>({ lang: 'en', setLang: () => {}, t: (th) => th });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved === 'en' || saved === 'th') { setLangState(saved); document.documentElement.lang = saved; }
    } catch {}
  }, []);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { window.localStorage.setItem(KEY, l); } catch {}
    document.documentElement.lang = l;
  }, []);
  const t = useCallback((th: string, en?: string) => {
    if (lang === 'th') return th;
    return en ?? DICT[th.trim()] ?? th;
  }, [lang]);
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}
