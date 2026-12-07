'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { formatPrice as formatPriceWithRates } from '@/lib/utils';
import type { Lang } from '@/lib/types';

const ENV_CNY = parseFloat(process.env.NEXT_PUBLIC_CNY_RATE || '0');
const FALLBACK: Record<string, number> = { USD: 0.028, CNY: ENV_CNY > 0 ? ENV_CNY : 0.20 };

type CurrencyCtx = { rates: Record<string, number> };
const Ctx = createContext<CurrencyCtx>({ rates: FALLBACK });

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [rates, setRates] = useState(FALLBACK);

  useEffect(() => {
    fetch('https://open.er-api.com/v6/latest/THB')
      .then((r) => r.json())
      .then((d) => {
        if (d?.rates) {
          setRates(ENV_CNY > 0 ? { ...d.rates, CNY: ENV_CNY } : d.rates);
        }
      })
      .catch(() => {});
  }, []);

  return <Ctx.Provider value={{ rates }}>{children}</Ctx.Provider>;
}

export function useCurrency() { return useContext(Ctx); }

export function useFormatPrice() {
  const { rates } = useCurrency();
  return useCallback(
    (satang: number, lang: Lang = 'th') => formatPriceWithRates(satang, lang, rates),
    [rates]
  );
}

export function useLocalPrice(satang: number, lang: string): string {
  const { rates } = useCurrency();
  const baht = satang / 100;
  if (lang === 'th') return `฿${new Intl.NumberFormat('th-TH').format(baht)}`;
  if (lang === 'zh') {
    const cny = baht * (rates['CNY'] ?? 0.20);
    return `¥${new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 }).format(cny)}`;
  }
  const usd = baht * (rates['USD'] ?? 0.028);
  return `$${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(usd)}`;
}
