import { NextResponse } from 'next/server';
import { revalidatePage } from '@/lib/revalidate';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { fetchAllRows } from '@/lib/supabase/paginate';
import { processDraft } from '@/lib/seo';

export const runtime = 'nodejs';
export const maxDuration = 60;

async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const admin = createAdminClient();
  const { data } = await admin.from('admins').select('role').eq('user_id', user.id).single();
  if (!data) return null;
  return admin;
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id, preserveSlug, publish } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const { data: draft, error } = await admin
    .from('products')
    .select('id, slug, name_th, description_th, category, images')
    .eq('id', id)
    .single();

  if (error || !draft) {
    return NextResponse.json({ error: 'Draft not found' }, { status: 404 });
  }

  const { data: existingSlugs } = await fetchAllRows<{ id: number; slug: string }>((from, to) =>
    admin.from('products').select('id, slug').neq('id', id).order('id', { ascending: true }).range(from, to)
  );
  const usedSlugs = new Set(existingSlugs.map((p) => p.slug));

  const slugToKeep =
    preserveSlug && typeof draft.slug === 'string' && !draft.slug.startsWith('draft-')
      ? draft.slug
      : undefined;

  const hasImages = Array.isArray(draft.images) && draft.images.length > 0;
  const shouldPublish = publish !== false && hasImages;

  try {
    const result = await processDraft(admin, draft, usedSlugs, { preserveSlug: slugToKeep });
    await admin.from('products').update({ published: shouldPublish }).eq('id', result.id);
    try {
      revalidatePage('/');
      revalidatePage('/shop');
      if (result.slug) revalidatePage(`/product/${result.slug}`);
    } catch {}
    return NextResponse.json({
      id: result.id,
      slug: result.slug,
      name: result.name,
      short: result.short,
      published: shouldPublish,
    });
  } catch (e: any) {
    console.error('[process-draft] failed', { id, error: e.message, stack: e.stack });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
