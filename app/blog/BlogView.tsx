import { createAdminClient } from '@/lib/supabase/server';
import './blog.css';
import BlogGrid from './BlogGrid';
import BlogHeader from './BlogHeader';

export default async function BlogView() {
  const admin = createAdminClient();
  const { data: posts } = await admin
    .from('blog_posts')
    .select('id, slug, title, title_th, title_zh, excerpt, excerpt_th, excerpt_zh, cover_image, category, created_at')
    .eq('published', true)
    .order('created_at', { ascending: false });

  return (
    <div className="container" style={{ padding: '40px 24px 80px', maxWidth: 1000 }}>
      <BlogHeader />
      <BlogGrid posts={posts ?? []} />
    </div>
  );
}
