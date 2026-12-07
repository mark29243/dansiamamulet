import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { rateLimit, getIp } from '@/lib/rate-limit';
import { escapeIlike, parseOrderIdFilter } from '@/lib/order-query';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!(await rateLimit(`track:${getIp(req)}`, 10, 60_000))) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const body = await req.json();
  const orderId = (body.order_id ?? '').toString().trim();
  const email = (body.email ?? '').toString().trim().toLowerCase();

  if (!orderId || !email) {
    return NextResponse.json({ error: 'Missing order_id or email' }, { status: 400 });
  }
  if (orderId.length > 100 || email.length > 200) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const idFilter = parseOrderIdFilter(orderId);
  if (!idFilter) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  const admin = createAdminClient();

  // Support both full UUID and the short 8-char order number shown in emails
  let query = admin
    .from('orders')
    .select('id, customer_name, customer_email, status, items, subtotal, shipping_cost, total, currency, tracking_number, tracking_url, carrier, created_at, updated_at, shipping_address, discount_amount, notes');

  if (idFilter.type === 'uuid') {
    query = query.eq('id', idFilter.value);
  } else {
    query = query.gte('id', idFilter.min).lte('id', idFilter.max);
  }

  const { data, error } = await query
    .ilike('customer_email', escapeIlike(email))
    .in('status', ['pending', 'pending_alipay', 'paid', 'shipped', 'delivered', 'cancelled', 'refunded', 'pending_review'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    // Return generic message to prevent email enumeration
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  let cnyAmount: string | null = null;
  if (typeof (data as any).notes === 'string' && (data as any).notes.startsWith('{')) {
    try {
      const parsed = JSON.parse((data as any).notes);
      if (parsed?.alipay_cny) cnyAmount = String(parsed.alipay_cny);
    } catch {}
  }

  // Strip sensitive/internal fields before returning
  const { customer_email: _ce, notes: _notes, ...safe } = data as any;
  return NextResponse.json({ order: { ...safe, ...(cnyAmount ? { cny_amount: cnyAmount } : {}) } });
}
