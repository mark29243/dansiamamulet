import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { sendOrderConfirmation, sendOrderShipped } from '@/lib/email';
import { sendLineSoldNotification } from '@/lib/line';
import { buildAccountingSaleRows } from '@/lib/order-query';
import type { Order } from '@/lib/types';

export const runtime = 'nodejs';

async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const admin = createAdminClient();
  const { data } = await admin.from('admins').select('role').eq('user_id', user.id).single();
  if (!data) return null;
  return { user, admin };
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ctx = await requireAdmin();
  if (!ctx) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  const { status, tracking_number, tracking_url, carrier, sendEmail } = body;

  const VALID_STATUSES = ['pending', 'paid', 'pending_alipay', 'pending_review', 'shipped', 'delivered', 'cancelled', 'refunded'];

  const updates: any = {};
  if (status !== undefined) {
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid status value' }, { status: 400 });
    }
    updates.status = status;
  }
  if (tracking_number !== undefined) updates.tracking_number = String(tracking_number).slice(0, 100);
  if (tracking_url !== undefined) updates.tracking_url = String(tracking_url).slice(0, 200);
  if (carrier !== undefined) updates.carrier = String(carrier).slice(0, 50);

  const { data: prev } = await ctx.admin
    .from('orders')
    .select('status, items, subtotal, discount_amount')
    .eq('id', params.id)
    .single();

  if (!prev) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  const isFirstTransitionToPaid =
    status === 'paid' && ['pending', 'pending_alipay', 'pending_review'].includes(prev.status);

  // Decrement stock BEFORE marking paid so out-of-stock approvals fail cleanly without corrupting state
  if (isFirstTransitionToPaid) {
    const { error: stockErr } = await ctx.admin.rpc('decrement_stock', { items: prev.items });
    if (stockErr) {
      console.error('[admin] Stock decrement failed on manual approval:', stockErr.message);
      return NextResponse.json(
        { error: `Insufficient stock: ${stockErr.message}` },
        { status: 409 }
      );
    }
  }

  const { data, error } = await ctx.admin
    .from('orders')
    .update(updates)
    .eq('id', params.id)
    .select('*')
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message || 'Update failed' }, { status: 500 });
  }

  console.log('[audit] order-update', { admin: ctx.user.id, orderId: params.id, updates });

  if (status === 'cancelled' && prev.status !== 'cancelled') {
    await ctx.admin
      .from('discount_codes')
      .update({ used: false, used_at: null, order_id: null })
      .eq('order_id', params.id);
  }

  // Sync to accounting and notify only on first transition from unpaid to paid
  if (isFirstTransitionToPaid) {
    // 1. Sync to accounting (with prorated discount deduction)
    try {
      const { data: existing } = await ctx.admin.from('accounting_records').select('id').eq('order_id', params.id).limit(1);
      if (!existing || existing.length === 0) {
        const accountingInserts = buildAccountingSaleRows(data, 'แอดมินอนุมัติ');
        if (accountingInserts.length > 0) {
          await ctx.admin.from('accounting_records').insert(accountingInserts);
        }
      }
    } catch (e) {
      console.warn('[admin] Accounting sync failed:', e);
    }

    // 2. Notify customer confirmation email & LINE sold-out alerts for zero-stock items
    const productIds = Array.from(
      new Set(
        (Array.isArray(data.items) ? data.items : [])
          .map((i: any) => Number(i?.product_id))
          .filter((id: number) => Number.isInteger(id) && id > 0)
      )
    );
    let soldOutProducts: any[] = [];
    if (productIds.length > 0) {
      const { data: prods, error: prodErr } = await ctx.admin
        .from('products')
        .select(
          'id, name, name_th, stock, images, storage_location, name_lazada, name_shopee, name_shopee2, name_facebook, name_tiktok, name_instagram'
        )
        .in('id', productIds);
      if (prodErr) {
        console.warn('[admin] Failed to fetch products for LINE sold alert:', prodErr.message);
      } else {
        soldOutProducts = (prods ?? []).filter(
          (p: any) => typeof p.stock === 'number' && p.stock <= 0
        );
      }
    }

    const [custEmailRes, ...soldLineResults] = await Promise.allSettled([
      sendOrderConfirmation(data as Order),
      ...soldOutProducts.map((prod) => sendLineSoldNotification(prod)),
    ]);
    if (custEmailRes.status === 'rejected') {
      console.warn('[admin] Customer confirmation email failed:', custEmailRes.reason);
    } else if (!custEmailRes.value.ok) {
      console.warn('[admin] Customer confirmation email failed:', custEmailRes.value.error);
    }
    soldLineResults.forEach((res, idx) => {
      const prodId = soldOutProducts[idx]?.id;
      if (res.status === 'rejected') {
        console.warn(`[admin] LINE sold alert failed (${prodId}):`, res.reason);
      } else if (!res.value.success) {
        console.warn(`[admin] LINE sold alert failed (${prodId}):`, res.value.error);
      }
    });
  }

  // Send shipping email if requested
  if (sendEmail && status === 'shipped' && tracking_number) {
    const emailRes = await sendOrderShipped(data as Order);
    if (!emailRes.ok) {
      console.warn('[admin] Shipping email failed:', emailRes.error);
    }
  }

  return NextResponse.json({ order: data });
}
