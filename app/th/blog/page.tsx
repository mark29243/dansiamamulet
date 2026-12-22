import { thaiPageMetadata } from '@/lib/locale';
import BlogView from '../../blog/BlogView';

export const revalidate = 86400;

export const metadata = thaiPageMetadata(
  '/blog',
  'บทความความรู้พระเครื่อง · Dan Siam Amulets',
  'บทความความรู้เรื่องพระเครื่องไทย ประวัติวัดและพระเกจิอาจารย์ ที่มาของพระแต่ละชนิด วิธีบูชา และการสะสมพระเครื่อง',
);

export default function ThaiBlogPage() {
  return <BlogView />;
}
