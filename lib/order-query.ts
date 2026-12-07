export function escapeIlike(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

export type OrderIdFilter =
  | { type: 'uuid'; value: string }
  | { type: 'prefix'; min: string; max: string };

const FULL_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HEX_PREFIX_RE = /^[0-9a-f]{6,8}$/i;

/** Parse either a full UUID or a 6-8 hex order prefix (e.g. "#9B2E20EE") into a range query for Postgres uuid columns. */
export function parseOrderIdFilter(raw: string): OrderIdFilter | null {
  const cleaned = raw.trim().replace(/^#+/, '').trim();
  if (!cleaned) return null;

  if (FULL_UUID_RE.test(cleaned)) {
    return { type: 'uuid', value: cleaned.toLowerCase() };
  }

  if (HEX_PREFIX_RE.test(cleaned)) {
    const hex = cleaned.toLowerCase();
    return {
      type: 'prefix',
      min: `${hex.padEnd(8, '0')}-0000-0000-0000-000000000000`,
      max: `${hex.padEnd(8, 'f')}-ffff-ffff-ffff-ffffffffffff`,
    };
  }

  return null;
}

export function buildAccountingSaleRows(
  order: {
    id: string;
    items?: Array<{ name?: string; price?: number; qty?: number; quantity?: number }>;
    subtotal?: number;
    discount_amount?: number | null;
  },
  category: string
) {
  const date = new Date().toISOString().split('T')[0];
  const rawUnits: Array<{ name: string; priceSatang: number }> = [];
  for (const item of order.items || []) {
    const qty = Math.max(1, Number(item.qty || item.quantity || 1));
    const unitPrice = Number(item.price) || 0;
    for (let i = 0; i < qty; i++) {
      rawUnits.push({ name: item.name || 'Item', priceSatang: unitPrice });
    }
  }
  if (rawUnits.length === 0) return [];

  const subtotalSatang = Number(order.subtotal) || rawUnits.reduce((s, u) => s + u.priceSatang, 0);
  const productDiscountSatang = Math.min(Math.max(0, Number(order.discount_amount) || 0), Math.max(0, subtotalSatang));
  const netTotalSatang = Math.max(0, subtotalSatang - productDiscountSatang);
  const ratio = subtotalSatang > 0 ? netTotalSatang / subtotalSatang : 1;

  let assignedSatang = 0;
  return rawUnits.map((unit, idx) => {
    let unitNetSatang: number;
    if (idx === rawUnits.length - 1) {
      unitNetSatang = Math.max(0, netTotalSatang - assignedSatang);
    } else {
      unitNetSatang = Math.round(unit.priceSatang * ratio);
      assignedSatang += unitNetSatang;
    }
    return {
      date,
      type: 'SALE',
      category,
      product_name: unit.name,
      amount: unitNetSatang / 100,
      cost: 0,
      order_id: order.id,
    };
  });
}
