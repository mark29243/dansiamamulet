/**
 * Email service using Resend (https://resend.com)
 * Free tier: 3,000 emails/month
 * Setup: Sign up → API Keys → add RESEND_API_KEY to env
 *
 * Falls back silently if not configured — orders still work.
 */

import type { Order } from '@/lib/types';
import { formatPrice } from '@/lib/utils';

const DEFAULT_FROM = 'Dan Siam Amulets <orders@dansiamamulets.com>';
const DEFAULT_ADMIN_EMAIL = 'dansiamamulets2@gmail.com';
const SUPPORT_EMAIL = 'dansiamamulets2@gmail.com';
const RESEND_API = 'https://api.resend.com/emails';

export type EmailResult = { ok: true; id: string } | { ok: false; error: string };

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://dansiamamulets.com').replace(/\/+$/, '');
}

function getAdminRecipients(): string | string[] {
  const rawAdmin = process.env.ADMIN_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL;
  const list = rawAdmin
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);
  if (list.length === 0) return DEFAULT_ADMIN_EMAIL;
  return list.length === 1 ? list[0] : list;
}

/** Direct tracking link — pre-fills order number + email and auto-looks up */
function trackUrl(order: Order): string {
  const orderNo = order.id.slice(0, 8).toUpperCase();
  return `${getSiteUrl()}/track?order=${orderNo}&email=${encodeURIComponent(order.customer_email)}`;
}

async function sendResendRequest(
  key: string,
  from: string,
  to: string | string[],
  subject: string,
  html: string
): Promise<Response> {
  return fetch(RESEND_API, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to, subject, html }),
  });
}

async function send(to: string | string[], subject: string, html: string): Promise<EmailResult> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    console.warn('[email] RESEND_API_KEY not set — skipping email');
    return { ok: false, error: 'Email not configured' };
  }

  const primaryFrom = process.env.RESEND_FROM?.trim() || DEFAULT_FROM;

  try {
    let res = await sendResendRequest(key, primaryFrom, to, subject, html);
    if (!res.ok) {
      const text = await res.text();
      console.error('[email] Resend error:', res.status, text);

      // Retry once with the verified default domain if RESEND_FROM uses an unverified domain
      if (res.status === 403 && primaryFrom !== DEFAULT_FROM) {
        console.warn('[email] Retrying Resend with default verified domain:', DEFAULT_FROM);
        res = await sendResendRequest(key, DEFAULT_FROM, to, subject, html);
        if (res.ok) {
          const retryData = await res.json();
          return { ok: true, id: retryData.id };
        }
        const retryText = await res.text();
        console.error('[email] Resend retry failed:', res.status, retryText);
        return { ok: false, error: `${res.status}: ${retryText}` };
      }

      return { ok: false, error: `${res.status}: ${text}` };
    }
    const data = await res.json();
    return { ok: true, id: data.id };
  } catch (e: any) {
    console.error('[email] Send failed:', e);
    return { ok: false, error: e.message };
  }
}

