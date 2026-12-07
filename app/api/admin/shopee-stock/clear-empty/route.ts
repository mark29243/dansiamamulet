import { NextResponse } from 'next/server';
import { createAdminClient, createClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { verifyStaffSession, isAllowedStaffEmail } from '@/lib/staff-auth';
import { checkOrigin } from '@/lib/csrf';

export const runtime = 'nodejs';

async function requireAdmin() {
  const cookieStore = cookies();
  const staffToken = cookieStore.get('staff_token')?.value;
  if (verifyStaffSession(staffToken)) {
    return { user: { id: 'staff' }, admin: createAdminClient() };
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const admin = createAdminClient();
  const cleanEmail = user.email ? user.email.toLowerCase().trim() : '';
  if (isAllowedStaffEmail(cleanEmail)) {
    return { user, admin };
  }
  let { data: adminRecord } = await admin
    .from('admins')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle();
  if (!adminRecord && cleanEmail) {
    ({ data: adminRecord } = await admin
      .from('admins')
      .select('role')
      .eq('email', cleanEmail)
      .maybeSingle());
  }
  if (!adminRecord) return null;
  return { user, admin };
}

export async function POST(req: Request) {
  if (!checkOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const ctx = await requireAdmin();
  if (!ctx) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const { error } = await ctx.admin
      .from('shopee_products')
      .delete()
      .eq('stock', 0);
      
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ ok: true, message: 'Cleared all out of stock products.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Unknown error' }, { status: 500 });
  }
}
