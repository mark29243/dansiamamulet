import { createAdminClient } from '@/lib/supabase/server';
import BlogPostView, { blogPostMetadata } from './BlogPostView';

export const revalidate = 86400; // 24 hours (served from Vercel Edge CDN)

export async function generateStaticParams() {
  const admin = createAdminClient();
  const { data: posts } = await admin.from('blog_posts').select('slug').eq('published', true);
  return (posts || []).map((p) => ({ slug: p.slug }));
}

type Props = { params: { slug: string } };

export function generateMetadata({ params }: Props) {
  return blogPostMetadata(params.slug, 'en');
}

export default function BlogPostPage({ params }: Props) {
  return <BlogPostView slug={params.slug} lang="en" />;
}
