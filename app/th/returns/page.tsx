import { thaiPageMetadata } from '@/lib/locale';
import ReturnsContent from '../../returns/ReturnsContent';

export const metadata = thaiPageMetadata(
  '/returns',
  'คืนสินค้าและรับประกันความแท้ · Dan Siam Amulets',
  'ทางร้านรับประกันความแท้ของพระทุกองค์ และรับคืนสินค้าภายใน 7 วันหลังได้รับ อ่านเงื่อนไขการคืนสินค้าได้ที่นี่',
);

export default function ThaiReturnsContent() {
  return <ReturnsContent />;
}
