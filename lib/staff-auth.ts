import crypto from 'crypto';

function getSecret(): string | null {
  return process.env.STAFF_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || null;
}

export function signStaffSession(): string {
  const secret = getSecret();
  if (!secret) {
    throw new Error('STAFF_SESSION_SECRET or SUPABASE_SERVICE_ROLE_KEY is required');
  }
  const timestamp = Date.now().toString();
  const payload = `staff:${timestamp}`;
  const hmac = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}.${hmac}`;
}

export function verifyStaffSession(token?: string | null): boolean {
  const secret = getSecret();
  if (!token || !secret) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [payload, hmac] = parts;
  const [prefix, timestamp] = payload.split(':');
  if (prefix !== 'staff' || !timestamp || !hmac) return false;

  const time = Number(timestamp);
  const now = Date.now();
  // Valid for 30 days and never from the future (>1 min clock skew)
  if (!Number.isFinite(time) || time > now + 60_000 || now - time > 30 * 24 * 60 * 60 * 1000) {
    return false;
  }

  const expectedHmac = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  try {
    const bufA = Buffer.from(hmac);
    const bufB = Buffer.from(expectedHmac);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

export { ALLOWED_STAFF_EMAILS, isAllowedStaffEmail } from './staff-allowlist';
