/** Shared by the back-office "export to Shopee" buttons and the public JPG image route. */

const SHOPEE_SITE = 'https://dansiamamulets.com';
export const R2_IMAGE_ORIGIN = 'https://pub-37c44db5189443e5945025e6f5b8855f.r2.dev';

/** Shopee takes JPG/PNG links only, so .webp files go through /shopee-img, which serves them as JPG. */
export function toShopeeImageUrl(url: string): string {
  const match = url.match(/^https:\/\/([^/]+)\/([A-Za-z0-9_-]+)\.webp$/i);
  if (!match || `https://${match[1]}` !== R2_IMAGE_ORIGIN) return url;
  return `${SHOPEE_SITE}/shopee-img/${match[2]}.jpg`;
}

/** Percentage typed by the admin. Empty or invalid input means no markup. */
export function parseMarkupPercent(value: string): number {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 500) : 0;
}

/** Price in baht after the markup, rounded up to a whole baht. Without a markup it is unchanged. */
export function applyMarkup(baht: number, percent: number): number {
  if (percent <= 0) return baht;
  return Math.ceil(Number((baht * (1 + percent / 100)).toFixed(4)));
}
