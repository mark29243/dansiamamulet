import type { Metadata } from 'next';
import { pageAlternates } from '@/lib/locale';
import ShopListing from '../ShopListing';

// ISR: Cache shop page on Edge CDN for 24 hours to maximize performance & save Vercel CPU quota
export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Shop Thai Amulets · พระเครื่องทุกประเภท',
  description: 'Browse our full collection of authentic Thai Buddhist amulets: Somdej, Luang Pho, Takrut, coin amulets and more. Shipping to 150+ countries.',
  keywords: ['shop Thai amulets', 'buy Buddhist amulet', 'Somdej amulet', 'Luang Pho', 'Takrut', 'พระเครื่องทุกชนิด', '泰国佛牌购买'],
  alternates: pageAlternates('/shop', 'en'),
  openGraph: {
    title: 'Shop Authentic Thai Amulets · Dan Siam',
    description: 'Browse our full collection of authentic Thai Buddhist amulets. Somdej, Luang Pho, Takrut, Coin amulets and more.',
    url: '/shop',
    type: 'website',
  },
};

export default function ShopPage() {
  return <ShopListing page={1} />;
}
