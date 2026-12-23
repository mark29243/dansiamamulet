import type { Metadata } from 'next';
import type { Lang } from './types';

/**
 * Thai pages live under /th and mirror the unprefixed (English) address.
 * Cart, checkout, orders, sign-in, tracking, payment and search have one address for all languages.
 */
export type PageLang = 'en' | 'th';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dansiamamulets.com';

const HAS_THAI_PAGE = /^\/(?:$|(?:shop|blog)(?:\/|$)|product\/|(?:about|faq|shipping|returns|reviews)\/?$)/;

/** True for paths inside the Thai section. */
export function isThaiPath(path: string): boolean {
  return path === '/th' || path.startsWith('/th/');
}

/** The same path without /th. */
export function stripThai(path: string): string {
  return isThaiPath(path) ? path.slice(3) || '/' : path;
}

/** Storefront path in the given language. External links, anchors and shared pages come back unchanged. */
export function localizePath(href: string, lang: Lang): string {
  if (lang !== 'th' || !href.startsWith('/') || isThaiPath(href)) return href;
  const [path] = href.split(/[?#]/);
  if (!HAS_THAI_PAGE.test(path)) return href;
  return path === '/' ? `/th${href.slice(1)}` : `/th${href}`;
}

/** Absolute address of a page in one language. `path` is the unprefixed path. */
export function pageUrl(path: string, lang: PageLang): string {
  const local = localizePath(path, lang);
  return siteUrl + (local === '/' ? '' : local);
}

/** Canonical plus hreflang pair. Pass hasThai = false when the item has no Thai text. */
export function pageAlternates(path: string, lang: PageLang, hasThai = true): Metadata['alternates'] {
  const en = pageUrl(path, 'en');
  return {
    canonical: pageUrl(path, lang),
    ...(hasThai ? { languages: { en, th: pageUrl(path, 'th'), 'x-default': en } } : {}),
  };
}

export function hasThaiText(text?: string | null): boolean {
  return !!text && /[ก-๙]/.test(text);
}

const CHINESE = /[\u3400-\u9fff\uf900-\ufaff]/;

/** Keywords for a Thai page: the shared list without its Chinese entries. */
export function thaiKeywords(keywords: string[]): string[] {
  return keywords.filter((k) => !CHINESE.test(k));
}

/** Metadata for a fixed Thai page. */
export function thaiPageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title: { absolute: title },
    description,
    // Set here so the page does not inherit the root layout's keywords, which include Chinese.
    keywords: ['พระเครื่อง', 'พระเครื่องแท้', 'พระเกจิ', 'เครื่องราง', 'Thai amulet', 'Dan Siam'],
    alternates: pageAlternates(path, 'th'),
    openGraph: {
      title,
      description,
      url: pageUrl(path, 'th'),
      type: 'website',
      siteName: 'Dan Siam Amulets',
      locale: 'th_TH',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Dan Siam Amulets' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.jpg'] },
  };
}