export async function sendOrderConfirmation(order: Order): Promise<EmailResult> {
  const orderNo = order.id.slice(0, 8).toUpperCase();
  const itemsHtml = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #EDE0C4;">
          <strong style="color:#2A1E06;">${escapeHtml(i.name)}</strong><br>
          <span style="color:#6B5730;font-size:13px;">Qty: ${i.qty}</span>
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #EDE0C4;text-align:right;color:#8B6914;font-weight:600;">
          ${formatPrice(i.price * i.qty)}
        </td>
      </tr>`
    )
    .join('');

  const addr = (order.shipping_address || {}) as Partial<Order['shipping_address']>;

  const html = baseEmail(
    'Order Confirmation',
    `
    <p style="color:#2A1E06;font-size:16px;line-height:1.6;">
      Hi ${escapeHtml(order.customer_name || 'there')},
    </p>
    <p style="color:#6B5730;font-size:14px;line-height:1.7;">
      Thank you for your order — we've received your payment and are preparing your amulet${order.items.length > 1 ? 's' : ''} for shipment.
    </p>

    <div style="background:#F7F0E3;padding:20px;margin:24px 0;border-left:3px solid #C9A84C;">
      <div style="font-size:11px;color:#8B6914;letter-spacing:2px;text-transform:uppercase;margin-bottom:4px;">Order Number</div>
      <div style="font-size:18px;font-weight:600;color:#8B6914;font-family:Georgia,serif;">#${orderNo}</div>
    </div>

    <table style="width:100%;border-collapse:collapse;margin:20px 0;">
      ${itemsHtml}
      <tr>
        <td style="padding:10px 0;color:#6B5730;font-size:13px;">Subtotal</td>
        <td style="padding:10px 0;text-align:right;color:#6B5730;">${formatPrice(order.subtotal)}</td>
      </tr>
      ${
        Number(order.discount_amount) > 0
          ? `<tr>
        <td style="padding:6px 0;color:#2D5A3D;font-size:13px;">Discount${order.discount_code ? ` (${escapeHtml(order.discount_code)})` : ''}</td>
        <td style="padding:6px 0;text-align:right;color:#2D5A3D;font-weight:600;">-${formatPrice(Number(order.discount_amount))}</td>
      </tr>`
          : ''
      }
      <tr>
        <td style="padding:6px 0;color:#6B5730;font-size:13px;">Shipping</td>
        <td style="padding:6px 0;text-align:right;color:#6B5730;">${order.shipping_cost === 0 ? 'FREE' : formatPrice(order.shipping_cost)}</td>
      </tr>
      <tr>
        <td style="padding:14px 0 6px;border-top:2px solid #C9A84C;color:#2A1E06;font-weight:600;text-transform:uppercase;letter-spacing:2px;font-size:12px;">Total</td>
        <td style="padding:14px 0 6px;border-top:2px solid #C9A84C;text-align:right;color:#8B6914;font-weight:600;font-size:20px;font-family:Georgia,serif;">${formatPrice(order.total)}</td>
      </tr>
    </table>

    <h3 style="color:#8B6914;font-family:Georgia,serif;font-size:14px;letter-spacing:3px;text-transform:uppercase;margin-top:28px;">Shipping To</h3>
    <p style="color:#6B5730;line-height:1.7;font-size:14px;">
      ${escapeHtml(order.customer_name || '')}<br>
      ${escapeHtml(addr.line1 || '')}<br>
      ${addr.line2 ? escapeHtml(addr.line2) + '<br>' : ''}
      ${escapeHtml(addr.city || '')}, ${escapeHtml(addr.postal_code || '')}<br>
      ${escapeHtml(addr.country || '')}
    </p>

    <div style="text-align:center;margin:28px 0;">
      <a href="${trackUrl(order)}" style="display:inline-block;background:#C9A84C;color:#2A1E06;text-decoration:none;padding:12px 32px;font-size:14px;font-weight:600;border-radius:4px;">
        ติดตามสถานะออเดอร์ · Track Your Order
      </a>
    </div>

    <p style="color:#6B5730;font-size:13px;line-height:1.7;margin-top:32px;">
      We'll send you another email with tracking info once your order ships.
      Questions? Reply to this email or contact us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#8B6914;">${SUPPORT_EMAIL}</a>.
    </p>
    `
  );

  return send(order.customer_email, `Order #${orderNo} confirmed — Dan Siam Amulets`, html);
}

