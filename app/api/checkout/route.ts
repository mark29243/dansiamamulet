import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import type { CartItem } from '@/lib/types';
import { rateLimit, getIp } from '@/lib/rate-limit';
import { checkOrigin } from '@/lib/csrf';
import { validateShipping, isRemotePostal, type CarrierCode } from '@/lib/shipping';
import { isMultiUsePartnerCode } from '@/lib/discount';

export const runtime = 'nodejs';

type Body = {
  items: CartItem[];
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    address2?: string;
    city: string;
    postal: string;
    country: string;
  };
  shipping_cost: number;
  carrier?: CarrierCode;
  lang: 'th' | 'en' | 'zh';
  payment_method?: 'card' | 'promptpay' | 'alipay';
  discount_code?: string;
};

export async function POST(req: Request) {
  try {
    if (!checkOrigin(req)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (!(await rateLimit(`checkout:${getIp(req)}`, 10, 60_000))) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    const body = (await req.json()) as Body;
    const { items, customer, shipping_cost, carrier, lang, payment_method = 'card', discount_code } = body;

    if (!items?.length) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }
    if (items.length > 50) {
      return NextResponse.json({ error: 'Too many items in cart' }, { status: 400 });
    }
    // Deduplicate and aggregate items by product_id to prevent duplicate item stock bypass
    const aggregatedItemsMap = new Map<number, number>();
    for (const item of items) {
      if (!Number.isInteger(item.qty) || item.qty < 1 || item.qty > 99) {
        return NextResponse.json({ error: 'Invalid item quantity' }, { status: 400 });
      }
      const existing = aggregatedItemsMap.get(item.product_id) ?? 0;
      aggregatedItemsMap.set(item.product_id, existing + item.qty);
    }

    if (
      typeof customer?.email !== 'string' || !customer.email.trim() ||
      typeof customer?.name !== 'string' || !customer.name.trim() ||
      typeof customer?.address !== 'string' || !customer.address.trim() ||
      typeof customer?.city !== 'string' || !customer.city.trim() ||
      typeof customer?.postal !== 'string' || !customer.postal.trim() ||
      typeof customer?.country !== 'string' || customer.country.trim().length !== 2
    ) {
      return NextResponse.json({ error: 'Missing required customer fields' }, { status: 400 });
    }
    const normalizedEmail = customer.email.trim().toLowerCase();
    const normalizedCountry = customer.country.trim().toUpperCase();
    if (
      customer.name.length > 200 ||
      normalizedEmail.length > 200 ||
      customer.address.length > 500 ||
      (typeof customer.address2 === 'string' && customer.address2.length > 500) ||
      customer.city.length > 100 ||
      customer.postal.length > 20 ||
      (typeof customer.phone === 'string' && customer.phone.length > 30)
    ) {
      return NextResponse.json({ error: 'Customer field too long' }, { status: 400 });
    }
    customer.email = normalizedEmail;
    customer.country = normalizedCountry;
    if (typeof shipping_cost !== 'number' || shipping_cost < 0 || shipping_cost > 100_000_00) {
      return NextResponse.json({ error: 'Invalid shipping cost' }, { status: 400 });
    }

    // Server-side shipping validation: recalculate and verify the sent cost
    const totalQty = Array.from(aggregatedItemsMap.values()).reduce((s, q) => s + q, 0);
    const effectiveCarrier = carrier ?? (customer.country === 'TH' ? 'thaipost' : null);
    if (!effectiveCarrier) {
      return NextResponse.json({ error: 'Shipping carrier is required' }, { status: 400 });
    }
    const expectedCost = validateShipping(customer.country, effectiveCarrier, totalQty);
    if (expectedCost === null) {
      return NextResponse.json({ error: 'Invalid shipping method for this destination' }, { status: 400 });
    }

    // Server-side remote area cross-check: carrier remote flag must match postal code
    if (customer.country === 'TH') {
      const serverRemote = isRemotePostal(customer.postal);
      const carrierIsRemote = effectiveCarrier.endsWith('-remote');
      if (serverRemote !== carrierIsRemote) {
        return NextResponse.json({ error: 'Shipping method does not match delivery address' }, { status: 400 });
      }
    }
    // Allow ฿0 free-shipping override for domestic orders over threshold
    const isFreeShipping = customer.country === 'TH' && shipping_cost === 0;
    if (!isFreeShipping && Math.abs(shipping_cost - expectedCost) > 500) {
      return NextResponse.json({ error: 'Shipping cost does not match the calculated rate' }, { status: 400 });
    }

    // Re-validate inventory + prices from DB (don't trust client)
    const admin = createAdminClient();
    const ids = Array.from(aggregatedItemsMap.keys());
    const { data: dbProducts, error } = await admin
      .from('products')
      .select('id, name, name_th, name_zh, price, sale_price, stock, images, published')
      .in('id', ids);

    if (error || !dbProducts) {
      return NextResponse.json({ error: 'Failed to verify products' }, { status: 500 });
    }

    // Check stock & build canonical items list
    const canonicalItems: CartItem[] = [];
    for (const [productId, qty] of aggregatedItemsMap.entries()) {
      const dbp = dbProducts.find((p) => p.id === productId);
      if (!dbp || !dbp.published) {
        return NextResponse.json({ error: `Product ${productId} is unavailable` }, { status: 400 });
      }
      if (dbp.stock < qty) {
        const errorName = lang === 'th' ? (dbp.name_th || dbp.name) : dbp.name;
        return NextResponse.json({ error: `${errorName} — only ${dbp.stock} in stock` }, { status: 400 });
      }
      canonicalItems.push({
        product_id: dbp.id,
        name: dbp.name,
        name_th: dbp.name_th,
        name_zh: dbp.name_zh,
        price: dbp.sale_price ?? dbp.price,                // server-trusted price
        image: (dbp.images as string[])?.[0] ?? '',
        qty: qty,
      });
    }

    const subtotal = canonicalItems.reduce((s, i) => s + i.price * i.qty, 0);

    // Re-verify free shipping eligibility using server-computed subtotal
    if (customer.country === 'TH' && shipping_cost === 0 && subtotal < 100_000) {
      return NextResponse.json({ error: 'Order does not qualify for free shipping' }, { status: 400 });
    }

    // Validate discount code server-side
    let discountAmount = 0;
    let claimSingleUseDiscountId: number | null = null;
    if (discount_code) {
      const code = discount_code.toUpperCase().trim();
      const { data: dc } = await admin
        .from('discount_codes')
        .select('id, percent, free_shipping, expires_at, used, used_at, email')
        .eq('code', code)
        .single();
      const isPartnerCode = dc ? isMultiUsePartnerCode(dc) : false;
      if (
        !dc ||
        dc.used ||
        dc.used_at ||
        new Date(dc.expires_at) < new Date() ||
        (!isPartnerCode && dc.email!.toLowerCase().trim() !== customer.email.toLowerCase().trim())
      ) {
        return NextResponse.json({ error: 'Invalid or expired discount code' }, { status: 400 });
      }
      discountAmount = Math.round(subtotal * dc.percent / 100);
      if (dc.free_shipping) discountAmount += shipping_cost;
      discountAmount = Math.min(discountAmount, subtotal + shipping_cost);
      claimSingleUseDiscountId = isPartnerCode ? null : dc.id;
    }

    const total = subtotal - discountAmount + shipping_cost;
    const isAlipay = payment_method === 'alipay';

    if (total <= 0) {
      return NextResponse.json(
        { error: 'Order total after discount must be greater than 0. Please contact support to redeem a 100% reward.' },
        { status: 400 }
      );
    }
    if (!isAlipay && total < 1000) {
      return NextResponse.json(
        { error: 'Minimum online payment amount is ฿10.' },
        { status: 400 }
      );
    }

    let cnyRate = 0.20; // fallback
    if (isAlipay) {
      try {
        const fx = await fetch('https://open.er-api.com/v6/latest/THB', { next: { revalidate: 3600 } });
        const fxData = await fx.json();
        const live = fxData?.rates?.CNY;
        if (typeof live === 'number' && live > 0 && live < 10) cnyRate = live;
      } catch {
        console.warn('[checkout] FX fetch failed, using fallback rate');
      }
    }
    const currency = isAlipay ? 'cny' : 'thb';
    const toUnit = (satang: number) => isAlipay ? Math.round(satang * cnyRate) : satang;
    const totalCny = isAlipay ? ((total / 100) * cnyRate).toFixed(2) : null;
    if (isAlipay && Number(totalCny) < 1) {
      return NextResponse.json({ error: 'Minimum Alipay payment amount is ¥1.00 CNY.' }, { status: 400 });
    }

    // Get current logged-in user (if any)
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = canonicalItems.map((i) => {
      const displayName = lang === 'th' ? (i.name_th || i.name) : i.name;
      return {
        price_data: {
          currency,
          product_data: {
            name: displayName.slice(0, 250),
            ...(i.image ? { images: [i.image] } : {}),
          },
          unit_amount: toUnit(i.price),
        },
        quantity: i.qty,
      };
    });

    if (shipping_cost > 0) {
      line_items.push({
        price_data: {
          currency,
          product_data: {
            name: lang === 'th' ? 'ค่าจัดส่ง' : lang === 'zh' ? '运费' : 'Shipping',
          },
          unit_amount: toUnit(shipping_cost),
        },
        quantity: 1,
      });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;

    // Create draft order BEFORE redirecting (so we can match it via webhook)
    const { data: order, error: orderErr } = await admin
      .from('orders')
      .insert({
        user_id: user?.id ?? null,
        customer_email: normalizedEmail,
        customer_name: customer.name.trim(),
        customer_phone: customer.phone?.trim() || null,
        shipping_address: {
          line1: customer.address.trim(),
          line2: customer.address2?.trim() || null,
          city: customer.city.trim(),
          postal_code: customer.postal.trim(),
          country: normalizedCountry,
        },
        items: canonicalItems,
        subtotal,
        shipping_cost,
        discount_amount: discountAmount,
        discount_code: discount_code?.toUpperCase().trim() || null,
        carrier: effectiveCarrier,
        total,
        // subtotal, shipping_cost, discount_amount and total are always THB satang.
        // The CNY amount an Alipay customer pays is kept in notes.
        currency: 'thb',
        status: payment_method === 'alipay' ? 'pending_alipay' : 'pending',
        notes: isAlipay ? JSON.stringify({ alipay_cny: totalCny, cny_rate: cnyRate }) : null,
      })
      .select('id')
      .single();

    if (orderErr || !order) {
      console.error('Order create failed:', orderErr);
      return NextResponse.json({ error: 'Could not create order' }, { status: 500 });
    }

    // Atomically claim single-use customer discount code (partner/campaign codes stay multi-use).
    if (claimSingleUseDiscountId) {
      const { data: claimed } = await admin
        .from('discount_codes')
        .update({ used: true, used_at: new Date().toISOString(), order_id: order.id })
        .eq('id', claimSingleUseDiscountId)
        .is('used_at', null)
        .select('id');
      if (!claimed?.length) {
        await admin.from('orders').update({ status: 'cancelled' }).eq('id', order.id);
        return NextResponse.json({ error: 'Invalid or expired discount code' }, { status: 400 });
      }
    }

    // Alipay manual payment — skip Stripe, return CNY amount for QR page
    if (payment_method === 'alipay') {
      return NextResponse.json({ type: 'alipay', orderId: order.id, cnyAmount: totalCny });
    }

    // Create Stripe Checkout Session
    // Discount: Stripe rejects negative unit_amount, so use a one-off coupon instead
    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: 'payment',
      line_items,
      customer_email: customer.email,
      locale: lang === 'th' ? 'th' : lang === 'zh' ? 'zh' : 'en',
      success_url: `${siteUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/cart`,
      metadata: { order_id: order.id },
    };

    // PromptPay: restrict the Stripe page to PromptPay QR only (THB required)
    if (payment_method === 'promptpay') {
      sessionParams.payment_method_types = ['promptpay'];
    }

    let session: Stripe.Checkout.Session;
    try {
      if (discountAmount > 0) {
        const coupon = await stripe.coupons.create({
          amount_off: toUnit(discountAmount),
          currency,
          duration: 'once',
          name: `Discount ${discount_code?.toUpperCase()}`,
        });
        sessionParams.discounts = [{ coupon: coupon.id }];
      }
      session = await stripe.checkout.sessions.create(sessionParams);
    } catch (stripeErr: any) {
      // Stripe failed after we claimed a single-use discount code — release it and cancel the order
      if (claimSingleUseDiscountId) {
        await admin
          .from('discount_codes')
          .update({ used: false, used_at: null, order_id: null })
          .eq('id', claimSingleUseDiscountId);
      }
      await admin.from('orders').update({ status: 'cancelled' }).eq('id', order.id);
      console.error('[checkout] Stripe session create failed:', stripeErr.message);
      return NextResponse.json({ error: 'Payment session could not be created' }, { status: 500 });
    }

    // Save the Stripe session id back on the order
    await admin
      .from('orders')
      .update({ stripe_session_id: session.id })
      .eq('id', order.id);

    return NextResponse.json({ url: session.url, sessionId: session.id, orderId: order.id });
  } catch (e: any) {
    console.error('Checkout error:', e);
    return NextResponse.json({ error: e.message || 'Server error' }, { status: 500 });
  }
}
