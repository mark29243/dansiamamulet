import { NextResponse } from 'next/server';
import {
  SITE_URL,
  buildBilingualTitle,
  buildProductDescription,
  fetchAllPublishedInStockProducts,
  mapCategoryToProductType,
} from '@/lib/pinterest-feed';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

function escapeCsv(str: string | number | null | undefined): string {
  if (str === null || str === undefined) return '""';
  const escaped = String(str).replace(/"/g, '""');
  return `"${escaped}"`;
}

export async function GET() {
  try {
    const products = await fetchAllPublishedInStockProducts();

    const headers = [
      'id',
      'title',
      'description',
      'availability',
      'condition',
      'price',
      'sale_price',
      'link',
      'image_link',
      'additional_image_link',
      'brand',
      'google_product_category',
      'product_type',
      'inventory',
    ];

    const rows = [headers.join(',')];

    for (const p of products) {
      const title = buildBilingualTitle(p.name, p.name_th, 150);
      const desc = buildProductDescription(p, 1000).replace(/\s+/g, ' ').trim();
      const priceStr = `${(p.price / 100).toFixed(2)} THB`;
      const hasSale = p.sale_price !== null && p.sale_price > 0 && p.sale_price < p.price;
      const salePriceStr = hasSale ? `${(p.sale_price! / 100).toFixed(2)} THB` : '';
      const link = `${SITE_URL}/product/${encodeURIComponent(p.slug)}`;
      const primaryImage = p.images[0];
      const additionalImages = p.images.slice(1, 10).join(',');

      const row = [
        escapeCsv(p.id),
        escapeCsv(title),
        escapeCsv(desc),
        'in stock',
        'used',
        escapeCsv(priceStr),
        escapeCsv(salePriceStr),
        escapeCsv(link),
        escapeCsv(primaryImage),
        escapeCsv(additionalImages),
        escapeCsv('Dan Siam Amulets'),
        escapeCsv('Arts & Entertainment > Hobbies & Creative Arts > Collectibles'),
        escapeCsv(mapCategoryToProductType(p.category)),
        p.stock,
      ];

      rows.push(row.join(','));
    }

    const csvContent = rows.join('\n');

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="facebook_catalog.csv"',
        'Cache-Control': 'public, s-maxage=43200, stale-while-revalidate=3600',
      },
    });
  } catch (err) {
    console.error('[facebook-feed.csv] Failed to generate feed:', err);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
