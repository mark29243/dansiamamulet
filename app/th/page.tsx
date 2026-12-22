import { thaiPageMetadata } from '@/lib/locale';
import HomeView from '../HomeView';

export const revalidate = 86400;

export const metadata = thaiPageMetadata(
  '/',
  'Dan Siam Amulets · พระเครื่องแท้ ร้านรับประกันทุกองค์',
  'ร้านพระเครื่อง Dan Siam Amulets พระสมเด็จ หลวงพ่อทวด พระปิดตา พระกริ่ง เหรียญ และเครื่องราง ประสบการณ์กว่า 20 ปี ทางร้านรับประกันความแท้ทุกองค์ จัดส่งทั่วไทยและต่างประเทศ',
);

export default function ThaiHomePage() {
  return <HomeView />;
}
