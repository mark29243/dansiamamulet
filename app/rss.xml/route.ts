import { createPublicClient } from '@/lib/supabase/server';
import {
  SITE_URL,
  escapeXml,
  getImageMimeType,
  resolveAbsoluteImageUrl,
  sanitizeXmlText,
} from '@/lib/pinterest-feed';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET() {
  try {
    const supabase = createPublicClient();
    const { data: posts, error } = await supabase
      .from('blog_posts')
      .select(
        'id, slug, title, title_th, excerpt, excerpt_th, content, cover_image, category, created_at, updated_at'
      )
      .eq('published', true)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch blog posts for RSS: ${error.message}`);
    }

    const validPosts = (posts ?? []).flatMap((post) => {
      const slug = sanitizeXmlText(post.slug);
      const coverImage = resolveAbsoluteImageUrl(post.cover_image);
      if (!slug || !coverImage) return [];
      return [{ ...post, slug, coverImage }];
    });

    const lastBuildDate =
      validPosts.length > 0
        ? new Date(validPosts[0].updated_at || validPosts[0].created_at).toUTCString()
        : new Date().toUTCString();

    const items = validPosts.map((post) => {
      const title = sanitizeXmlText(post.title || post.title_th || post.slug);
      const link = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`;
      const pubDate = new Date(post.created_at).toUTCString();
      const excerpt = sanitizeXmlText(post.excerpt || post.excerpt_th || title);
      const category = sanitizeXmlText(post.category) || 'Sacred Heritage';
      const mimeType = getImageMimeType(post.coverImage);
      const bodyHtml = sanitizeXmlText(post.content || '');
      const safeHtml = `<p><img src="${escapeXml(post.coverImage)}" alt="${escapeXml(title)}" /></p>${bodyHtml}<p><a href="${escapeXml(link)}">Read the full bilingual archive at Dan Siam Amulets</a></p>`.replace(
        /\]\]>/g,
        ']]]]><![CDATA[>'
      );

      return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <dc:creator>Dan Siam Amulets Heritage Research Team</dc:creator>
      <category>${escapeXml(category)}</category>
      <description>${escapeXml(excerpt)}</description>
      <content:encoded><![CDATA[${safeHtml}]]></content:encoded>
      <media:content url="${escapeXml(post.coverImage)}" medium="image" type="${mimeType}" />
      <enclosure url="${escapeXml(post.coverImage)}" length="0" type="${mimeType}" />
    </item>`;
    });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Dan Siam Amulets · Heritage Research</title>
    <link>${escapeXml(`${SITE_URL}/blog`)}</link>
    <atom:link href="${escapeXml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />
    <description>Museum-grade research articles, monastic chronicles, and authentication guides on Thai Buddhist amulets by Dan Siam Amulets.</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
${items.join('\n')}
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
    console.error('[rss.xml] Error generating RSS feed:', err);
    return new Response('Failed to generate blog RSS feed', { status: 500 });
  }
}
