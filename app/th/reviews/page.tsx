import { thaiPageMetadata } from '@/lib/locale';
import ReviewsContent from '../../reviews/ReviewsContent';

export const metadata = thaiPageMetadata(
  '/reviews',
  'รีวิวจากลูกค้า · Dan Siam Amulets',
  'รีวิวจากลูกค้าที่บูชาพระเครื่องจาก Dan Siam Amulets หลังได้รับสินค้า',
);

export default function ThaiReviewsContent() {
  return <ReviewsContent />;
}
