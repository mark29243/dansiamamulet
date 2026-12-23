import { cache } from 'react';
import { createAdminClient, createPublicClient } from '@/lib/supabase/server';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import type { Product } from '@/lib/types';
import { BLOG_TITLES, BLOG_TITLES_TH } from '@/lib/blog-titles';
import { categoriesForArticle } from '@/lib/blog-links';
import { SLUG_TO_CAT } from '@/lib/category-meta';
import { articleTitle, metaDescription, thaiMetaDescription, thaiTitle } from '@/lib/page-title';
import { hasThaiText, pageAlternates, pageUrl, type PageLang } from '@/lib/locale';
import { toSlimProduct } from '@/lib/shop-data';
import BlogPostClient from './BlogPostClient';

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

/** An article gets a Thai page only when both its title and its text are in Thai. */
function hasThaiPage(post: { title_th?: string | null; content_th?: string | null }): boolean {
  return hasThaiText(post.title_th) && hasThaiText(post.content_th);
}

export async function blogPostMetadata(slug: string, lang: PageLang): Promise<Metadata> {
  const post = await getBlogPost(slug);
  if (!post) notFound();
  const th = lang === 'th';

  const enTitle = post.title?.trim() || '';
  const thTitle = post.title_th?.trim() || '';
  const title = th ? thTitle || enTitle : enTitle && thTitle && enTitle.length + thTitle.length + 3 <= 110
    ? `${enTitle} · ${thTitle}`
    : (enTitle || thTitle);
  const desc = th
    ? thaiMetaDescription(post.excerpt_th?.trim() || title)
    : metaDescription(post.excerpt?.trim() || post.excerpt_th?.trim() || '');
  const path = `/blog/${slug}`;
  const canonicalUrl = pageUrl(path, lang);

  return {
    title: { absolute: th ? thaiTitle(BLOG_TITLES_TH[slug] ?? title) : articleTitle(BLOG_TITLES[slug] ?? (enTitle || thTitle)) },
    description: desc,
    keywords: [enTitle, thTitle, th ? null : post.title_zh, post.category, 'Thai amulet', 'พระเครื่อง']
      .filter((v): v is string => Boolean(v && v.trim())),
    alternates: pageAlternates(path, lang, hasThaiPage(post)),
    openGraph: {
      title: `${title} · Dan Siam Amulets`,
      description: desc,
      url: canonicalUrl,
      type: 'article',
      locale: th ? 'th_TH' : 'en_US',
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

export default async function BlogPostView({ slug, lang }: { slug: string; lang: PageLang }) {
  const post = await getBlogPost(slug);
  if (!post) notFound();
  const th = lang === 'th';
  if (th && !hasThaiPage(post)) redirect(`/blog/${slug}`);

  const canonicalUrl = pageUrl(`/blog/${slug}`, lang);

  const relatedCategories = categoriesForArticle(post);
  const relatedProducts = await getRelatedProducts(relatedCategories[0]);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: th ? post.title_th : post.title,
    alternativeHeadline: (th ? post.title : post.title_th) || undefined,
    description: (th && post.excerpt_th) || post.excerpt || '',
    image: post.cover_image ? [post.cover_image] : [],
    datePublished: post.created_at,
    dateModified: post.updated_at,
    url: canonicalUrl,
    author: {
      '@type': 'Organization',
      name: 'Dan Siam Amulets Heritage Research Team',
      url: pageUrl('/', 'en'),
    },
    publisher: {
      '@type': 'Organization',
      name: 'Dan Siam Amulets',
      logo: { '@type': 'ImageObject', url: `${pageUrl('/', 'en')}/icon.svg` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
    inLanguage: th ? 'th' : ['en', 'th', 'zh'],
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: th ? 'หน้าแรก' : 'Home',
        item: pageUrl('/', lang),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: th ? 'บทความ' : 'Blog',
        item: pageUrl('/blog', lang),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: th ? post.title_th : post.title || post.title_th,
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
