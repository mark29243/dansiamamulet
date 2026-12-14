import sharp from 'sharp';
import { SITE_URL } from '@/lib/pinterest-feed';

export const runtime = 'nodejs';
export const maxDuration = 30;

// Only re-encode images we host ourselves, so this route can't be used as an open proxy.
const ALLOWED_HOSTS = new Set(
  [
    'pub-37c44db5189443e5945025e6f5b8855f.r2.dev',
    'img.dansiamamulets.com',
    new URL(SITE_URL).hostname,
    hostOf(process.env.R2_PUBLIC_URL),
  ].filter(Boolean)
);

function hostOf(url?: string): string {
  try {
    return url ? new URL(url).hostname : '';
  } catch {
    return '';
  }
}

const MAX_INPUT_BYTES = 20 * 1024 * 1024;
const MAX_WIDTH = 1600;

/**
 * GET /api/pinterest-image?src=<absolute image url>
 * Returns the image as a JPEG on our own domain, for the Pinterest RSS feeds.
 */
export async function GET(req: Request) {
  const src = new URL(req.url).searchParams.get('src') ?? '';

  let target: URL;
  try {
    target = new URL(src);
  } catch {
    return new Response('Bad src', { status: 400 });
  }
  if (target.protocol !== 'https:' || !ALLOWED_HOSTS.has(target.hostname)) {
    return new Response('Forbidden', { status: 403 });
  }

  const upstream = await fetch(target.toString(), { cache: 'no-store' });
  if (!upstream.ok) {
    return new Response('Image not found', { status: upstream.status === 404 ? 404 : 502 });
  }
  const declared = Number(upstream.headers.get('content-length') || 0);
  if (declared > MAX_INPUT_BYTES) {
    return new Response('Image too large', { status: 413 });
  }

  const input = Buffer.from(await upstream.arrayBuffer());
  if (input.length > MAX_INPUT_BYTES) {
    return new Response('Image too large', { status: 413 });
  }

  try {
    const jpeg = await sharp(input, { failOn: 'none' })
      .rotate()
      .flatten({ background: '#ffffff' })
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();

    return new Response(new Uint8Array(jpeg), {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(jpeg.length),
        // Source files are immutable (timestamped names), so cache hard on the CDN.
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    });
  } catch (err) {
    console.error('[pinterest-image] conversion failed:', err);
    // Fall back to the original file rather than a broken image.
    return Response.redirect(target.toString(), 302);
  }
}
