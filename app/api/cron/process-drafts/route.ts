import { NextResponse } from 'next/server';
import { revalidatePage } from '@/lib/revalidate';
import Anthropic from '@anthropic-ai/sdk';
import { createAdminClient } from '@/lib/supabase/server';
import { fetchAllRows } from '@/lib/supabase/paginate';

export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

async function generateSeo(nameTh: string, descTh: string, category: string) {
  const msg = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 800,
    messages: [{
      role: 'user',
      content: `You are an SEO expert for a Thai Buddhist amulet e-commerce store (dansiamamulets.com).

Product info:
- Thai name: ${nameTh}
- Category: ${category}
- Thai notes: ${descTh || 'none'}

Translate and expand from the Thai notes above. Return ONLY valid JSON with these fields:
{
  "name": "English product name (concise, SEO-friendly, 5-10 words)",
  "slug": "url-slug-lowercase-hyphens-only",
  "short": "One sentence English description for search results (max 160 chars)",
  "description": "2-3 paragraph English description translated from the Thai notes. No Thai characters.",
  "description_zh": "200字左右的中文描述，翻译自泰文说明。"
}`,
    }],
  });

  const raw = (msg.content[0] as { type: string; text: string }).text.trim();
  const stripped = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/g, '').trim();
  const objMatch = stripped.match(/\{[\s\S]*\}/);
  return JSON.parse(objMatch ? objMatch[0] : stripped);
}

export async function GET(req: Request) {
  // Verify Vercel cron secret (timing-safe to prevent timing attacks)
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    console.error('[cron] CRON_SECRET env var is not set — refusing all requests');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const authHeader = req.headers.get('authorization') ?? '';
  const expected = `Bearer ${cronSecret}`;
  const enc = new TextEncoder();
  const a = enc.encode(authHeader.padEnd(expected.length));
  const b = enc.encode(expected.padEnd(authHeader.length));
  let mismatch = a.length !== b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) mismatch = ((a[i] ?? 0) ^ (b[i] ?? 0)) !== 0 || mismatch;
  if (mismatch) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const admin = createAdminClient();

  // Fetch all unpublished draft products (paginated)
  const { data: drafts, error } = await fetchAllRows<{
    id: number;
    name_th: string;
    description_th: string | null;
    category: string | null;
    images: string[] | null;
  }>((from, to) =>
    admin
      .from('products')
      .select('id, name_th, description_th, category, images')
      .eq('published', false)
      .like('slug', 'draft-%')
      .order('id', { ascending: true })
      .range(from, to)
  );

  if (error) {
    console.error('[cron] fetch drafts error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!drafts.length) {
    console.log('[cron] No drafts to process');
    return NextResponse.json({ processed: 0 });
  }

  console.log(`[cron] Processing ${drafts.length} draft(s)...`);

  const results: { id: number; slug: string; status: string }[] = [];

  // Fetch all existing slugs to avoid collisions
  const { data: existingSlugs } = await fetchAllRows<{ id: number; slug: string }>((from, to) =>
    admin.from('products').select('id, slug').order('id', { ascending: true }).range(from, to)
  );
  const usedSlugs = new Set(existingSlugs.map((p) => p.slug));

  for (const draft of drafts) {
    if (!Array.isArray(draft.images) || draft.images.length === 0) {
      results.push({ id: draft.id, slug: '', status: 'skipped: no images' });
      continue;
    }
    try {
      const seo = await generateSeo(draft.name_th, draft.description_th ?? '', draft.category ?? '');

      // Ensure slug is unique
      let slug = toSlug(seo.slug || seo.name);
      let attempt = 0;
      while (usedSlugs.has(slug)) {
        attempt++;
        slug = `${toSlug(seo.slug || seo.name)}-${attempt}`;
      }
      usedSlugs.add(slug);

      const { error: updateErr } = await admin
        .from('products')
        .update({
          name: seo.name,
          slug,
          short: seo.short,
          description: seo.description,
          // description_th kept as-is — seller's original Thai notes
          description_zh: seo.description_zh,
          published: true,
        })
        .eq('id', draft.id);

      if (updateErr) throw updateErr;

      console.log(`[cron] ✓ Draft ${draft.id} → published as "${slug}"`);
      results.push({ id: draft.id, slug, status: 'published' });
    } catch (e: any) {
      console.error(`[cron] ✗ Draft ${draft.id} failed:`, e.message);
      results.push({ id: draft.id, slug: '', status: `error: ${e.message}` });
    }
  }

  if (results.some((r) => r.status === 'published')) {
    try {
      revalidatePage('/');
      revalidatePage('/shop');
    } catch {}
  }

  return NextResponse.json({ processed: results.length, results });
}
