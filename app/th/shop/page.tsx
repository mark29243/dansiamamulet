import { thaiPageMetadata } from '@/lib/locale';
import ShopListing from '../../shop/ShopListing';

export const revalidate = 86400;

export const metadata = thaiPageMetadata(
  '/shop',
  'พระเครื่องทั้งหมด · Dan Siam Amulets',
  'เลือกชมพระเครื่องทั้งหมดของร้าน พระสมเด็จ หลวงพ่อทวด พระปิดตา พระกริ่ง เหรียญ รูปหล่อ และเครื่องราง ทางร้านรับประกันความแท้ทุกองค์ จัดส่งทั่วไทยและต่างประเทศ',
);

export default function ThaiShopPage() {
  return <ShopListing page={1} />;
}