export async function sendAdminOrderNotification(order: Order): Promise<EmailResult> {
  const adminRecipients = getAdminRecipients();
  const orderNo = order.id.slice(0, 8).toUpperCase();
  const itemsHtml = order.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #EDE0C4;color:#2A1E06;">${escapeHtml(i.name)} ×${i.qty}</td><td style="padding:8px 0;border-bottom:1px solid #EDE0C4;text-align:right;color:#8B6914;font-weight:600;">${formatPrice(i.price * i.qty)}</td></tr>`
    )
    .join('');

  const addr = (order.shipping_address || {}) as Partial<Order['shipping_address']>;
  const adminOrderUrl = `${getSiteUrl()}/admin/orders/${order.id}`;

  const html = baseEmail(
    'New Order!',
    `
    <p style="color:#2A1E06;font-size:18px;font-weight:600;">🛒 New Order #${orderNo}</p>
    <p style="color:#6B5730;font-size:14px;">
      <strong>${escapeHtml(order.customer_name || '')}</strong><br>
      ${escapeHtml(order.customer_email)}<br>
      ${order.customer_phone ? escapeHtml(order.customer_phone) : ''}
    </p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      ${itemsHtml}
      ${
        Number(order.discount_amount) > 0
          ? `<tr><td style="padding:8px 0;color:#2D5A3D;">Discount${order.discount_code ? ` (${escapeHtml(order.discount_code)})` : ''}</td><td style="padding:8px 0;text-align:right;color:#2D5A3D;font-weight:600;">-${formatPrice(Number(order.discount_amount))}</td></tr>`
          : ''
      }
      <tr><td style="padding:8px 0;color:#6B5730;">Shipping</td><td style="padding:8px 0;text-align:right;color:#6B5730;">${order.shipping_cost === 0 ? 'FREE' : formatPrice(order.shipping_cost)}</td></tr>
      <tr><td style="padding:10px 0;border-top:2px solid #C9A84C;font-weight:600;color:#2A1E06;">Total</td><td style="padding:10px 0;border-top:2px solid #C9A84C;text-align:right;color:#8B6914;font-weight:600;font-size:18px;">${formatPrice(order.total)}</td></tr>
    </table>
    <p style="color:#6B5730;font-size:14px;line-height:1.7;">
      <strong>Ship to:</strong><br>
      ${escapeHtml(addr.line1 || '')}${addr.line2 ? ', ' + escapeHtml(addr.line2) : ''}<br>
      ${escapeHtml(addr.city || '')} ${escapeHtml(addr.postal_code || '')}, ${escapeHtml(addr.country || '')}
    </p>
    <div style="text-align:center;margin:24px 0;">
      <a href="${escapeHtml(adminOrderUrl)}" style="display:inline-block;background:#C9A84C;color:#2A1E06;text-decoration:none;padding:10px 24px;font-size:13px;font-weight:600;border-radius:4px;">
        เปิดจัดการออเดอร์ในแอดมิน
      </a>
    </div>
    `
  );

  return send(adminRecipients, `🛒 New Order #${orderNo} — ฿${(order.total / 100).toLocaleString()}`, html);
}

/** Notify admin urgently when payment cleared but stock deduction failed (oversell risk). */
export async function sendAdminOversellNotification(order: Order, reason: string): Promise<EmailResult> {
  const adminRecipients = getAdminRecipients();
  const orderNo = order.id.slice(0, 8).toUpperCase();
  const adminOrderUrl = `${getSiteUrl()}/admin/orders/${order.id}`;

  const html = baseEmail(
    'OVERSELL ALERT',
    `
    <p style="color:#B91C1C;font-size:18px;font-weight:700;">🚨 Oversell Alert — Order #${orderNo}</p>
    <p style="color:#2A1E06;font-size:14px;line-height:1.7;">
      Stripe payment cleared, but stock deduction failed. The order has been set to <strong>pending_review</strong>, and customer confirmation email &amp; accounting sync were skipped.
    </p>
    <p style="color:#6B5730;font-size:14px;line-height:1.7;">
      <strong>Customer:</strong> ${escapeHtml(order.customer_name || '-')} (${escapeHtml(order.customer_email)})<br>
      ${order.customer_phone ? `<strong>Phone:</strong> ${escapeHtml(order.customer_phone)}<br>` : ''}
      <strong>Total Paid:</strong> ${formatPrice(order.total)}<br>
      <strong>Error:</strong> ${escapeHtml(reason)}
    </p>
    <div style="text-align:center;margin:24px 0;">
      <a href="${escapeHtml(adminOrderUrl)}" style="display:inline-block;background:#B91C1C;color:#fff;text-decoration:none;padding:10px 24px;font-size:13px;font-weight:600;border-radius:4px;">
        Review Order #${orderNo} in Admin
      </a>
    </div>
    `
  );

  return send(adminRecipients, `🚨 OVERSELL ALERT — Order #${orderNo} requires immediate review`, html);
}

