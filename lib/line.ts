import type { Order } from '@/lib/types';

export interface ProductSoldData {
  id?: number | string;
  name?: string | null;
  name_th?: string | null;
  storage_location?: string | null;
  images?: string[] | null;
  name_lazada?: string | null;
  name_shopee?: string | null;
  name_shopee2?: string | null;
  name_facebook?: string | null;
  name_tiktok?: string | null;
  name_instagram?: string | null;
  mark_shopee2?: string | boolean | null;
  mark_fb?: string | boolean | null;
  mark_tt?: string | boolean | null;
  mark_ig?: string | boolean | null;
  metadata?: any;
}

const LINE_PUSH_URL = 'https://api.line.me/v2/bot/message/push';

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://dansiamamulets.com').replace(/\/+$/, '');
}

/** LINE accepts public HTTPS image URLs; pushLineMessages keeps a text-only fallback if LINE rejects an image. */
function isHttpsImageUrl(url?: string | null): url is string {
  return typeof url === 'string' && url.startsWith('https://');
}

async function sendLinePushRequest(token: string, to: string, messages: any[]): Promise<Response> {
  return fetch(LINE_PUSH_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ to, messages }),
  });
}

async function pushLineMessages(
  messages: any[],
  contextLabel: string
): Promise<{ success: boolean; error?: string }> {
  const token = (process.env.LINE_MESSAGING_TOKEN || process.env.LINE_CHANNEL_ACCESS_TOKEN)?.trim();
  const targetId = (process.env.LINE_USER_ID || process.env.LINE_GROUP_ID)?.trim();

  if (!token || !targetId) {
    console.warn(`[line] LINE token or target ID not configured (${contextLabel})`);
    return { success: false, error: 'LINE token or target ID not configured' };
  }

  try {
    const response = await sendLinePushRequest(token, targetId, messages);
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[line] LINE API Error (${contextLabel}): ${response.status} - ${errorText}`);

      // If an image message failed (e.g., unreachable URL or unsupported format), retry text-only
      const textOnly = messages.filter((m) => m?.type === 'text');
      if (textOnly.length > 0 && textOnly.length < messages.length) {
        console.warn(`[line] Retrying ${contextLabel} with text-only fallback`);
        const retryRes = await sendLinePushRequest(token, targetId, textOnly);
        if (retryRes.ok) {
          console.log(`[line] Text-only fallback succeeded (${contextLabel})`);
          return { success: true };
        }
        const retryErr = await retryRes.text();
        console.error(`[line] Text-only fallback failed (${contextLabel}): ${retryRes.status} - ${retryErr}`);
        return { success: false, error: retryErr };
      }

      return { success: false, error: errorText };
    }

    console.log(`[line] Successfully pushed LINE notification (${contextLabel})`);
    return { success: true };
  } catch (err: any) {
    console.error(`[line] Error calling LINE API (${contextLabel}):`, err);
    return { success: false, error: err?.message || 'LINE request failed' };
  }
}

function formatBaht(satang: number): string {
  return `฿${Math.round((Number(satang) || 0) / 100).toLocaleString('en-US')}`;
}

export async function sendLineSoldNotification(
  product: ProductSoldData
): Promise<{ success: boolean; error?: string }> {
  const productName = product.name_th || product.name || 'ไม่ระบุชื่อสินค้า';
  const metadata = product.metadata || {};
  const location = product.storage_location || metadata.storage_location || 'ไม่ระบุ';

  const platforms: string[] = [];
  const lazada = product.name_lazada || metadata.lazada_title;
  const shopee = product.name_shopee || metadata.shopee_title;
  const shopee2 = product.name_shopee2 || metadata.shopee2_title;
  const facebook = product.name_facebook || metadata.facebook_title;
  const tiktok = product.name_tiktok || metadata.tiktok_title;
  const instagram = product.name_instagram || metadata.instagram_title;

  if (lazada) platforms.push(`📍 Lazada: ${lazada}`);
  if (shopee) platforms.push(`📍 Shopee: ${shopee}`);
  if (shopee2) platforms.push(`📍 Shopee 2: ${shopee2}`);
  if (facebook) platforms.push(`📍 Facebook: ${facebook}`);
  if (tiktok) platforms.push(`📍 TikTok: ${tiktok}`);
  if (instagram) platforms.push(`📍 Instagram: ${instagram}`);

  let messageText = `🔴 ขายแล้ว: ${productName}\n\n`;
  if (platforms.length > 0) {
    messageText += `⚠️ รีบลบ/ปิดการขายในช่องทางอื่นด่วน:\n${platforms.join('\n')}\n\n`;
  }
  messageText += `ที่เก็บ: ${location}`;

  const messages: any[] = [];
  const firstImage = Array.isArray(product.images) ? product.images[0] : null;
  if (isHttpsImageUrl(firstImage)) {
    messages.push({
      type: 'image',
      originalContentUrl: firstImage,
      previewImageUrl: firstImage,
    });
  }

  messages.push({
    type: 'text',
    text: messageText.slice(0, 4800),
  });

  return pushLineMessages(messages, `sold:${product.id || productName}`);
}

/** Notify LINE admin/group immediately when a paid website order is confirmed. */
export async function sendLineNewOrderNotification(
  order: Order
): Promise<{ success: boolean; error?: string }> {
  const orderNo = order.id.slice(0, 8).toUpperCase();
  const items = Array.isArray(order.items) ? order.items : [];
  const itemLines = items.map((item) => {
    const qty = Number(item.qty) || 1;
    const itemName = item.name_th || item.name || `สินค้า #${item.product_id}`;
    return `• ${itemName} ×${qty} (${formatBaht(item.price * qty)})`;
  });

  const addr = (order.shipping_address || {}) as Partial<Order['shipping_address']>;
  const destination = [addr.city, addr.postal_code, addr.country].filter(Boolean).join(', ') || '-';
  const carrierText = order.carrier ? ` (${order.carrier})` : '';

  const discountAmount = Number(order.discount_amount ?? 0);
  const discountLine = discountAmount > 0
    ? `ส่วนลด${order.discount_code ? ` (${order.discount_code})` : ''}: -${formatBaht(discountAmount)}`
    : null;

  const text = [
    `🛒 ออเดอร์ใหม่หน้าเว็บ #${orderNo}`,
    `ลูกค้า: ${order.customer_name || '-'}`,
    `อีเมล: ${order.customer_email}`,
    order.customer_phone ? `โทร: ${order.customer_phone}` : null,
    ``,
    `รายการสินค้า:`,
    ...(itemLines.length > 0 ? itemLines : ['• (ไม่พบรายการสินค้า)']),
    ``,
    `ค่าสินค้า: ${formatBaht(order.subtotal)}`,
    discountLine,
    `ค่าส่ง${carrierText}: ${order.shipping_cost === 0 ? 'ฟรี' : formatBaht(order.shipping_cost)}`,
    `ยอดรวมสุทธิ: ${formatBaht(order.total)}`,
    `ปลายทาง: ${destination}`,
    ``,
    `จัดการออเดอร์: ${getSiteUrl()}/admin/orders/${order.id}`,
  ]
    .filter((line): line is string => line !== null)
    .join('\n')
    .slice(0, 4800);

  return pushLineMessages([{ type: 'text', text }], `new-order:${orderNo}`);
}

