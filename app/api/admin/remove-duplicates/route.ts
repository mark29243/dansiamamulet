import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/supabase/server';
import { fetchAllRows } from '@/lib/supabase/paginate';
import { checkOrigin } from '@/lib/csrf';

export const runtime = 'nodejs';
export const maxDuration = 300;
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!checkOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const ctx = await requireAdmin();
  if (!ctx) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const admin = ctx.admin;

    const { data: products, error } = await fetchAllRows((from, to) =>
      admin.from('products').select('id, name, images').order('id', { ascending: true }).range(from, to)
    );
    if (error) return NextResponse.json({ error: error.message });

    let totalRemoved = 0;
    const results = [];

    for (const p of products) {
      if (!p.images || p.images.length <= 1) continue;

      const uniqueImages = [];
      const seenSizes = new Set<string>();
      let removed = 0;

      for (const url of p.images) {
        try {
          // If it's not a full URL or not R2, just keep it
          if (!url.startsWith('http')) {
            uniqueImages.push(url);
            continue;
          }

          const res = await fetch(url, { method: 'HEAD' });
          if (!res.ok) {
            uniqueImages.push(url); // keep broken ones just in case
            continue;
          }

          const contentLength = res.headers.get('content-length');
          if (contentLength && seenSizes.has(contentLength)) {
            // Duplicate found!
            removed++;
          } else {
            if (contentLength) seenSizes.add(contentLength);
            uniqueImages.push(url);
          }
        } catch (e) {
          uniqueImages.push(url); // keep on error
        }
      }

      if (removed > 0) {
        await admin.from('products').update({ images: uniqueImages }).eq('id', p.id);
        totalRemoved += removed;
        results.push({ id: p.id, name: p.name, removed });
      }
    }

    return NextResponse.json({ 
      message: "Deduplication complete!",
      total_removed: totalRemoved,
      products_affected: results.length,
      details: results 
    });

  } catch (e: any) {
    return NextResponse.json({ error: e.message });
  }
}
