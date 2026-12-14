import {
  SITE_URL,
  buildBilingualTitle,
  escapeXml,
  fetchAllPublishedBlogs,
  fetchAllPublishedInStockProducts,
  hasThai,
  sanitizeXmlText,
  toPinterestJpegUrl,
} from '@/lib/pinterest-feed';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

function buildRssSummary(parts: Array<string | null | undefined>, maxLen = 480): string {
  const clean = parts
    .map((p) => sanitizeXmlText(p).replace(/\s+/g, ' '))
    .filter(Boolean);
  return clean.join(' — ').slice(0, maxLen).trim();
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') === 'blogs' ? 'blogs' : 'products';

    let channelTitle = 'Dan Siam Amulets · New Arrivals';
    let channelLink = `${SITE_URL}/shop`;
    let channelDesc = 'Latest authentic Thai Buddhist amulets from Dan Siam Amulets.';
    let selfUrl = `${SITE_URL}/api/pinterest-rss.xml`;
    let itemsXml: string[] = [];

    if (type === 'blogs') {
      channelTitle = 'Dan Siam Amulets · Heritage & Amulet Knowledge';
      channelLink = `${SITE_URL}/blog`;
      channelDesc =
        'Research articles on Thai Buddhist amulets, master monks, consecration histories, and collector guides.';
      selfUrl = `${SITE_URL}/api/pinterest-rss.xml?type=blogs`;

      const blogs = await fetchAllPublishedBlogs();
      itemsXml = blogs.map((b) => {
        const title = buildBilingualTitle(b.title, b.title_th, 100);
        const link = `${SITE_URL}/blog/${encodeURIComponent(b.slug)}`;
        const pubDate = new Date(b.created_at || b.updated_at || Date.now()).toUTCString();
        const desc = buildRssSummary(
          [
            !hasThai(b.excerpt) ? b.excerpt : '',
            b.excerpt_th,
            'Read full heritage article on Dan Siam Amulets.',
          ],
          480
        );
        const imageUrl = toPinterestJpegUrl(b.cover_image);

        return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(desc || title)}</description>
      <enclosure url="${escapeXml(imageUrl)}" type="image/jpeg" length="0" />
      <media:content url="${escapeXml(imageUrl)}" medium="image" type="image/jpeg" />
    </item>`;
      });
    } else {
      const products = (await fetchAllPublishedInStockProducts()).slice(0, 50);
      itemsXml = products.map((p) => {
        const title = buildBilingualTitle(p.name, p.name_th, 100);
        const link = `${SITE_URL}/product/${encodeURIComponent(p.slug)}`;
        const pubDate = new Date(p.created_at || p.updated_at || Date.now()).toUTCString();
        const effectivePrice =
          p.sale_price !== null && p.sale_price > 0 && p.sale_price < p.price
            ? p.sale_price
            : p.price;
        const priceLabel = `${(effectivePrice / 100).toLocaleString('en-US')} THB`;
        const enNote = !hasThai(p.short)
          ? p.short
          : !hasThai(p.description)
            ? sanitizeXmlText(p.description).slice(0, 220)
            : '';
        const desc = buildRssSummary(
          [
            enNote,
            `Price: ${priceLabel}`,
            'Authentic Thai Amulet with worldwide shipping from Dan Siam Amulets.',
          ],
          480
        );
        const imageUrl = toPinterestJpegUrl(p.images[0]);

        return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(desc)}</description>
      <enclosure url="${escapeXml(imageUrl)}" type="image/jpeg" length="0" />
      <media:content url="${escapeXml(imageUrl)}" medium="image" type="image/jpeg" />
    </item>`;
      });
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(channelTitle)}</title>
    <link>${escapeXml(channelLink)}</link>
    <description>${escapeXml(channelDesc)}</description>
    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />
${itemsXml.join('\n')}
  </channel>
</rss>`;

    return new Response(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/rss+xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=21600, stale-while-revalidate=3600',
      },
    });
  } catch (err) {
    console.error('[pinterest-rss.xml] Error generating RSS feed:', err);
    return new Response('Failed to generate Pinterest RSS feed', { status: 500 });
  }
}
