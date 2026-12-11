import { cache } from 'react';
import { createPublicClient } from '@/lib/supabase/server';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Product } from '@/lib/types';
import ProductDetail from './ProductDetail';
import ViewTracker from './ViewTracker';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dansiamamulets.com';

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

// ISR: Cache product page for 60 seconds on CDN to prevent crawler query storms
export const revalidate = 86400; // 24 hours (served from Vercel Edge CDN)

export async function generateStaticParams() {
  const supabase = createPublicClient();
  const { data: products } = await supabase.from('products').select('slug').eq('published', true);
  return (products || []).filter((p) => p && p.slug && p.slug.trim().length > 0).map((p) => ({ slug: p.slug.trim() }));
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

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await getProduct(params.slug);
  if (!p) notFound();
  const img = p.images?.[0] ?? '';
  // short = English meta description (new products) or Thai name (legacy) — use if English
  const isEnglishShort = p.short && !/[ก-๙]/.test(p.short);
  const desc = (isEnglishShort ? p.short : null)
    || p.description?.slice(0, 160)
    || p.name;
  const canonicalUrl = `${siteUrl}/product/${p.slug || params.slug}`;
  return {
    title: p.name,
    description: desc,
    keywords: [p.name, p.name_th ?? '', p.name_zh ?? '', 'Thai amulet', 'พระเครื่อง', '泰国佛牌', p.category].filter(Boolean),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${p.name} · Dan Siam Amulets`,
      description: desc,
      url: canonicalUrl,
      type: 'website',
      images: img ? [{ url: img, width: 800, height: 600, alt: p.name }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${p.name} · Dan Siam Amulets`,
      description: desc,
      images: img ? [img] : [],
    },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const p = await getProduct(params.slug);
  if (!p) notFound();
  if (p.slug && p.slug !== params.slug) {
    permanentRedirect(`/product/${p.slug}`);
  }

  const supabase = createPublicClient();

  const price = (p.sale_price ?? p.price) / 100;

  const productUrl = `${siteUrl}/product/${p.slug}`;

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    alternateName: [p.name_th, p.name_zh].filter(Boolean),
    description: p.description || p.short,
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
        merchantReturnDays: 14,
        returnMethod: 'https://schema.org/ReturnByMail',
      },
      shippingDetails: [
        buildShippingDetail(['TH'], price >= 1000 ? '0' : '50', 1, 3),
        ...INTL_SHIPPING_BANDS.map((b) => buildShippingDetail(b.countries, b.rate, b.minDays ?? 7, b.maxDays ?? 15)),
      ],
    },
    category: p.category,
    inLanguage: ['en', 'th', 'zh'],
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Shop',
        item: `${siteUrl}/shop`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: p.category || 'Amulets',
        item: `${siteUrl}/shop?category=${encodeURIComponent(p.category || '')}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: p.name,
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
    .limit(4);

  // Send only the fields the page uses to the browser. The full row also holds
  // internal columns (image embedding, search text, storage location, platform
  // names) that made every product page much larger and were visible to visitors.
  const clientProduct: Product = {
    id: p.id,
    legacy_id: p.legacy_id,
    slug: p.slug,
    name: p.name,
    name_th: p.name_th,
    name_zh: p.name_zh,
    category: p.category,
    price: p.price,
    sale_price: p.sale_price,
    stock: p.stock,
    description: p.description,
    description_th: p.description_th,
    description_zh: p.description_zh,
    short: p.short,
    images: p.images,
    is_featured: p.is_featured,
    published: p.published,
    created_at: p.created_at,
    updated_at: p.updated_at,
  };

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
      <ProductDetail product={clientProduct} related={(related ?? []) as unknown as Product[]} />
    </>
  );
}
