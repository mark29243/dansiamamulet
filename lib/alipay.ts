/** CNY amount and rate saved in an Alipay order's notes at checkout. Null for other orders. */
export function parseAlipayNotes(notes?: string | null): { cny: string; rate: number | null } | null {
  if (!notes?.startsWith('{')) return null;
  try {
    const parsed = JSON.parse(notes);
    if (!parsed?.alipay_cny) return null;
    const rate = Number(parsed.cny_rate);
    return { cny: String(parsed.alipay_cny), rate: rate > 0 ? rate : null };
  } catch {
    return null;
  }
}
