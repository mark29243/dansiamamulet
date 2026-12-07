import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/server';
import { sendOrderConfirmation, sendAdminOrderNotification, sendAdminOversellNotification } from '@/lib/email';
import { sendLineNewOrderNotification, sendLineSoldNotification, sendLineOversellNotification } from '@/lib/line';
import { buildAccountingSaleRows } from '@/lib/order-query';
import type { Order } from '@/lib/types';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const sig = req.headers.get('stripe-signature');
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !secret) {
    return NextResponse.json({ error: 'Missing signature or webhook secret' }, { status: 400 });
  }

  const body = await req.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, secret);
  } catch (err: any) {
    console.error('[webhook] Signature verification failed:', err.message);
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 });
  }

  const admin = createAdminClient();

  // Idempotency: check if event was already successfully processed
  try {
    const { data: existingEvent } = await admin
      .from('processed_webhook_events')
      .select('stripe_event_id')
      .eq('stripe_event_id', event.id)
      .maybeSingle();

    if (existingEvent) {
      console.log(`[webhook] Event ${event.id} already processed — skipping duplicate`);
      return NextResponse.json({ received: true, duplicate: true });
    }
  } catch (e: any) {
    console.warn('[webhook] Idempotency check error:', e.message);
  }

  try {
    switch (event.type) {
      // `completed` fires for all methods; for async methods (PromptPay) the
      // payment may not have cleared yet — `async_payment_succeeded` fires later.
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.order_id;
        if (!orderId) {
          console.error('[webhook] No order_id in session metadata');
          break;
        }

        // Async payment methods: only mark paid once the money actually cleared
        if (session.payment_status !== 'paid') {
          console.log(`[webhook] Order ${orderId.slice(0, 8)} session completed but payment_status=${session.payment_status} — waiting for async_payment_succeeded`);
          break;
        }

        // 1. Mark order as paid — idempotency: only update if still pending
        const { data: order, error: updateErr } = await admin
          .from('orders')
          .update({
            status: 'paid',
            stripe_payment_id: typeof session.payment_intent === 'string' ? session.payment_intent : null,
          })
          .eq('id', orderId)
          .in('status', ['pending', 'pending_alipay'])
          .select('*')
          .single();

        if (updateErr || !order) {
          const { data: existingOrder } = await admin
            .from('orders')
            .select('status')
            .eq('id', orderId)
            .maybeSingle();

          if (existingOrder && ['paid', 'shipped', 'delivered', 'pending_review', 'refunded'].includes(existingOrder.status)) {
            console.log(`[webhook] Order ${orderId.slice(0, 8)} already processed with status=${existingOrder.status}`);
            break;
          }

          console.error('[webhook] Order update failed:', updateErr);
          return NextResponse.json({ error: 'Order update failed' }, { status: 500 });
        }

        // 2. Atomically decrement stock via RPC (prevents oversell race)
        const { error: stockErr } = await admin.rpc('decrement_stock', { items: order.items });
        if (stockErr) {
          console.error('[webhook] Stock decrement failed (OVERSELL ALERT):', stockErr.message);
          await admin
            .from('orders')
            .update({
              notes: `[OVERSELL WARNING]: Stock deduction failed: ${stockErr.message}`,
              status: 'pending_review',
            })
            .eq('id', orderId);

          await Promise.allSettled([
            sendLineOversellNotification(order as Order, stockErr.message),
            sendAdminOversellNotification(order as Order, stockErr.message),
          ]);
          break;
        }

        // 3. Auto-sync to accounting (prorate discount across items)
        try {
          // Check if already exists to prevent duplicates
          const { data: existing } = await admin.from('accounting_records').select('id').eq('order_id', order.id).limit(1);

          if (!existing || existing.length === 0) {
            const accountingInserts = buildAccountingSaleRows(order, 'หน้าเว็บ');

            if (accountingInserts.length > 0) {
              const { error: accErr } = await admin.from('accounting_records').insert(accountingInserts);
              if (accErr) console.warn('[webhook] Accounting sync failed:', accErr);
            }
          }
        } catch (accE) {
          console.warn('[webhook] Accounting sync error:', accE);
        }

        // 4. Send email & LINE notifications (non-blocking)
        const productIds = Array.from(
          new Set(
            (Array.isArray(order.items) ? order.items : [])
              .map((i: any) => Number(i?.product_id))
              .filter((id: number) => Number.isInteger(id) && id > 0)
          )
        );
        let soldOutProducts: any[] = [];
        if (productIds.length > 0) {
          const { data: prods, error: prodFetchErr } = await admin
            .from('products')
            .select(
              'id, name, name_th, stock, images, storage_location, name_lazada, name_shopee, name_shopee2, name_facebook, name_tiktok, name_instagram'
            )
            .in('id', productIds);
          if (prodFetchErr) {
            console.warn('[webhook] Failed to fetch products for LINE sold alert:', prodFetchErr.message);
          } else {
            soldOutProducts = (prods ?? []).filter(
              (p: any) => typeof p.stock === 'number' && p.stock <= 0
            );
          }
        }

        const [emailRes, adminEmailRes, lineOrderRes, ...lineSoldResults] = await Promise.allSettled([
          sendOrderConfirmation(order as Order),
          sendAdminOrderNotification(order as Order),
          sendLineNewOrderNotification(order as Order),
          ...soldOutProducts.map((prod) => sendLineSoldNotification(prod)),
        ]);

        if (emailRes.status === 'rejected') {
          console.warn('[webhook] Customer email failed:', emailRes.reason);
        } else if (!emailRes.value.ok) {
          console.warn('[webhook] Customer email failed:', emailRes.value.error);
        }
        if (adminEmailRes.status === 'rejected') {
          console.warn('[webhook] Admin email failed:', adminEmailRes.reason);
        } else if (!adminEmailRes.value.ok) {
          console.warn('[webhook] Admin email failed:', adminEmailRes.value.error);
        }
        if (lineOrderRes.status === 'rejected') {
          console.warn('[webhook] LINE order alert failed:', lineOrderRes.reason);
        } else if (!lineOrderRes.value.success) {
          console.warn('[webhook] LINE order alert failed:', lineOrderRes.value.error);
        }
        lineSoldResults.forEach((res, idx) => {
          const prodId = soldOutProducts[idx]?.id;
          if (res.status === 'rejected') {
            console.warn(`[webhook] LINE sold alert failed (${prodId}):`, res.reason);
          } else if (!res.value.success) {
            console.warn(`[webhook] LINE sold alert failed (${prodId}):`, res.value.error);
          }
        });

        console.log(`[webhook] ✓ Order ${orderId.slice(0, 8)} marked paid`);
        break;
      }

      case 'checkout.session.expired':
      case 'checkout.session.async_payment_failed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.order_id;
        if (orderId) {
          // Only cancel if not already paid (guard against out-of-order events)
          await admin
            .from('orders')
            .update({ status: 'cancelled' })
            .eq('id', orderId)
            .in('status', ['pending', 'pending_alipay']);
          // Release the single-use discount code so the customer can use it again
          await admin
            .from('discount_codes')
            .update({ used: false, used_at: null, order_id: null })
            .eq('order_id', orderId);
          console.log(`[webhook] Order ${orderId.slice(0, 8)} cancelled (${event.type})`);
        }
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        if (charge.payment_intent) {
          await admin
            .from('orders')
            .update({ status: 'refunded' })
            .eq('stripe_payment_id', charge.payment_intent as string);
          console.log(`[webhook] Order refunded: ${charge.payment_intent}`);
        }
        break;
      }
    }

    // Record event as processed once handled successfully
    try {
      const { error: recErr } = await admin
        .from('processed_webhook_events')
        .insert({ event_id: event.id, stripe_event_id: event.id, event_type: event.type });
      if (recErr) console.warn('[webhook] Failed to record processed event:', recErr.message);
    } catch (recErr: any) {
      console.warn('[webhook] Failed to record processed event:', recErr.message);
    }

    return NextResponse.json({ received: true });
  } catch (e: any) {
    console.error('[webhook] Handler error:', e);
    return NextResponse.json({ error: 'Handler error' }, { status: 500 });
  }
}
