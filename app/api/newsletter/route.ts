import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { checkOrigin } from '@/lib/csrf';
import { rateLimit, getIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!checkOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const ip = getIp(req);
  if (!(await rateLimit(`newsletter:${ip}`, 10, 60_000))) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  let body: { email?: unknown; lang?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!rawEmail || rawEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
  }

  const lang = body.lang === 'th' || body.lang === 'zh' || body.lang === 'en' ? body.lang : 'en';

  const supabase = createAdminClient();
  const { data: existing } = await supabase
    .from('audit_logs')
    .select('id')
    .eq('table_name', 'newsletter_subscribers')
    .eq('record_id', rawEmail)
    .limit(1)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ ok: true, alreadySubscribed: true });
  }

  const { error } = await supabase.from('audit_logs').insert({
    table_name: 'newsletter_subscribers',
    action: 'INSERT',
    record_id: rawEmail,
    new_data: {
      email: rawEmail,
      lang,
      subscribed_at: new Date().toISOString(),
    },
  });

  if (error) {
    console.error('[newsletter] insert error:', error.message);
    return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, alreadySubscribed: false });
}
