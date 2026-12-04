import { createPublicClient } from '@/lib/supabase/server';
import type { Metadata } from 'next';
import type { Product } from '@/lib/types';
import { INITIAL_PAGE_SIZE, computeCategoryCounts, computeMaxPriceBaht, toSlimProduct } from '@/lib/shop-data';
import HomeShop from '../HomeShop';

// ISR: Cache shop page on Edge CDN for 24 hours to maximize performance & save Vercel CPU quota
export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Shop Thai Amulets · พระเครื่องทุกประเภท · 所有佛牌',
  description: 'Browse our full collection of authentic Thai Buddhist amulets — Somdej, Luang Pho, Takrut, Coin amulets and more. Filter by category, price, and availability. Worldwide shipping.',
  keywords: ['shop Thai amulets', 'buy Buddhist amulet', 'Somdej amulet', 'Luang Pho', 'Takrut', 'พระเครื่องทุกชนิด', '泰国佛牌购买'],
  alternates: { canonical: '/shop' },
  openGraph: {
    title: 'Shop Authentic Thai Amulets · Dan Siam',
    description: 'Browse our full collection of authentic Thai Buddhist amulets. Somdej, Luang Pho, Takrut, Coin amulets and more.',
    url: '/shop',
    type: 'website',
  },
};

async function getProducts(): Promise<Product[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('products')
    .select('id, slug, name, name_th, category, price, sale_price, stock, images, is_featured, created_at')
    .eq('published', true)
    .order('stock', { ascending: false })
    .order('id', { ascending: true });
  return (data ?? []) as unknown as Product[];
}

export default async function ShopPage() {
  const products = await getProducts();
  const categoryCounts = computeCategoryCounts(products);
  const maxPrice = computeMaxPriceBaht(products);
  const initialProducts = products.slice(0, INITIAL_PAGE_SIZE).map(toSlimProduct);
  return (
    <HomeShop
      products={initialProducts}
      initialTotalCount={products.length}
      initialCategoryCounts={categoryCounts}
      initialMaxPrice={maxPrice}
    />
  );
}
