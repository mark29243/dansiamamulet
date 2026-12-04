import { NextResponse } from 'next/server';
import { createPublicClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

function escapeCsv(str: string | number | null | undefined): string {
  if (str === null || str === undefined) return '""';
  const escaped = String(str).replace(/"/g, '""');
  return `"${escaped}"`;
}

export async function GET() {
  const supabase = createPublicClient();
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://dansiamamulets.com').replace(/\/+$/, '');

  // Fetch only published products that are in stock
  const { data: products, error } = await supabase
    .from('products')
    .select('id, legacy_id, slug, name, name_th, short, description, description_th, price, sale_price, stock, images')
    .eq('published', true)
    .gt('stock', 0);

  if (error) {
    console.error('Failed to fetch products for Facebook feed:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }

  // Facebook standard columns
  const headers = [
    'id', 
    'title', 
    'description', 
    'availability', 
    'condition',
    'price', 
    'link', 
    'image_link', 
    'brand', 
    'inventory'
  ];

  const rows = [headers.join(',')];

  for (const product of products || []) {
    const id = product.legacy_id || product.id;
    const title = product.name_th || product.name;
    const desc = product.description_th || product.short || product.description || title;
    
    // Facebook expects price format: "100.00 THB"
    // Use sale_price if it exists, otherwise use regular price
    const currentPrice = product.sale_price || product.price;
    const priceStr = `${(currentPrice / 100).toFixed(2)} THB`;
    
    const link = `${baseUrl}/product/${product.slug}`;
    const imageLink = product.images && product.images.length > 0 ? product.images[0] : '';

    // Facebook requires an image. If a product doesn't have one, skip it.
    if (!imageLink) continue;

    const row = [
      escapeCsv(id),
      escapeCsv(title.substring(0, 150)), // Max 150 chars
      escapeCsv(desc.substring(0, 500)),
      'in stock',
      'new',
      escapeCsv(priceStr),
      escapeCsv(link),
      escapeCsv(imageLink),
      escapeCsv('Dansiamamulets'),
      product.stock
    ];

    rows.push(row.join(','));
  }

  const csvContent = rows.join('\n');

  // Return as a downloadable CSV file
  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="facebook_catalog.csv"',
      // Cache for 12 hours on Vercel Edge CDN to minimize Fast Origin Transfer
      'Cache-Control': 'public, s-maxage=43200, stale-while-revalidate=3600'
    }
  });
}
