import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { thaiPageMetadata } from '@/lib/locale';
import { parsePageParam } from '@/lib/shop-data';
import ShopListing from '../../../../shop/ShopListing';

export const revalidate = 86400;

export function generateStaticParams() {
  return [];
}

export function generateMetadata({ params }: { params: { n: string } }): Metadata {
  const page = parsePageParam(params.n);
  if (!page) notFound();
  return thaiPageMetadata(
    `/shop/page/${page}`,
    `พระเครื่องทั้งหมด หน้า ${page} · Dan Siam Amulets`,
    `หน้า ${page} ของพระเครื่องทั้งหมดในร้าน พระสมเด็จ หลวงพ่อทวด พระปิดตา พระกริ่ง เหรียญ รูปหล่อ และเครื่องราง ทางร้านรับประกันความแท้ทุกองค์`,
  );
}

export default function ThaiShopPageN({ params }: { params: { n: string } }) {
  const page = parsePageParam(params.n);
  if (!page) notFound();
  if (page === 1) permanentRedirect('/th/shop');
  return <ShopListing page={page} />;
}
