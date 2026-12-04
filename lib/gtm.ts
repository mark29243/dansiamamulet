declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

/** Push an event payload to Google Tag Manager's dataLayer on the client. */
export function pushDataLayer(payload: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

/** Track viewing a product detail page for GA4 and Pinterest Tag via GTM. */
export function trackViewItem(p: {
  id: number;
  name: string;
  category?: string | null;
  priceSatang: number;
}): void {
  pushDataLayer({ ecommerce: null });
  const value = Number((p.priceSatang / 100).toFixed(2));
  pushDataLayer({
    event: 'view_item',
    currency: 'THB',
    value,
    order_quantity: 1,
    content_ids: [String(p.id)],
    ecommerce: {
      currency: 'THB',
      value,
      items: [
        {
          item_id: String(p.id),
          item_name: p.name,
          item_category: p.category || undefined,
          price: value,
          quantity: 1,
        },
      ],
    },
  });
}

/** Track adding an item to the cart for GA4 and Pinterest Tag via GTM. */
export function trackAddToCart(item: {
  product_id: number;
  name: string;
  price: number;
  qty: number;
}): void {
  pushDataLayer({ ecommerce: null });
  const unitPrice = Number((item.price / 100).toFixed(2));
  const value = Number(((item.price * item.qty) / 100).toFixed(2));
  pushDataLayer({
    event: 'add_to_cart',
    currency: 'THB',
    value,
    order_quantity: item.qty,
    content_ids: [String(item.product_id)],
    ecommerce: {
      currency: 'THB',
      value,
      items: [
        {
          item_id: String(item.product_id),
          item_name: item.name,
          price: unitPrice,
          quantity: item.qty,
        },
      ],
    },
  });
}

/** Track starting checkout with cart items for GA4 and Pinterest Tag via GTM. */
export function trackBeginCheckout(
  items: Array<{ product_id: number; name: string; price: number; qty: number }>,
  subtotalSatang: number
): void {
  pushDataLayer({ ecommerce: null });
  const value = Number((subtotalSatang / 100).toFixed(2));
  const orderQty = items.reduce((s, i) => s + i.qty, 0);
  pushDataLayer({
    event: 'begin_checkout',
    currency: 'THB',
    value,
    order_quantity: orderQty,
    content_ids: items.map((i) => String(i.product_id)),
    ecommerce: {
      currency: 'THB',
      value,
      items: items.map((i) => ({
        item_id: String(i.product_id),
        item_name: i.name,
        price: Number((i.price / 100).toFixed(2)),
        quantity: i.qty,
      })),
    },
  });
}

/** Track completed purchase once per order ID via sessionStorage deduplication. */
export function trackPurchase(order: {
  id: string;
  total: number;
  discount_code?: string | null;
  affiliation?: string | null;
  items?: Array<{ product_id?: number; id?: number; name: string; price: number; qty: number }>;
}): void {
  if (typeof window === 'undefined' || !order.id) return;
  const dedupKey = `dansiam_gtm_purchase_${order.id}`;
  try {
    if (sessionStorage.getItem(dedupKey)) return;
    sessionStorage.setItem(dedupKey, '1');
  } catch {}

  pushDataLayer({ ecommerce: null });
  const value = Number((order.total / 100).toFixed(2));
  const orderItems = Array.isArray(order.items) ? order.items : [];
  const orderQty = orderItems.reduce((s, i) => s + (Number(i.qty) || 1), 0);
  const coupon = order.discount_code?.trim().toUpperCase() || undefined;
  const affiliation = order.affiliation?.trim() || (coupon ? `partner_${coupon}` : undefined);

  pushDataLayer({
    event: 'purchase',
    transaction_id: order.id,
    currency: 'THB',
    value,
    order_quantity: orderQty || 1,
    ...(coupon ? { coupon } : {}),
    content_ids: orderItems.map((i) => String(i.product_id ?? i.id ?? i.name)),
    ecommerce: {
      transaction_id: order.id,
      currency: 'THB',
      value,
      ...(coupon ? { coupon } : {}),
      ...(affiliation ? { affiliation } : {}),
      items: orderItems.map((i) => ({
        item_id: String(i.product_id ?? i.id ?? i.name),
        item_name: i.name,
        price: Number(((Number(i.price) || 0) / 100).toFixed(2)),
        quantity: Number(i.qty) || 1,
      })),
    },
  });
}
