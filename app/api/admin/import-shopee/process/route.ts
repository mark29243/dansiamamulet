import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { uploadToR2 } from '@/lib/r2';
import { verifyStaffSession, isAllowedStaffEmail } from '@/lib/staff-auth';

export const runtime = 'nodejs';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

async function requireAdminOrStaff() {
  const cookieStore = cookies();
  if (verifyStaffSession(cookieStore.get('staff_token')?.value)) {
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

  let { data: adminRow } = await admin
    .from('admins')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!adminRow && cleanEmail) {
    ({ data: adminRow } = await admin
      .from('admins')
      .select('role')
      .eq('email', cleanEmail)
      .maybeSingle());
  }

  if (!adminRow) return null;
  return { user, admin };
}

function isOwnMediaUrl(host: string): boolean {
  return (
    host === 'dansiamamulets.com' ||
    host === 'www.dansiamamulets.com' ||
    host === 'pub-37c44db5189443e5945025e6f5b8855f.r2.dev'
  );
}

function isAllowedShopeeCdnHost(host: string): boolean {
  return (
    host.endsWith('.susercontent.com') ||
    host.endsWith('.shopee.co.th') ||
    host.endsWith('.shopee.com') ||
    host === 'cf.shopee.co.th' ||
    host === 'cf.shopee.com'
  );
}

async function downloadAndUploadImage(shopeeUrl: string): Promise<string | null> {
  try {
    const parsed = new URL(shopeeUrl);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();

    if (isOwnMediaUrl(host)) {
      return shopeeUrl;
    }
    if (!isAllowedShopeeCdnHost(host)) {
      console.warn('[import-shopee/process] Blocked disallowed image host:', host);
      return null;
    }

    const res = await fetch(parsed.toString(), { redirect: 'error' });
    if (!res.ok) throw new Error(`Failed to fetch image: ${res.statusText}`);

    const rawMime = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (rawMime && !ALLOWED_IMAGE_MIME.has(rawMime)) {
      return null;
    }

    const contentLength = Number(res.headers.get('content-length') || 0);
    if (contentLength > MAX_IMAGE_BYTES) return null;

    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.byteLength > MAX_IMAGE_BYTES) return null;

    const ext = shopeeUrl.split('.').pop()?.split('?')[0] || 'jpg';
    const finalExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext.toLowerCase()) ? ext.toLowerCase() : 'jpg';
    const key = `products/shopee-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${finalExt}`;

    const r2Url = await uploadToR2(key, buffer, rawMime || 'image/jpeg');
    return r2Url;
  } catch (error) {
    console.error('Error migrating image:', shopeeUrl, error);
    return null;
  }
}

export async function POST(req: Request) {
  const ctx = await requireAdminOrStaff();
  if (!ctx) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const { products, targetStore = 'shopee1' } = await req.json();
    if (!Array.isArray(products)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    let success = 0;
    let errorCount = 0;

    for (const p of products) {
      try {
        const name = p.name?.trim();
        if (!name) {
          errorCount++;
          continue;
        }

        // Process images
        const r2Images: string[] = [];
        if (p.shopee_images && Array.isArray(p.shopee_images)) {
          for (const url of p.shopee_images) {
            if (url) {
              const uploadedUrl = await downloadAndUploadImage(url);
              if (uploadedUrl) r2Images.push(uploadedUrl);
            }
          }
        }

        const tableName = targetStore === 'june' ? 'june_products' : 'shopee_products';

        // Find existing product by name
        const { data: existing, error: findErr } = await ctx.admin
          .from(tableName)
          .select('id, images')
          .eq('name', name)
          .maybeSingle();

        if (findErr) throw findErr;

        const updateData: any = {};
        const rawStock = p.stock;
        const parsedStock =
          rawStock !== undefined && rawStock !== null && String(rawStock).trim() !== ''
            ? parseInt(String(rawStock), 10)
            : undefined;
        
        // Auto-delete logic: If stock is 0, delete from DB and skip import
        if (parsedStock === 0) {
          if (existing) {
            const { error: delErr } = await ctx.admin.from(tableName).delete().eq('id', existing.id);
            if (delErr) throw delErr;
          }
          success++;
          continue; // Skip the rest of the processing for this product
        }

        // If we got price or stock from Shopee, update them
        const rawPrice = p.price;
        if (rawPrice !== undefined && rawPrice !== null && String(rawPrice).trim() !== '') {
          const parsedPrice = parseFloat(String(rawPrice));
          if (Number.isFinite(parsedPrice)) updateData.price = parsedPrice;
        }
        if (parsedStock !== undefined && Number.isFinite(parsedStock)) {
          updateData.stock = parsedStock;
        }
        
        if (targetStore === 'shopee1') {
          if (p.shopee_id) updateData.name_shopee = p.shopee_id;
        } else if (targetStore === 'june') {
          updateData.name_shopee = 'SHOPEE';
        } else {
          updateData.mark_shopee2 = true;
        }

        // If we downloaded new images, we can either append or replace. 
        // Replacing is usually safer for Shopee imports if we want Shopee to be the master.
        if (r2Images.length > 0) {
          updateData.images = r2Images;
        }

        if (existing) {
          // Update
          if (Object.keys(updateData).length > 0) {
            const { error: updErr } = await ctx.admin.from(tableName).update(updateData).eq('id', existing.id);
            if (updErr) throw updErr;
          }
        } else {
          // Insert new
          const { error: insErr } = await ctx.admin.from(tableName).insert({
            name: name,
            name_th: name,
            ...updateData,
            images: r2Images.length > 0 ? r2Images : [],
          });
          if (insErr) throw insErr;
        }
        
        success++;
      } catch (err) {
        console.error('Error processing product:', p, err);
        errorCount++;
      }
    }

    return NextResponse.json({ ok: true, results: { success, error: errorCount } });

  } catch (error: any) {
    console.error('Error in shopee batch import:', error);
    return NextResponse.json({ error: error.message || 'Unknown error' }, { status: 500 });
  }
}
