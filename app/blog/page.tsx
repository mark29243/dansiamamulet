import type { Metadata } from 'next';
import { pageAlternates } from '@/lib/locale';
import BlogView from './BlogView';

export const revalidate = 86400; // 24 hours (served from Vercel Edge CDN)

export const metadata: Metadata = {
  title: 'Blog · ความรู้พระเครื่อง · 佛牌知识',
  description: 'บทความความรู้เกี่ยวกับพระเครื่องไทย ประวัติวัด หลวงพ่อ วิธีบูชา และการสะสมพระเครื่อง | Thai amulet knowledge, temple history, veneration guides.',
  alternates: pageAlternates('/blog', 'en'),
  openGraph: { title: 'Blog · Dan Siam Amulets', url: '/blog', type: 'website' },
};

export default function BlogPage() {
  return <BlogView />;
}
