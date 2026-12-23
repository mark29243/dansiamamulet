import { createPublicClient } from '@/lib/supabase/server';
import { fetchAllRows } from '@/lib/supabase/paginate';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import type { Product } from '@/lib/types';
import { INITIAL_PAGE_SIZE, computeCategoryCounts, computeMaxPriceBaht, pageSlice } from '@/lib/shop-data';
import { CAT_META, SLUG_TO_CAT } from '@/lib/category-meta';
import { metaDescription, thaiMetaDescription, thaiTitle, withBrand } from '@/lib/page-title';
import { pageAlternates, pageUrl, thaiKeywords, type PageLang } from '@/lib/locale';
import { VIRTUES, isVirtueSlug, filterProductsByVirtue } from '@/lib/virtues';
import HomeShop from '../../HomeShop';

function listingPath(slug: string, page: number): string {
  return `/shop/${slug}${page > 1 ? `/page/${page}` : ''}`;
}

export function categoryMetadata(slug: string, page: number, lang: PageLang = 'en'): Metadata {
  const info = isVirtueSlug(slug) ? VIRTUES[slug] : CAT_META[slug];
  if (!info) notFound();

  const path = listingPath(slug, page);
  const url = pageUrl(path, lang);

  if (lang === 'th') {
    const title = thaiTitle(page > 1 ? `${info.th} หน้า ${page}` : info.th);
    const description = thaiMetaDescription(page > 1 ? `หน้า ${page} ${info.desc_th}` : info.desc_th);
    return {
      title: { absolute: title },
      description,
      keywords: thaiKeywords(info.keywords),
      alternates: pageAlternates(path, lang),
      openGraph: { title, description, url, type: 'website', locale: 'th_TH' },
    };
  }

  const pageLabel = page > 1 ? `, Page ${page}` : '';
  const base = `${info.en}${pageLabel}`;
  const withThai = `${base} · ${info.th}`;
  const title = withBrand(withThai.length <= 60 ? withThai : base);
  const description = metaDescription(page > 1 ? `Page ${page}. ${info.desc_en}` : info.desc_en);

  return {
    title: { absolute: title },
    description,
    keywords: info.keywords,
    alternates: pageAlternates(path, lang),
    openGraph: { title, description, url, type: 'website' },
  };
}

/** One listing page of a category or virtue: /shop/<slug> and /shop/<slug>/page/<n>. */
export default async function CategoryListing({ slug, page, lang = 'en' }: { slug: string; page: number; lang?: PageLang }) {
  const isVirtue = isVirtueSlug(slug);
  const virtue = isVirtue ? VIRTUES[slug] : null;
  const meta = !isVirtue ? CAT_META[slug] : null;
  const catTh = !isVirtue ? SLUG_TO_CAT[slug] : null;

  if (!isVirtue && (!meta || !catTh)) notFound();

  const supabase = createPublicClient();
  // Select description fields only when needed for virtue matching (saves Supabase egress & ISR memory)
  const selectCols = isVirtue
    ? 'id, slug, name, name_th, name_zh, category, price, sale_price, stock, description, description_th, images, is_featured, created_at'
    : 'id, slug, name, name_th, name_zh, category, price, sale_price, stock, images, is_featured, created_at';
  const { data: rawProducts } = await fetchAllRows((from, to) =>
    supabase
      .from('products')
      .select(selectCols)
      .eq('published', true)
      .order('stock', { ascending: false })
      .order('id', { ascending: true })
      .range(from, to)
  );

  const allProducts = rawProducts as unknown as Product[];
  const products = isVirtue
    ? filterProductsByVirtue(allProducts, slug)
    : allProducts.filter(p =>
        (p.category ?? '')
          .split(',')
          .map(c => c.trim())
          .includes(catTh ?? '')
      );

  if (page > 1 && page > Math.ceil(products.length / INITIAL_PAGE_SIZE)) notFound();

  const th = lang === 'th';
  const categoryUrl = pageUrl(`/shop/${slug}`, lang);
  const canonicalUrl = pageUrl(listingPath(slug, page), lang);
  const offset = (page - 1) * INITIAL_PAGE_SIZE;
  const titleName = (virtue ?? meta!)[lang];
  const descText = (virtue ?? meta!)[th ? 'desc_th' : 'desc_en'];

  const categoryCounts = computeCategoryCounts(allProducts);
  const maxPrice = computeMaxPriceBaht(products);
  const initialProducts = pageSlice(products, page);

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${titleName} — Dan Siam Amulets`,
    description: descText,
    url: canonicalUrl,
    numberOfItems: products.length,
    itemListElement: products.slice(offset, offset + INITIAL_PAGE_SIZE).map((p, i) => ({
      '@type': 'ListItem',
      position: offset + i + 1,
      url: pageUrl(`/product/${p.slug}`, lang),
      name: (th && p.name_th) || p.name,
    })),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: th ? 'หน้าแรก' : 'Home', item: pageUrl('/', lang) },
      { '@type': 'ListItem', position: 2, name: th ? 'ร้านค้า' : 'Shop', item: pageUrl('/shop', lang) },
      { '@type': 'ListItem', position: 3, name: titleName, item: categoryUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <HomeShop
        key={`${slug}-${page}`}
        initialPage={page}
        categoryInfo={meta ?? undefined}
        products={initialProducts}
        defaultCategory={isVirtue ? undefined : (catTh ?? undefined)}
        currentSlug={slug}
        virtueInfo={virtue ?? undefined}
        preFilteredByVirtue={isVirtue}
        initialTotalCount={products.length}
        initialCategoryCounts={categoryCounts}
        initialMaxPrice={maxPrice}
        virtueProductIds={isVirtue ? products.map((p) => p.id) : undefined}
      />
    </>
  );
}
