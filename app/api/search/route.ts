import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { rateLimit, getIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const ip = getIp(req);
  if (!(await rateLimit(`search:${ip}`, 60, 60_000))) {
    return NextResponse.json({ error: 'Too many search requests' }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q')?.trim() ?? '').slice(0, 200);
  const limit = Math.max(1, Math.min(parseInt(searchParams.get('limit') ?? '48') || 48, 100));
  const category = searchParams.get('category') ?? '';
  const instock = searchParams.get('instock') === '1';
  const sort = searchParams.get('sort') ?? 'default';

  if (!q) {
    return NextResponse.json({ results: [], q, total: 0 });
  }

  const supabase = createClient();

  // Try strict (AND) search first
  let { data, error } = await supabase.rpc('search_products', {
    search_query: q,
    result_limit: limit,
  });

  if (error) {
    console.error('[search] search_products error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }

  // Fallback to loose (OR) search if no results
  if (!data || data.length === 0) {
    const fallback = await supabase.rpc('search_products_loose', {
      search_query: q,
      result_limit: limit,
    });
    if (!fallback.error && fallback.data) data = fallback.data;
  }

  let results = (data ?? []) as any[];

  // Apply additional filters in JS (RPC already filtered published=true)
  if (category) results = results.filter((p) => p.category?.includes(category));
  if (instock) results = results.filter((p) => p.stock > 0);

  // Override sort if requested (default keeps RPC's relevance order)
  if (sort === 'price-asc') results.sort((a, b) => (a.sale_price ?? a.price) - (b.sale_price ?? b.price));
  else if (sort === 'price-desc') results.sort((a, b) => (b.sale_price ?? b.price) - (a.sale_price ?? a.price));
  else if (sort === 'name') results.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));

  const safeResults = results.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    name_th: p.name_th ?? null,
    name_zh: p.name_zh ?? null,
    category: p.category,
    price: p.price,
    sale_price: p.sale_price ?? null,
    stock: p.stock,
    images: Array.isArray(p.images) ? p.images : [],
    short: p.short ?? null,
    is_featured: Boolean(p.is_featured),
    created_at: p.created_at,
  }));

  return NextResponse.json({ results: safeResults, q, total: safeResults.length });
}
