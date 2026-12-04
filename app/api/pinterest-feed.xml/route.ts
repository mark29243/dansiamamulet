import {
  SITE_URL,
  buildBilingualTitle,
  buildProductDescription,
  escapeXml,
  fetchAllPublishedInStockProducts,
  mapCategoryToProductType,
} from '@/lib/pinterest-feed';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET() {
  try {
    const products = await fetchAllPublishedInStockProducts();

    const items = products.map((p) => {
      const title = buildBilingualTitle(p.name, p.name_th, 150);
      const description = buildProductDescription(p, 600);
      const link = `${SITE_URL}/product/${encodeURIComponent(p.slug)}`;
      const primaryImage = p.images[0];
      const additionalImages = p.images
        .slice(1, 10)
        .map((img) => `      <g:additional_image_link>${escapeXml(img)}</g:additional_image_link>`)
        .join('\n');

      const priceStr = `${(p.price / 100).toFixed(2)} THB`;
      const hasSale =
        p.sale_price !== null && p.sale_price > 0 && p.sale_price < p.price;
      const salePriceTag = hasSale
        ? `\n      <g:sale_price>${(p.sale_price! / 100).toFixed(2)} THB</g:sale_price>`
        : '';

      return `    <item>
      <g:id>${p.id}</g:id>
      <g:title>${escapeXml(title)}</g:title>
      <g:description>${escapeXml(description)}</g:description>
      <g:link>${escapeXml(link)}</g:link>
      <g:image_link>${escapeXml(primaryImage)}</g:image_link>${additionalImages ? `\n${additionalImages}` : ''}
      <g:availability>in stock</g:availability>
      <g:condition>used</g:condition>
      <g:price>${priceStr}</g:price>${salePriceTag}
      <g:brand>Dan Siam Amulets</g:brand>
      <g:google_product_category>Arts &amp; Entertainment &gt; Hobbies &amp; Creative Arts &gt; Collectibles</g:google_product_category>
      <g:product_type>${escapeXml(mapCategoryToProductType(p.category))}</g:product_type>
      <g:identifier_exists>no</g:identifier_exists>
    </item>`;
    });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Dan Siam Amulets · Pinterest Catalog</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>Authentic Thai Buddhist Amulets — Phra Somdej, Luang Pu Tuad, Phra Pidta, and sacred talismans shipped worldwide.</description>
${items.join('\n')}
  </channel>
</rss>`;

    return new Response(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=43200, stale-while-revalidate=3600',
      },
    });
  } catch (err) {
    console.error('[pinterest-feed.xml] Error generating feed:', err);
    return new Response('Failed to generate Pinterest catalog feed', { status: 500 });
  }
}
