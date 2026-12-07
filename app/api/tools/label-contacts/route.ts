import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { rateLimit, getIp } from '@/lib/rate-limit';
import { isAllowedStaffEmail, verifyStaffSession } from '@/lib/staff-auth';

export const dynamic = 'force-dynamic';

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function verifyAuth(req: Request): Promise<'ok' | 'rate_limited' | 'unauthorized'> {
  const ip = getIp(req);
  if (!(await rateLimit(`label-contacts:${ip}`, 15, 60_000))) {
    return 'rate_limited';
  }

  // Check header passcode (timing-safe, fail-closed when LABEL_TOOL_PASSCODE is unset)
  const passcode = req.headers.get('x-label-passcode');
  const expectedPasscode = process.env.LABEL_TOOL_PASSCODE;
  if (passcode && expectedPasscode && timingSafeCompare(passcode, expectedPasscode)) {
    return 'ok';
  }

  // Check signed HttpOnly staff session cookie
  try {
    const cookieStore = cookies();
    if (verifyStaffSession(cookieStore.get('staff_token')?.value)) {
      return 'ok';
    }
  } catch {}

  // Check admin/staff Supabase session
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return 'unauthorized';
    if (isAllowedStaffEmail(user.email)) return 'ok';
    const admin = createAdminClient();
    const { data } = await admin.from('admins').select('role').eq('user_id', user.id).maybeSingle();
    return data ? 'ok' : 'unauthorized';
  } catch {
    return 'unauthorized';
  }
}

export async function GET(req: Request) {
  const auth = await verifyAuth(req);
  if (auth === 'rate_limited') return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  if (auth !== 'ok') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createAdminClient();
  const { data, error } = await supabase.from('label_contacts').select('*').order('created_at', { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  
  const mappedData = (data || []).map(item => {
    if (item.type === 'sender' && item.text) {
      try {
        const parsed = JSON.parse(item.text);
        return { ...item, phone: parsed.phone, address: parsed.address };
      } catch (e) {}
    }
    return item;
  });
  
  return NextResponse.json(mappedData);
}

export async function POST(req: Request) {
  const auth = await verifyAuth(req);
  if (auth === 'rate_limited') return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  if (auth !== 'ok') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createAdminClient();
  const body = await req.json();
  
  const processItem = (item: any) => {
    const type = item?.type === 'sender' ? 'sender' : 'receiver';
    const id =
      typeof item?.id === 'string' && item.id.trim()
        ? item.id.trim().slice(0, 120)
        : `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const name = typeof item?.name === 'string' ? item.name.trim().slice(0, 200) : '';

    if (type === 'sender' && typeof item?.text !== 'string') {
      return {
        id,
        type,
        name,
        text: JSON.stringify({
          phone: typeof item?.phone === 'string' ? item.phone.slice(0, 50) : '',
          address: typeof item?.address === 'string' ? item.address.slice(0, 1000) : '',
        }),
      };
    }

    const row: Record<string, any> = {
      id,
      type,
      name,
      text: typeof item?.text === 'string' ? item.text.slice(0, 2000) : '',
    };
    if (typeof item?.phone === 'string') row.phone = item.phone.slice(0, 50);
    if (typeof item?.address === 'string') row.address = item.address.slice(0, 1000);
    if (typeof item?.province === 'string') row.province = item.province.slice(0, 100);
    if (typeof item?.zip === 'string') row.zip = item.zip.slice(0, 20);
    return row;
  };

  if (Array.isArray(body)) {
     const payload = body.map(processItem);
     const { data, error } = await supabase.from('label_contacts').insert(payload).select();
     if (error) return NextResponse.json({ error: error.message }, { status: 500 });
     return NextResponse.json(data);
  } else {
     const payload = processItem(body);
     const { data, error } = await supabase.from('label_contacts').insert([payload]).select();
     if (error) return NextResponse.json({ error: error.message }, { status: 500 });
     return NextResponse.json(data);
  }
}

export async function DELETE(req: Request) {
  const auth = await verifyAuth(req);
  if (auth === 'rate_limited') return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  if (auth !== 'ok') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createAdminClient();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  
  const { error } = await supabase.from('label_contacts').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
