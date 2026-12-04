import { cache } from 'react';
import { createAdminClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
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
  const desc = (post.excerpt?.trim() || post.excerpt_th?.trim() || '').slice(0, 160);
  const canonicalUrl = `${siteUrl}/blog/${params.slug}`;

  return {
    title,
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

export default async function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await getBlogPost(params.slug);
  if (!post) notFound();

  const canonicalUrl = `${siteUrl}/blog/${params.slug}`;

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
      <BlogPostClient post={post} />
    </>
  );
}
