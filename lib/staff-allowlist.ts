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
