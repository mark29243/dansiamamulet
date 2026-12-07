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

export const ALLOWED_STAFF_EMAILS: readonly string[] = [
  'mark.29243@gmail.com',
  'phatsara7962@gmail.com',
  'jarun240119@gmail.com',
];

export function isAllowedStaffEmail(email?: string | null): boolean {
  if (!email) return false;
  const clean = email.toLowerCase().trim();
  return ALLOWED_STAFF_EMAILS.includes(clean);
}
