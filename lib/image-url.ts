/**
 * Smaller images from our own domain.
 *
 * Product photos live on R2's public r2.dev address, which is rate-limited, uncached and
 * always full size. Once a Cloudflare domain is connected to the bucket with Image
 * Transformations on, set NEXT_PUBLIC_IMAGE_BASE (e.g. https://img.example.com) and
 * redeploy. Until then every URL is returned unchanged.
 */
const R2_PUBLIC = 'https://pub-37c44db5189443e5945025e6f5b8855f.r2.dev/';
const IMAGE_BASE = (process.env.NEXT_PUBLIC_IMAGE_BASE || '').replace(/\/+$/, '');

export function sizedImage(src: string, width: number): string {
  if (!IMAGE_BASE || !src.startsWith(R2_PUBLIC)) return src;
  return `${IMAGE_BASE}/cdn-cgi/image/width=${width},quality=80,format=auto/${src.slice(R2_PUBLIC.length)}`;
}
