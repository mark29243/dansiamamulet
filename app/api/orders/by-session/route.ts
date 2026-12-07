import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { stripe } from '@/lib/stripe';
import { rateLimit, getIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  if (!(await rateLimit(`by-session:${getIp(req)}`, 30, 60_000))) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const url = new URL(req.url);
  const sessionId = url.searchParams.get('session_id');
  if (!sessionId || sessionId.length > 200) {
    return NextResponse.json({ error: 'missing session_id' }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from('orders')
    .select('id, status, total, items, discount_code, discount_amount')
    .eq('stripe_session_id', sessionId)
    .maybeSingle();

  let stripePaymentStatus: string | null = null;
  if (data && data.status === 'pending') {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      stripePaymentStatus = session.payment_status ?? null;
    } catch {}
  }

  return NextResponse.json({ order: data ?? null, payment_status: stripePaymentStatus });
}
