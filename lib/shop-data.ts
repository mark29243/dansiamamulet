import type { Product } from './types';

export const INITIAL_PAGE_SIZE = 20;

/**
 * Strip heavy fields and extra gallery URLs so ISR payloads only serialize
 * what product cards and client sorting/filtering actually need.
 */
export function toSlimProduct(p: Partial<Product>): Product {
  const firstImg = Array.isArray(p.images) && p.images.length > 0 ? [p.images[0]] : [];
  return {
    id: p.id ?? 0,
    legacy_id: null,
    slug: p.slug ?? '',
    name: p.name ?? '',
    name_th: p.name_th ?? null,
    name_zh: p.name_zh ?? null,
    category: p.category ?? '',
    price: p.price ?? 0,
    sale_price: p.sale_price ?? null,
    stock: p.stock ?? 0,
    description: null,
    description_th: null,
    description_zh: null,
    short: null,
    images: firstImg,
    is_featured: Boolean(p.is_featured),
    published: true,
    created_at: p.created_at ?? '',
    updated_at: p.created_at ?? '',
  };
}

/** Count published products per Thai category name across the full catalog. */
export function computeCategoryCounts(products: Array<{ category?: string | null }>): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of products) {
    if (!p.category) continue;
    for (const part of p.category.split(',')) {
      const cat = part.trim();
      if (cat) counts[cat] = (counts[cat] || 0) + 1;
    }
  }
  return counts;
}

/** Compute the highest effective product price in THB. */
export function computeMaxPriceBaht(products: Array<{ price: number; sale_price?: number | null }>): number {
  let maxSatang = 0;
  for (const p of products) {
    const val = p.sale_price ?? p.price;
    if (val > maxSatang) maxSatang = val;
  }
  return maxSatang / 100;
}

/** Products for one listing page (1-based), slimmed for the client. */
export function pageSlice(products: Product[], page: number): Product[] {
  const start = (page - 1) * INITIAL_PAGE_SIZE;
  return products.slice(start, start + INITIAL_PAGE_SIZE).map(toSlimProduct);
}

/** Page number from a URL segment, or null when it is not a plain positive integer. */
export function parsePageParam(n: string): number | null {
  return /^[1-9]\d{0,3}$/.test(n) ? Number(n) : null;
}
