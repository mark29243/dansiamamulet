import { NextRequest, NextResponse } from 'next/server';

const SAFE_SEGMENT = /^[a-zA-Z0-9._-]+$/;
const BLOCKED_EXTENSIONS = ['.html', '.htm', '.svg', '.xml', '.xhtml'];

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  const segments = params.path || [];
  if (
    segments.length === 0 ||
    segments.length > 6 ||
    segments.some((seg) => !seg || seg === '.' || seg === '..' || !SAFE_SEGMENT.test(seg))
  ) {
    return new NextResponse('Invalid path', { status: 400 });
  }

  const last = segments[segments.length - 1].toLowerCase();
  if (BLOCKED_EXTENSIONS.some((ext) => last.endsWith(ext))) {
    return new NextResponse('Disallowed file type', { status: 400 });
  }

  const path = segments.join('/');
  // Match @imgly/background-removal-data 1.7.0 installed in package.json (fallback safe for resources)
  const url = `https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/${path}`;

  try {
    const response = await fetch(url, { redirect: 'error' });
    if (!response.ok) {
      return new NextResponse('Error fetching from CDN', { status: response.status });
    }

    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    const arrayBuffer = await response.arrayBuffer();

    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
