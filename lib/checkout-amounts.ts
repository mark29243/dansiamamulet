import type { Lang } from './types';

export type CheckoutParts = {
  /** Line totals (price x qty) in satang. */
  items: number[];
  shipping: number;
  discount: number;
};

/**
 * Checkout amounts as display strings that always add up.
 * The total is converted once and rounded to 2 decimals. The lines share that rounding,
 * so a line can differ by 0.01 from its own conversion, but the sum matches the total.
 */
export function formatCheckoutAmounts(
  { items, shipping, discount }: CheckoutParts,
  lang: Lang,
  rates: Record<string, number>
) {
  const rate = lang === 'th' ? 1 : lang === 'zh' ? rates.CNY ?? 0.2 : rates.USD ?? 0.028;
  const toMinor = (satang: number) => Math.round(satang * rate);

  const shippingMinor = toMinor(shipping);
  const discountMinor = toMinor(discount);
  const totalMinor = toMinor(items.reduce((s, i) => s + i, 0) + shipping - discount);
  const subtotalMinor = totalMinor - shippingMinor + discountMinor;

  let satangSoFar = 0;
  let minorSoFar = 0;
  const itemMinors = items.map((satang, k) => {
    satangSoFar += satang;
    const upTo = k === items.length - 1 ? subtotalMinor : toMinor(satangSoFar);
    const minor = upTo - minorSoFar;
    minorSoFar = upTo;
    return minor;
  });

  const format = (minor: number) => formatMinor(minor, lang);
  return {
    items: itemMinors.map(format),
    subtotal: format(subtotalMinor),
    shipping: format(shippingMinor),
    discount: format(discountMinor),
    total: format(totalMinor),
    /** One amount on its own, for example a shipping option. */
    single: (satang: number) => format(toMinor(satang)),
  };
}

function formatMinor(minor: number, lang: Lang): string {
  const amount = minor / 100;
  if (lang === 'th') {
    const digits = Number.isInteger(amount) ? 0 : 2;
    return `฿${new Intl.NumberFormat('th-TH', { minimumFractionDigits: digits, maximumFractionDigits: 2 }).format(amount)}`;
  }
  const [symbol, locale] = lang === 'zh' ? ['¥', 'zh-CN'] : ['$', 'en-US'];
  return `${symbol}${new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`;
}
