import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { R2_IMAGE_ORIGIN } from '@/lib/shopee-export';

export const runtime = 'nodejs';

const MAX_BYTES = 2_000_000; // Shopee's limit per image

/** /shopee-img/<name>.jpg serves the stored <name>.webp as JPG. It only reads; nothing is saved. */
export async function GET(_req: Request, { params }: { params: { file: string } }) {
  const match = params.file.match(/^([A-Za-z0-9_-]+)\.jpg$/);
  if (!match) return new NextResponse('Not found', { status: 404 });

  try {
    const source = await fetch(`${R2_IMAGE_ORIGIN}/${match[1]}.webp`, { cache: 'no-store' });
    if (source.status === 404) return new NextResponse('Not found', { status: 404 });
    if (!source.ok) throw new Error(`R2 answered ${source.status}`);

    const image = sharp(Buffer.from(await source.arrayBuffer()))
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' });

    let jpg = await image.clone().jpeg({ quality: 88 }).toBuffer();
    if (jpg.length > MAX_BYTES) jpg = await image.clone().jpeg({ quality: 70 }).toBuffer();

    return new NextResponse(new Uint8Array(jpg), {
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=86400, s-maxage=31536000',
        'X-Robots-Tag': 'noindex',
      },
    });
  } catch (error) {
    console.error('shopee-img failed', params.file, error);
    return new NextResponse('Image unavailable', { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
