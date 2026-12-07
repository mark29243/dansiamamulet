import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { rateLimit, getIp } from '@/lib/rate-limit';
import { checkOrigin } from '@/lib/csrf';
import { sendLineSlipUploadedNotification } from '@/lib/line';
import { sendAdminSlipUploadedNotification } from '@/lib/email';

export const runtime = 'nodejs';

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function POST(req: Request) {
  try {
    if (!checkOrigin(req)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (!(await rateLimit(`upload-slip:${getIp(req)}`, 5, 60_000))) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    const form = await req.formData();
    const orderId = form.get('orderId') as string;
    const email = (form.get('email') as string | null)?.toLowerCase().trim();
    const file = form.get('file') as File;

    if (!orderId || !file || !email) {
      return NextResponse.json({ error: 'Missing orderId, email, or file' }, { status: 400 });
    }

    // Whitelist MIME types — reject non-image files
    if (!ALLOWED_MIME.includes(file.type)) {
      return NextResponse.json({ error: 'Only image files are allowed (JPG, PNG, WEBP)' }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 });
    }

    const admin = createAdminClient();

    const { data: order } = await admin
      .from('orders')
      .select('id, status, customer_email, customer_name, customer_phone, total, currency, items, discount_code, discount_amount, notes')
      .eq('id', orderId)
      .single();

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    if (!['pending_alipay', 'pending', 'pending_review'].includes(order.status)) {
      return NextResponse.json({ error: 'Order is not awaiting payment' }, { status: 400 });
    }
    // Verify requester knows the email on the order (mandatory)
    if (!order.customer_email || email !== order.customer_email.toLowerCase()) {
      return NextResponse.json({ error: 'Email does not match order' }, { status: 403 });
    }

    const ext = file.type.split('/')[1] || 'jpg';
    const path = `${orderId}.${ext}`;
    const bytes = await file.arrayBuffer();

    const { error: uploadErr } = await admin.storage
      .from('slips')
      .upload(path, bytes, { contentType: file.type, upsert: true });

    if (uploadErr) {
      console.error('Upload error:', uploadErr);
      return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }

    const { data: { publicUrl } } = admin.storage.from('slips').getPublicUrl(path);

    const { error: updateErr } = await admin
      .from('orders')
      .update({
        payment_slip_url: publicUrl,
        payment_slip_uploaded_at: new Date().toISOString(),
        status: 'pending_review',
      })
      .eq('id', orderId);

    if (updateErr) {
      console.error('[upload-slip] DB update error:', updateErr);
      return NextResponse.json({ error: 'Failed to save payment slip' }, { status: 500 });
    }

    let cnyAmount: string | null = null;
    if (typeof (order as any).notes === 'string' && (order as any).notes.startsWith('{')) {
      try {
        const parsed = JSON.parse((order as any).notes);
        if (parsed?.alipay_cny) cnyAmount = String(parsed.alipay_cny);
      } catch {}
    }

    const slipOrder = {
      ...order,
      payment_slip_url: publicUrl,
      cnyAmount,
    };
    const [lineSlipRes, emailSlipRes] = await Promise.allSettled([
      sendLineSlipUploadedNotification(slipOrder),
      sendAdminSlipUploadedNotification(slipOrder),
    ]);
    if (lineSlipRes.status === 'rejected') {
      console.warn('[upload-slip] LINE slip alert failed:', lineSlipRes.reason);
    } else if (!lineSlipRes.value.success) {
      console.warn('[upload-slip] LINE slip alert failed:', lineSlipRes.value.error);
    }
    if (emailSlipRes.status === 'rejected') {
      console.warn('[upload-slip] Admin slip email failed:', emailSlipRes.reason);
    } else if (!emailSlipRes.value.ok) {
      console.warn('[upload-slip] Admin slip email failed:', emailSlipRes.value.error);
    }

    return NextResponse.json({
      ok: true,
      order: {
        id: order.id,
        total: order.total,
        items: order.items,
        discount_code: order.discount_code,
        discount_amount: order.discount_amount,
      },
    });
  } catch (e: any) {
    console.error('Upload slip error:', e);
    return NextResponse.json({ error: e.message || 'Server error' }, { status: 500 });
  }
}
