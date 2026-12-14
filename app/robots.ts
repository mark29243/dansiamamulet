import { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dansiamamulets.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/api/pinterest-feed.xml', '/api/pinterest-rss.xml', '/api/pinterest-image', '/api/facebook-feed.csv'],
        disallow: ['/admin/', '/api/', '/cart', '/checkout', '/orders', '/search', '/staff/'],
      },
      {
        userAgent: [
          'OAI-SearchBot',
          'ChatGPT-User',
          'PerplexityBot',
          'Perplexity-User',
          'meta-webindexer',
          'facebookexternalhit',
        ],
        allow: ['/', '/api/pinterest-feed.xml', '/api/pinterest-rss.xml', '/api/pinterest-image', '/api/facebook-feed.csv'],
        disallow: ['/admin/', '/api/', '/cart', '/checkout', '/orders', '/search', '/staff/'],
      },
      {
        userAgent: [
          'GPTBot',
          'CCBot',
          'ClaudeBot',
          'anthropic-ai',
          'Bytespider',
          'PetalBot',
          'AhrefsBot',
          'SemrushBot',
          'MJ12bot',
          'DotBot',
          'BLEXBot',
          'DataForSeoBot',
          'Amazonbot',
          'meta-externalagent',
        ],
        disallow: '/',
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
