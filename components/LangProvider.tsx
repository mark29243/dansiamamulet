'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { Lang } from '@/lib/types';
import { isThaiPath, localizePath, stripThai } from '@/lib/locale';

type LangCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
};

const LangContext = createContext<LangCtx>({ lang: 'en', setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const onThaiPage = isThaiPath(pathname);
  const [preferred, setPreferred] = useState<Lang>('en');

  // A /th address is always Thai, on the server too. Other addresses use the visitor's choice.
  const lang: Lang = onThaiPage ? 'th' : preferred;

  useEffect(() => {
    if (onThaiPage) {
      // Remembered so shared pages such as the cart stay in Thai.
      setPreferred('th');
      localStorage.setItem('lang', 'th');
      return;
    }
    const saved = localStorage.getItem('lang') as Lang | null;
    if (saved && ['th', 'en', 'zh'].includes(saved)) setPreferred(saved);
    else {
      // auto-detect from browser
      const bl = navigator.language.toLowerCase();
      if (bl.startsWith('th')) setPreferred('th');
      else if (bl.startsWith('zh')) setPreferred('zh');
    }
  }, [onThaiPage]);

  const setLang = (l: Lang) => {
    localStorage.setItem('lang', l);
    setPreferred(l);
    const target = l === 'th' ? localizePath(pathname, 'th') : stripThai(pathname);
    if (target !== pathname) {
      router.push(target + window.location.search + window.location.hash, { scroll: false });
    }
  };

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
