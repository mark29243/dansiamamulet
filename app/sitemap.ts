import type { MetadataRoute } from 'next';
import { createPublicClient } from '@/lib/supabase/server';
import { fetchAllRows } from '@/lib/supabase/paginate';

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dansiamamulets.com';

  const categories = [
    'wealth-and-fortune', 'miraculous-protection', 'metta-and-charisma', 'career-and-power',
    'phra-somdej', 'luang-pu-tuad', 'rian', 'rian-phra', 'phra-pidta',
    'rup-lor', 'phra-kring', 'khruang-rang', 'phra-phong',
    'nang-phaya', 'phrakejiaachan', 'naga-prok', 'phra-rod',
    'ganesha', 'somdej-toh', 'luang-pu-khun', 'luang-pu-ngern',
    'phra-sangkachai', 'phra-khun-phaen', 'rian-kejii', 'rian-phra-phut',
    'rup-lor-phra-phut', 'rup-lor-kejii',
  ];

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`,         lastModified: new Date(), changeFrequency: 'daily',   priority: 1.0 },
    { url: `${baseUrl}/shop`,     lastModified: new Date(), changeFrequency: 'daily',   priority: 0.9 },
    { url: `${baseUrl}/blog`,     lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${baseUrl}/reviews`,  lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.7 },
    { url: `${baseUrl}/payment`,  lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/about`,    lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/faq`,      lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/shipping`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/returns`,  lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    ...categories.map((slug) => ({
      url: `${baseUrl}/shop/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: ['wealth-and-fortune', 'miraculous-protection', 'metta-and-charisma', 'career-and-power'].includes(slug) ? 0.9 : 0.8,
    })),
  ];

  try {
    const supabase = createPublicClient();
    const [{ data: products }, { data: blogs }] = await Promise.all([
      fetchAllRows<{ id: number; slug: string; updated_at: string }>((from, to) =>
        supabase.from('products').select('id, slug, updated_at').eq('published', true).order('id', { ascending: true }).range(from, to)
      ),
      fetchAllRows<{ id: number; slug: string; updated_at: string }>((from, to) =>
        supabase.from('blog_posts').select('id, slug, updated_at').eq('published', true).order('id', { ascending: true }).range(from, to)
      ),
    ]);

    const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
      url: `${baseUrl}/product/${p.slug}`,
      lastModified: new Date(p.updated_at),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    const blogRoutes: MetadataRoute.Sitemap = blogs.map((b) => ({
      url: `${baseUrl}/blog/${b.slug}`,
      lastModified: new Date(b.updated_at),
      changeFrequency: 'monthly',
      priority: 0.65,
    }));

    return [...staticRoutes, ...productRoutes, ...blogRoutes];
  } catch {
    return staticRoutes;
  }
}
