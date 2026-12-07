import { NextResponse } from 'next/server';

function getHostname(urlStr, fallback) {
  try {
    return urlStr ? new URL(urlStr).hostname.toLowerCase() : fallback;
  } catch {
    return fallback;
  }
}

const ALLOWED_EXACT_HOSTS = new Set([
  getHostname(process.env.R2_PUBLIC_URL, 'pub-37c44db5189443e5945025e6f5b8855f.r2.dev'),
  getHostname(process.env.NEXT_PUBLIC_SUPABASE_URL, 'vipqvizivfzkjdqeuyhu.supabase.co'),
  'dansiamamulets.com',
  'www.dansiamamulets.com',
]);

const ALLOWED_HOST_SUFFIXES = [
  '.susercontent.com',
  '.dansiamamulets.com',
];

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB

function isSafeUrl(urlString) {
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== 'https:') return false;
    const hostname = parsed.hostname.toLowerCase();
    if (ALLOWED_EXACT_HOSTS.has(hostname)) return true;
    return ALLOWED_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix));
  } catch {
    return false;
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const imageUrl = searchParams.get('url');

  if (!imageUrl || !isSafeUrl(imageUrl)) {
    return NextResponse.json({ error: 'Invalid or disallowed url parameter' }, { status: 400 });
  }

  try {
    const response = await fetch(imageUrl, { redirect: 'error' });
    if (!response.ok) {
      return NextResponse.json({ error: 'Upstream image fetch failed' }, { status: 502 });
    }

    const contentType = (response.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
    if (!ALLOWED_IMAGE_MIME.has(contentType)) {
      return NextResponse.json({ error: 'Upstream resource is not an allowed raster image' }, { status: 400 });
    }

    const contentLength = Number(response.headers.get('Content-Length') || 0);
    if (contentLength > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: 'Image exceeds maximum size (10MB)' }, { status: 413 });
    }

    const arrayBuffer = await response.arrayBuffer();
    if (arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: 'Image exceeds maximum size (10MB)' }, { status: 413 });
    }

    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Security-Policy': "default-src 'none'; sandbox",
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to proxy image' }, { status: 500 });
  }
}
