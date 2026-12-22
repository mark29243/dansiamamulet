import { thaiPageMetadata } from '@/lib/locale';
import AboutContent from '../../about/AboutContent';

export const metadata = thaiPageMetadata(
  '/about',
  'เกี่ยวกับเรา · Dan Siam Amulets',
  'รู้จัก Dan Siam Amulets ร้านพระเครื่องที่คัดพระทีละองค์ ประสบการณ์กว่า 20 ปี และทางร้านรับประกันความแท้ด้วยตัวเอง',
);

export default function ThaiAboutContent() {
  return <AboutContent />;
}
