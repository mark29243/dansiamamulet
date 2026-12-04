import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { checkOrigin } from '@/lib/csrf';
import { rateLimit, getIp } from '@/lib/rate-limit';
import { isMultiUsePartnerCode } from '@/lib/discount';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!checkOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!(await rateLimit(`discount:${getIp(req)}`, 10, 60_000))) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const body = await req.json().catch(() => ({}));
  const { code, email } = body as { code?: unknown; email?: unknown };
  if (!code || typeof code !== 'string' || !code.trim()) {
    return NextResponse.json({ error: 'Missing discount code' }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from('discount_codes')
    .select('id, percent, free_shipping, expires_at, used, used_at, email')
    .eq('code', code.toUpperCase().trim())
    .single();

  if (!data) return NextResponse.json({ error: 'Invalid discount code' }, { status: 404 });
  if (data.used || data.used_at) return NextResponse.json({ error: 'Discount code already used' }, { status: 400 });
  if (new Date(data.expires_at) < new Date()) return NextResponse.json({ error: 'Discount code expired' }, { status: 400 });

  const multiUse = isMultiUsePartnerCode(data);
  if (!multiUse) {
    if (!email || typeof email !== 'string' || !email.trim()) {
      return NextResponse.json(
        { error: 'Please enter your email first to use this personal code', requires_email: true },
        { status: 400 }
      );
    }
    if (data.email!.toLowerCase().trim() !== email.toLowerCase().trim()) {
      return NextResponse.json({ error: 'Discount code is not valid for this email' }, { status: 400 });
    }
  }

  return NextResponse.json({
    valid: true,
    percent: data.percent,
    free_shipping: data.free_shipping ?? false,
    reusable: multiUse,
  });
}
