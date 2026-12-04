/** Return true when a discount code row is open/multi-use (partner/campaign code) rather than email-locked. */
export function isMultiUsePartnerCode(dc: { email?: string | null }): boolean {
  const email = dc.email?.trim();
  return !email || email === '*';
}
