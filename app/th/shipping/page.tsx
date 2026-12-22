import { thaiPageMetadata } from '@/lib/locale';
import ShippingContent from '../../shipping/ShippingContent';

export const metadata = thaiPageMetadata(
  '/shipping',
  'การจัดส่งพระเครื่อง · Dan Siam Amulets',
  'ข้อมูลการจัดส่งของ Dan Siam Amulets ในประเทศไทย 2-3 วัน เอเชีย 5-7 วัน ทั่วโลก 7-14 วัน มีเลขติดตามพัสดุและประกันการจัดส่ง',
);

export default function ThaiShippingContent() {
  return <ShippingContent />;
}
