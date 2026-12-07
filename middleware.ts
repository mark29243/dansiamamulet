import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const ALLOWED_STAFF_EMAILS = [
  'mark.29243@gmail.com',
  'phatsara7962@gmail.com',
  'jarun240119@gmail.com',
];

async function verifyStaffTokenEdge(token?: string | null): Promise<boolean> {
  const secret = process.env.STAFF_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!token || !secret) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [payload, hmac] = parts;
  const [prefix, timestamp] = payload.split(':');
  if (prefix !== 'staff' || !timestamp || !hmac) return false;

  const time = Number(timestamp);
  const now = Date.now();
  if (!Number.isFinite(time) || time > now + 60_000 || now - time > 30 * 24 * 60 * 60 * 1000) {
    return false;
  }

  try {
    const enc = new TextEncoder();
    const key = await globalThis.crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sigBuf = await globalThis.crypto.subtle.sign('HMAC', key, enc.encode(payload));
    const expectedHex = Array.from(new Uint8Array(sigBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    if (hmac.length !== expectedHex.length) return false;
    let diff = 0;
    for (let i = 0; i < expectedHex.length; i++) {
      diff |= hmac.charCodeAt(i) ^ expectedHex.charCodeAt(i);
    }
    return diff === 0;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only authenticate on admin routes.
  // Public storefront & blogs must NEVER invoke Supabase Auth in middleware,
  // allowing Vercel Edge CDN to serve cached pages with 0ms CPU and maximum speed.
  const isAdminRoute = pathname.startsWith('/admin') || pathname.startsWith('/api/admin');
  if (!isAdminRoute) {
    return NextResponse.next({ request: { headers: request.headers } });
  }

  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value: '', ...options });
        },
      },
    }
  );

  // Guard /api/admin routes — verify valid staff HMAC or authenticated admin user
  if (pathname.startsWith('/api/admin')) {
    const isStaffStockApi =
      pathname.startsWith('/api/admin/shopee-stock') ||
      pathname.startsWith('/api/admin/june-stock') ||
      pathname.startsWith('/api/admin/mark-stock') ||
      pathname.startsWith('/api/admin/import-shopee') ||
      pathname.startsWith('/api/admin/clear-products');

    if (isStaffStockApi && (await verifyStaffTokenEdge(request.cookies.get('staff_token')?.value))) {
      return response;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const cleanEmail = user.email ? user.email.toLowerCase().trim() : '';
    if (isStaffStockApi && cleanEmail && ALLOWED_STAFF_EMAILS.includes(cleanEmail)) {
      return response;
    }

    const { data: adminRow } = await supabase
      .from('admins')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!adminRow) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return response;
  }

  // Guard /admin routes — redirect unauthenticated users to sign-in
  if (pathname.startsWith('/admin')) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      const signIn = new URL('/signin', request.url);
      signIn.searchParams.set('next', pathname);
      return NextResponse.redirect(signIn);
    }
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