/** Notify LINE admin/group urgently when payment cleared but stock decrement failed (oversell risk). */
export async function sendLineOversellNotification(
  order: Order,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const orderNo = order.id.slice(0, 8).toUpperCase();
  const text = [
    `🚨 [OVERSELL ALERT] ออเดอร์ #${orderNo} ตัดสต็อกไม่สำเร็จ!`,
    `ลูกค้า: ${order.customer_name || '-'} (${order.customer_email})`,
    order.customer_phone ? `โทร: ${order.customer_phone}` : null,
    `ยอดชำระ: ${formatBaht(order.total)}`,
    `สาเหตุ: ${reason}`,
    `สถานะถูกตั้งเป็น pending_review (ยังไม่ได้ส่งอีเมลยืนยันให้ลูกค้า)`,
    `รีบตรวจสอบและติดต่อ/คืนเงิน: ${getSiteUrl()}/admin/orders/${order.id}`,
  ]
    .filter((line): line is string => line !== null)
    .join('\n')
    .slice(0, 4800);

  return pushLineMessages([{ type: 'text', text }], `oversell:${orderNo}`);
}

/** Notify LINE admin/group when a customer uploads an Alipay / manual payment slip. */
export async function sendLineSlipUploadedNotification(order: {
  id: string;
  customer_name?: string | null;
  customer_email: string;
  total: number;
  currency?: string | null;
  payment_slip_url?: string | null;
  cnyAmount?: string | null;
}): Promise<{ success: boolean; error?: string }> {
  const orderNo = order.id.slice(0, 8).toUpperCase();
  const cnyPart = order.cnyAmount ? ` / ¥${order.cnyAmount} CNY` : '';
  const text = [
    `🧾 ลูกค้าอัปโหลดสลิปใหม่ #${orderNo}`,
    `ลูกค้า: ${order.customer_name || '-'} (${order.customer_email})`,
    `ยอดออเดอร์: ${formatBaht(order.total)} (${(order.currency || 'thb').toUpperCase()})${cnyPart}`,
    `กรุณาตรวจสอบสลิปและอนุมัติในแอดมิน:`,
    `${getSiteUrl()}/admin/orders/${order.id}`,
  ]
    .join('\n')
    .slice(0, 4800);

  const messages: any[] = [];
  if (isHttpsImageUrl(order.payment_slip_url)) {
    messages.push({
      type: 'image',
      originalContentUrl: order.payment_slip_url,
      previewImageUrl: order.payment_slip_url,
    });
  }
  messages.push({ type: 'text', text });

  return pushLineMessages(messages, `slip:${orderNo}`);
}
