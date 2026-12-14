import { createPublicClient } from '@/lib/supabase/server';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://dansiamamulets.com').replace(/\/+$/, '');

export interface FeedProduct {
  id: number;
  slug: string;
  name: string;
  name_th: string | null;
  name_zh: string | null;
  short: string | null;
  description: string | null;
  description_th: string | null;
  price: number;
  sale_price: number | null;
  stock: number;
  category: string | null;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface FeedBlog {
  id: number;
  slug: string;
  title: string;
  title_th: string | null;
  excerpt: string | null;
  excerpt_th: string | null;
  cover_image: string;
  created_at: string;
  updated_at: string;
}

const THAI_CHAR_RE = /[\u0E00-\u0E7F]/;
const XML_INVALID_CTRL_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

const CATEGORY_TO_EN: Record<string, string> = {
  'พระสมเด็จ': 'Phra Somdej',
  'หลวงพ่อทวด': 'Luang Pu Tuad',
  'พระปิดตา': 'Phra Pidta',
  'เครื่องราง': 'Sacred Talismans',
  'พระกริ่ง': 'Phra Kring',
  'พระขุนแผน': 'Phra Khun Phaen',
  'พระนางพญา': 'Phra Nang Phaya',
  'พระรอด': 'Phra Rod',
  'พระผง': 'Sacred Powder Amulets',
  'พระนาคปรก': 'Phra Nak Prok',
  'พระพิฆเนศ': 'Ganesha Amulets',
  'รูปหล่อ': 'Cast Statuettes',
  'เหรียญเกจิ': 'Sacred Medallion Coins',
  'เหรียญพระ': 'Sacred Medallion Coins',
  'เหรียญพระพุทธ': 'Sacred Medallion Coins',
  'เหรียญ': 'Sacred Medallion Coins',
};

export function hasThai(str?: string | null): boolean {
  return !!str && THAI_CHAR_RE.test(str);
}

export function sanitizeXmlText(str?: string | null): string {
  if (!str) return '';
  return str.replace(XML_INVALID_CTRL_RE, '').trim();
}

export function escapeXml(str: string): string {
  return sanitizeXmlText(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Strip accidental leading '+' or ':' import quirks while normalizing whitespace. */
export function cleanProductTitle(str?: string | null): string {
  return sanitizeXmlText(str).replace(/\s+/g, ' ').replace(/^[+:\s]+/, '').trim();
}

export function buildBilingualTitle(
  nameEn?: string | null,
  nameTh?: string | null,
  maxLen = 150
): string {
  const cleanEn = cleanProductTitle(nameEn);
  const cleanTh = cleanProductTitle(nameTh);

  if (cleanEn && !hasThai(cleanEn) && cleanTh) {
    const combined = `${cleanEn} · ${cleanTh}`;
    if (combined.length <= maxLen) return combined;
    return cleanEn.slice(0, maxLen).trim();
  }

  return (cleanEn || cleanTh || 'Authentic Thai Amulet').slice(0, maxLen).trim();
}

export function buildProductDescription(
  p: Pick<FeedProduct, 'description' | 'short' | 'description_th'>,
  maxLen = 4500
): string {
  const enRaw = !hasThai(p.description)
    ? sanitizeXmlText(p.description)
    : !hasThai(p.short)
      ? sanitizeXmlText(p.short)
      : '';
  const thRaw = sanitizeXmlText(p.description_th);
  const footer =
    'Authentic Thai Buddhist Amulet from Dan Siam Amulets (dansiamamulets.com). Worldwide shipping with authenticity guarantee.';

  const parts: string[] = [];
  if (enRaw) parts.push(enRaw);
  if (thRaw && thRaw !== enRaw) parts.push(thRaw);
  parts.push(footer);

  return parts.join('\n\n').slice(0, maxLen).trim();
}

export function mapCategoryToProductType(category?: string | null): string {
  const clean = sanitizeXmlText(category);
  if (clean) {
    if (CATEGORY_TO_EN[clean]) {
      return `Thai Amulets > ${CATEGORY_TO_EN[clean]}`;
    }
    const primary = clean.split(',')[0]?.trim();
    if (primary && CATEGORY_TO_EN[primary]) {
      return `Thai Amulets > ${CATEGORY_TO_EN[primary]}`;
    }
  }
  return 'Thai Amulets > Collectible Amulets';
}

export function resolveAbsoluteImageUrl(url?: string | null): string | null {
  const trimmed = sanitizeXmlText(url);
  if (!trimmed) return null;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${SITE_URL}${trimmed}`;
  }
  return null;
}

export function getImageMimeType(url: string): string {
  const clean = url.split('?')[0].toLowerCase();
  if (clean.endsWith('.jpg') || clean.endsWith('.jpeg')) return 'image/jpeg';
  if (clean.endsWith('.png')) return 'image/png';
  if (clean.endsWith('.gif')) return 'image/gif';
  return 'image/webp';
}

/**
 * Pinterest reported "no images found" for the blog RSS feed, whose images are
 * mostly WebP on an r2.dev host. Hand Pinterest a JPEG on our own domain instead:
 * JPEGs pass through unchanged, everything else goes through /api/pinterest-image.
 */
export function toPinterestJpegUrl(imageUrl: string): string {
  if (getImageMimeType(imageUrl) === 'image/jpeg') return imageUrl;
  return `${SITE_URL}/api/pinterest-image?src=${encodeURIComponent(imageUrl)}`;
}

export async function fetchAllPublishedInStockProducts(): Promise<FeedProduct[]> {
  const supabase = createPublicClient();
  const pageSize = 1000;
  const allRows: FeedProduct[] = [];

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from('products')
      .select(
        'id, slug, name, name_th, name_zh, short, description, description_th, price, sale_price, stock, category, images, created_at, updated_at'
      )
      .eq('published', true)
      .gt('stock', 0)
      .order('id', { ascending: false })
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(`Failed to fetch products for Pinterest feed: ${error.message}`);
    }

    const rows = data ?? [];
    for (const row of rows) {
      const slug = sanitizeXmlText(row.slug);
      if (!slug) continue;
      const rawImages = Array.isArray(row.images) ? row.images : [];
      const validImages = rawImages
        .map((img) => resolveAbsoluteImageUrl(typeof img === 'string' ? img : null))
        .filter((img): img is string => img !== null);

      if (validImages.length === 0) continue;

      allRows.push({
        id: row.id,
        slug,
        name: sanitizeXmlText(row.name),
        name_th: row.name_th ?? null,
        name_zh: row.name_zh ?? null,
        short: row.short ?? null,
        description: row.description ?? null,
        description_th: row.description_th ?? null,
        price: Number(row.price) || 0,
        sale_price: row.sale_price != null ? Number(row.sale_price) : null,
        stock: Number(row.stock) || 0,
        category: row.category ?? null,
        images: validImages,
        created_at: row.created_at,
        updated_at: row.updated_at,
      });
    }

    if (rows.length < pageSize) break;
  }

  return allRows;
}

export async function fetchAllPublishedBlogs(): Promise<FeedBlog[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from('blog_posts')
    .select('id, slug, title, title_th, excerpt, excerpt_th, cover_image, created_at, updated_at')
    .eq('published', true)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch blog posts for Pinterest RSS: ${error.message}`);
  }

  const results: FeedBlog[] = [];
  for (const row of data ?? []) {
    const slug = sanitizeXmlText(row.slug);
    const coverImage = resolveAbsoluteImageUrl(row.cover_image);
    if (!slug || !coverImage) continue;

    results.push({
      id: row.id,
      slug,
      title: sanitizeXmlText(row.title),
      title_th: row.title_th ?? null,
      excerpt: row.excerpt ?? null,
      excerpt_th: row.excerpt_th ?? null,
      cover_image: coverImage,
      created_at: row.created_at,
      updated_at: row.updated_at,
    });
  }

  return results;
}
