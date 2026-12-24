import { cache } from 'react';
import { createPublicClient } from '@/lib/supabase/server';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import type { Product } from '@/lib/types';
import { getCatName, primaryCategory } from '@/lib/i18n';
import { metaDescription, productTitle, thaiMetaDescription, thaiTitle } from '@/lib/page-title';
import { hasThaiText, localizePath, pageAlternates, pageUrl, thaiKeywords, type PageLang } from '@/lib/locale';
import ProductDetail from './ProductDetail';
import ViewTracker from './ViewTracker';

const SHIPPING_COUNTRIES = [
  'TH', 'US', 'SG', 'MY', 'HK', 'TW', 'CN', 'KR', 'VN', 'ID', 'PH', 'JP',
  'GB', 'FR', 'NZ', 'AU', 'DE', 'NL', 'IT', 'ES', 'CA',
];

const INTL_SHIPPING_BANDS: Array<{ countries: string[]; rate: string; minDays?: number; maxDays?: number }> = [
  { countries: ['SG', 'MY', 'HK', 'TW', 'CN', 'KR', 'VN', 'ID', 'PH'], rate: '175' },
  { countries: ['JP'], rate: '189' },
  { countries: ['GB', 'FR', 'NZ'], rate: '239' },
  { countries: ['US'], rate: '245', minDays: 10, maxDays: 21 },
  { countries: ['AU'], rate: '250' },
  { countries: ['DE', 'NL'], rate: '260' },
  { countries: ['IT', 'ES', 'CA'], rate: '290' },
];

/** Build an OfferShippingDetails JSON-LD entry aligned with lib/shipping.ts rates. */
function buildShippingDetail(countries: string[], rate: string, minTransit: number, maxTransit: number) {
  return {
    '@type': 'OfferShippingDetails',
    shippingRate: {
      '@type': 'MonetaryAmount',
      value: rate,
      currency: 'THB',
    },
    shippingDestination: {
      '@type': 'DefinedRegion',
      addressCountry: countries,
    },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      handlingTime: {
        '@type': 'QuantitativeValue',
        minValue: 1,
        maxValue: 2,
        unitCode: 'DAY',
      },
      transitTime: {
        '@type': 'QuantitativeValue',
        minValue: minTransit,
        maxValue: maxTransit,
        unitCode: 'DAY',
      },
    },
  };
}

// Deduplicate query so generateMetadata and ProductPage share the exact same fetch
const getProduct = cache(async (slugOrId: string): Promise<Product | null> => {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slugOrId)
    .eq('published', true)
    .maybeSingle();

  if (data) return data as Product;

  if (/^\d+$/.test(slugOrId)) {
    const { data: byId } = await supabase
      .from('products')
      .select('*')
      .eq('id', Number(slugOrId))
      .eq('published', true)
      .maybeSingle();
    if (byId) return byId as Product;
  }

  return null;
});

/** A product gets a Thai page only when both its name and its description are in Thai. */
function hasThaiPage(p: Product): boolean {
  return hasThaiText(p.name_th) && hasThaiText(p.description_th);
}

export async function productMetadata(slug: string, lang: PageLang): Promise<Metadata> {
  const p = await getProduct(slug);
  if (!p) notFound();
  const th = lang === 'th';
  const name = (th && p.name_th) || p.name;
  const img = p.images?.[0] ?? '';
  // short = English meta description (new products) or Thai name (legacy) — use if English
  const isEnglishShort = p.short && !/[ก-๙]/.test(p.short);
  const desc = th
    ? thaiMetaDescription(p.description_th || name)
    : metaDescription((isEnglishShort ? p.short : null) || p.description || p.name);
  const path = `/product/${p.slug || slug}`;
  const canonicalUrl = pageUrl(path, lang);
  const keywords = [p.name, p.name_th ?? '', p.name_zh ?? '', 'Thai amulet', 'พระเครื่อง', '泰国佛牌', p.category].filter(Boolean);
  return {
    title: { absolute: th ? thaiTitle(name) : productTitle(name) },
    description: desc,
    keywords: th ? thaiKeywords(keywords) : keywords,
    alternates: pageAlternates(path, lang, hasThaiPage(p)),
    openGraph: {
      title: `${name} · Dan Siam Amulets`,
      description: desc,
      url: canonicalUrl,
      type: 'website',
      locale: th ? 'th_TH' : 'en_US',
      images: img ? [{ url: img, width: 800, height: 600, alt: name }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} · Dan Siam Amulets`,
      description: desc,
      images: img ? [img] : [],
    },
  };
}

export default async function ProductView({ slug, lang }: { slug: string; lang: PageLang }) {
  const p = await getProduct(slug);
  if (!p) notFound();
  if (p.slug && p.slug !== slug) {
    permanentRedirect(localizePath(`/product/${p.slug}`, lang));
  }
  const th = lang === 'th';
  if (th && !hasThaiPage(p)) redirect(`/product/${p.slug}`);
  const name = (th && p.name_th) || p.name;

  const supabase = createPublicClient();

  const price = (p.sale_price ?? p.price) / 100;

  const productUrl = pageUrl(`/product/${p.slug}`, lang);

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    alternateName: (th ? [p.name] : [p.name_th, p.name_zh]).filter(Boolean),
    description: (th && p.description_th) || p.description || p.short,
    image: p.images ?? [],
    brand: { '@type': 'Brand', name: 'Dan Siam Amulets' },
    itemCondition: 'https://schema.org/UsedCondition',
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'THB',
      price: price,
      availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Organization', name: 'Dan Siam Amulets' },
      priceValidUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: SHIPPING_COUNTRIES,
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 7,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
      },
      shippingDetails: [
        buildShippingDetail(['TH'], price >= 1000 ? '0' : '50', 1, 3),
        ...INTL_SHIPPING_BANDS.map((b) => buildShippingDetail(b.countries, b.rate, b.minDays ?? 7, b.maxDays ?? 15)),
      ],
    },
    category: p.category,
    inLanguage: th ? 'th' : ['en', 'th', 'zh'],
  };

  const category = primaryCategory(p.category);
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: th ? 'หน้าแรก' : 'Home',
        item: pageUrl('/', lang),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: th ? 'ร้านค้า' : 'Shop',
        item: pageUrl('/shop', lang),
      },
      ...(category ? [{
        '@type': 'ListItem',
        position: 3,
        name: getCatName(category.name, lang),
        item: pageUrl(`/shop/${category.slug}`, lang),
      }] : []),
      {
        '@type': 'ListItem',
        position: category ? 4 : 3,
        name,
        item: productUrl,
      },
    ],
  };

  const { data: related } = await supabase
    .from('products')
    .select('id, name, name_th, name_zh, slug, images, price, sale_price, stock, category')
    .eq('category', p.category)
    .eq('published', true)
    .neq('id', p.id)
    .order('stock', { ascending: false })
    .order('id', { ascending: false })
    .limit(8);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <ViewTracker productId={p.id} />
      <ProductDetail product={p} related={(related ?? []) as unknown as Product[]} />
    </>
  );
}