/** Notify admin by email when a customer uploads an Alipay / manual payment slip. */
export async function sendAdminSlipUploadedNotification(order: {
  id: string;
  customer_name?: string | null;
  customer_email: string;
  customer_phone?: string | null;
  total: number;
  payment_slip_url?: string | null;
  cnyAmount?: string | null;
}): Promise<EmailResult> {
  const adminRecipients = getAdminRecipients();
  const orderNo = order.id.slice(0, 8).toUpperCase();
  const adminOrderUrl = `${getSiteUrl()}/admin/orders/${order.id}`;

  const html = baseEmail(
    'Payment Slip Uploaded',
    `
    <p style="color:#2A1E06;font-size:18px;font-weight:600;">🧾 New Payment Slip Uploaded — #${orderNo}</p>
    <p style="color:#6B5730;font-size:14px;line-height:1.7;">
      <strong>${escapeHtml(order.customer_name || '-')}</strong><br>
      ${escapeHtml(order.customer_email)}<br>
      ${order.customer_phone ? escapeHtml(order.customer_phone) + '<br>' : ''}
      Total: <strong style="color:#8B6914;">${formatPrice(order.total)}${order.cnyAmount ? ` (¥${escapeHtml(order.cnyAmount)} CNY)` : ''}</strong>
    </p>
    ${
      order.payment_slip_url
        ? `<p style="margin:16px 0;"><a href="${escapeHtml(order.payment_slip_url)}" style="color:#8B6914;font-weight:600;">ดูรูปสลิปที่อัปโหลด</a></p>`
        : ''
    }
    <div style="text-align:center;margin:24px 0;">
      <a href="${escapeHtml(adminOrderUrl)}" style="display:inline-block;background:#C9A84C;color:#2A1E06;text-decoration:none;padding:10px 24px;font-size:13px;font-weight:600;border-radius:4px;">
        ตรวจสอบและยืนยันยอดในแอดมิน
      </a>
    </div>
    `
  );

  return send(adminRecipients, `🧾 Payment Slip Uploaded #${orderNo} — ฿${(order.total / 100).toLocaleString()}`, html);
}

export async function sendOrderShipped(order: Order): Promise<EmailResult> {
  const orderNo = order.id.slice(0, 8).toUpperCase();
  const itemName = order.items.map((i) => i.name).join(', ');
  const carrier = order.carrier || 'N/A';
  const tracking = order.tracking_number || 'N/A';
  const trackingLink = order.tracking_url || trackUrl(order);

  const html = baseEmail(
    'Your order has shipped',
    `
    <p style="color:#2A1E06;font-size:16px;">
      Dear ${escapeHtml(order.customer_name || 'Customer')},
    </p>
    <p style="color:#6B5730;font-size:14px;line-height:1.7;">
      Thank you for your purchase! We are excited to let you know that your order has been shipped.
    </p>
    <p style="color:#6B5730;font-size:14px;line-height:1.7;">
      Here are your shipping details:<br><br>
      <strong>Order Number:</strong> #${orderNo}<br>
      <strong>Item:</strong> ${escapeHtml(itemName)}<br>
      <strong>Courier:</strong> ${escapeHtml(carrier)}<br>
      <strong>Tracking Number:</strong> ${escapeHtml(tracking)}<br>
      <strong>Track Your Order Here:</strong> <a href="${escapeHtml(trackingLink)}" style="color:#8B6914;">${escapeHtml(trackingLink)}</a>
    </p>
    <p style="color:#6B5730;font-size:14px;line-height:1.7;">
      Estimated delivery time is approximately 14-21 business days, depending on customs clearance in your country.
    </p>
    <p style="color:#6B5730;font-size:14px;line-height:1.7;">
      If you have any questions, please feel free to contact us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#8B6914;">${SUPPORT_EMAIL}</a>.
    </p>
    <p style="color:#6B5730;font-size:14px;line-height:1.7;">
      Best regards,<br>
      Dan Siam Amulets
    </p>
    `
  );
  return send(order.customer_email, `Shipping Update for Order #${orderNo}`, html);
}

function baseEmail(title: string, body: string): string {
  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#F7F0E3;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F0E3;padding:40px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border:1px solid #EDE0C4;">
        <tr>
          <td style="background:#1A1208;padding:24px;text-align:center;">
            <h1 style="color:#C9A84C;margin:0;font-family:Georgia,serif;font-style:italic;font-size:24px;letter-spacing:2px;">Dan Siam Amulets</h1>
            <div style="color:#6B5730;font-size:10px;letter-spacing:3px;margin-top:6px;">AUTHENTIC SACRED THAI AMULETS</div>
          </td>
        </tr>
        <tr><td style="padding:32px;">
          ${body}
        </td></tr>
        <tr>
          <td style="background:#1A1208;padding:18px;text-align:center;color:#9A8155;font-size:11px;">
            © ${new Date().getFullYear()} Dan Siam Amulets · 🇹🇭 Made in Thailand<br>
            <a href="mailto:${SUPPORT_EMAIL}" style="color:#C9A84C;text-decoration:none;">${SUPPORT_EMAIL}</a>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
