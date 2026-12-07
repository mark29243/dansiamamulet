import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/supabase/server';
import { checkOrigin } from '@/lib/csrf';
import { rateLimit } from '@/lib/rate-limit';
import { sendLineNewOrderNotification, sendLineSoldNotification } from '@/lib/line';
import { sendAdminOrderNotification } from '@/lib/email';
import type { Order } from '@/lib/types';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!checkOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const adminCtx = await requireAdmin();
  if (!adminCtx) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!(await rateLimit(`test-notify:${adminCtx.user.id}`, 5, 60_000))) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const { data: sample } = await adminCtx.admin
      .from('products')
      .select(
        'id, name, name_th, price, images, storage_location, name_lazada, name_shopee, name_shopee2, name_facebook, name_tiktok, name_instagram'
      )
      .eq('published', true)
      .limit(1)
      .maybeSingle();

    const unitPrice = Number(sample?.price) > 0 ? Number(sample!.price) : 50000;
    const itemName = sample?.name || 'Sample Thai Amulet (Notification Test)';
    const itemNameTh = sample?.name_th || 'พระเครื่องตัวอย่าง (ทดสอบระบบแจ้งเตือน)';
    const firstImage = Array.isArray(sample?.images) && typeof sample.images[0] === 'string'
      ? sample.images[0]
      : '';

    const mockOrder: Order = {
      id: 'test0000-0000-0000-0000-000000000000',
      user_id: null,
      customer_email: 'test@dansiamamulets.com',
      customer_name: '[TEST] ทดสอบระบบแจ้งเตือน',
      customer_phone: '089-815-7535',
      shipping_address: {
        line1: '123 Test Street',
        city: 'Singapore',
        postal_code: '238841',
        country: 'SG',
      },
      items: [
        {
          product_id: sample?.id ?? 0,
          name: `[TEST] ${itemName}`,
          name_th: `[TEST] ${itemNameTh}`,
          price: unitPrice,
          image: firstImage,
          qty: 1,
        },
      ],
      subtotal: unitPrice,
      shipping_cost: 17500,
      total: unitPrice + 17500,
      currency: 'thb',
      stripe_session_id: null,
      stripe_payment_id: null,
      status: 'paid',
      notes: 'Admin notification self-test',
      payment_slip_url: null,
      payment_slip_uploaded_at: null,
      tracking_number: null,
      tracking_url: null,
      carrier: 'epacket',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const [lineOrderSettled, lineSoldSettled, emailSettled] = await Promise.allSettled([
      sendLineNewOrderNotification(mockOrder),
      sendLineSoldNotification({
        id: sample?.id ?? 0,
        name: `[TEST] ${itemName}`,
        name_th: `[TEST] ${itemNameTh}`,
        storage_location: sample?.storage_location ?? 'ทดสอบระบบ',
        images: sample?.images ?? [],
        name_lazada: sample?.name_lazada ?? null,
        name_shopee: sample?.name_shopee ?? null,
        name_shopee2: sample?.name_shopee2 ?? null,
        name_facebook: sample?.name_facebook ?? null,
        name_tiktok: sample?.name_tiktok ?? null,
        name_instagram: sample?.name_instagram ?? null,
      }),
      sendAdminOrderNotification(mockOrder),
    ]);

    const lineOrder =
      lineOrderSettled.status === 'fulfilled'
        ? { ok: lineOrderSettled.value.success, error: lineOrderSettled.value.error ?? null }
        : { ok: false, error: String(lineOrderSettled.reason) };

    const lineSold =
      lineSoldSettled.status === 'fulfilled'
        ? { ok: lineSoldSettled.value.success, error: lineSoldSettled.value.error ?? null }
        : { ok: false, error: String(lineSoldSettled.reason) };

    const adminEmail =
      emailSettled.status === 'fulfilled'
        ? { ok: emailSettled.value.ok, id: emailSettled.value.ok ? emailSettled.value.id : null, error: emailSettled.value.ok ? null : emailSettled.value.error }
        : { ok: false, id: null, error: String(emailSettled.reason) };

    return NextResponse.json({
      lineOrder,
      lineSold,
      adminEmail,
      env: {
        hasResendKey: Boolean(process.env.RESEND_API_KEY?.trim()),
        hasResendFrom: Boolean(process.env.RESEND_FROM?.trim()),
        hasAdminEmail: Boolean(process.env.ADMIN_EMAIL?.trim()),
        hasLineToken: Boolean((process.env.LINE_MESSAGING_TOKEN || process.env.LINE_CHANNEL_ACCESS_TOKEN)?.trim()),
        hasLineTarget: Boolean((process.env.LINE_USER_ID || process.env.LINE_GROUP_ID)?.trim()),
      },
    });
  } catch (err: any) {
    console.error('[test-notifications] Error:', err);
    return NextResponse.json({ error: err?.message || 'Internal server error' }, { status: 500 });
  }
}
