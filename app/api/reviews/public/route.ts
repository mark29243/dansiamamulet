import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const rawLimit = Number.parseInt(url.searchParams.get('limit') || '20', 10);
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 20;

  const supabase = createAdminClient();
  const { data } = await supabase
    .from('reviews')
    .select('id, rating, body, user_email, created_at, orders(items)')
    .eq('approved', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  // Mask email for privacy: j***@gmail.com
  const masked = (data ?? []).map((r: any) => {
    const items: { name: string; qty: number }[] = r.orders?.items ?? [];
    return {
      id: r.id,
      rating: r.rating,
      body: r.body,
      created_at: r.created_at,
      user_email: typeof r.user_email === 'string'
        ? r.user_email.replace(/^(.).+(@.+)$/, '$1***$2')
        : '***',
      product_names: items.map((i) => i.name),
    };
  });

  return NextResponse.json(masked, {
    headers: {
      'Cache-Control': 'public, s-maxage=21600, stale-while-revalidate=3600',
    },
  });
}
