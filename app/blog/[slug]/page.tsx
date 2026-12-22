import { cache } from 'react';
import { createAdminClient, createPublicClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import type { Product } from '@/lib/types';
import { BLOG_TITLES } from '@/lib/blog-titles';
import { categoriesForArticle } from '@/lib/blog-links';
import { SLUG_TO_CAT } from '@/lib/category-meta';
import { articleTitle, metaDescription } from '@/lib/page-title';
import { toSlimProduct } from '@/lib/shop-data';
import BlogPostClient from './BlogPostClient';

export const revalidate = 86400; // 24 hours (served from Vercel Edge CDN)

export async function generateStaticParams() {
  const admin = createAdminClient();
  const { data: posts } = await admin.from('blog_posts').select('slug').eq('published', true);
  return (posts || []).map((p) => ({ slug: p.slug }));
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dansiamamulets.com';

const getBlogPost = cache(async (slug: string) => {
  const admin = createAdminClient();
  const { data: post } = await admin
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .single();
  return post;
});

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await getBlogPost(params.slug);
  if (!post) notFound();

  const enTitle = post.title?.trim() || '';
  const thTitle = post.title_th?.trim() || '';
  const title = enTitle && thTitle && enTitle.length + thTitle.length + 3 <= 110
    ? `${enTitle} · ${thTitle}`
    : (enTitle || thTitle);
  const desc = metaDescription(post.excerpt?.trim() || post.excerpt_th?.trim() || '');
  const canonicalUrl = `${siteUrl}/blog/${params.slug}`;

  return {
    title: { absolute: articleTitle(BLOG_TITLES[params.slug] ?? (enTitle || thTitle)) },
    description: desc,
    keywords: [enTitle, thTitle, post.title_zh, post.category, 'Thai amulet', 'พระเครื่อง']
      .filter((v): v is string => Boolean(v && v.trim())),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} · Dan Siam Amulets`,
      description: desc,
      url: canonicalUrl,
      type: 'article',
      images: post.cover_image ? [{ url: post.cover_image, width: 1200, height: 630, alt: title }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} · Dan Siam Amulets`,
      description: desc,
      images: post.cover_image ? [post.cover_image] : [],
    },
  };
}

/** In-stock items from the article's main category, shown under the article. */
async function getRelatedProducts(categorySlug: string | undefined): Promise<Product[]> {
  if (!categorySlug) return [];
  const { data } = await createPublicClient()
    .from('products')
    .select('id, slug, name, name_th, name_zh, category, price, sale_price, stock, images, is_featured, created_at')
    .eq('published', true)
    .gt('stock', 0)
    .ilike('category', `%${SLUG_TO_CAT[categorySlug]}%`)
    .order('id', { ascending: false })
    .limit(4);
  return ((data ?? []) as Partial<Product>[]).map(toSlimProduct);
}

export default async function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await getBlogPost(params.slug);
  if (!post) notFound();

  const canonicalUrl = `${siteUrl}/blog/${params.slug}`;

  const relatedCategories = categoriesForArticle(post);
  const relatedProducts = await getRelatedProducts(relatedCategories[0]);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    alternativeHeadline: post.title_th || undefined,
    description: post.excerpt || '',
    image: post.cover_image ? [post.cover_image] : [],
    datePublished: post.created_at,
    dateModified: post.updated_at,
    url: canonicalUrl,
    author: {
      '@type': 'Organization',
      name: 'Dan Siam Amulets Heritage Research Team',
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Dan Siam Amulets',
      logo: { '@type': 'ImageObject', url: `${siteUrl}/icon.svg` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
    inLanguage: ['en', 'th', 'zh'],
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${siteUrl}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title || post.title_th,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }} />
      <BlogPostClient post={post} relatedCategories={relatedCategories} relatedProducts={relatedProducts} />
    </>
  );
}
