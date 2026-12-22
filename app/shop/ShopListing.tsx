import { createPublicClient } from '@/lib/supabase/server';
import { fetchAllRows } from '@/lib/supabase/paginate';
import { notFound } from 'next/navigation';
import type { Product } from '@/lib/types';
import { INITIAL_PAGE_SIZE, computeCategoryCounts, computeMaxPriceBaht, pageSlice } from '@/lib/shop-data';
import HomeShop from '../HomeShop';

async function getProducts(): Promise<Product[]> {
  const supabase = createPublicClient();
  const { data } = await fetchAllRows((from, to) =>
    supabase
      .from('products')
      .select('id, slug, name, name_th, name_zh, category, price, sale_price, stock, images, is_featured, created_at')
      .eq('published', true)
      .order('stock', { ascending: false })
      .order('id', { ascending: true })
      .range(from, to)
  );
  return (data ?? []) as unknown as Product[];
}

/** The full catalogue: /shop (page 1) and /shop/page/<n>. */
export default async function ShopListing({ page }: { page: number }) {
  const products = await getProducts();
  if (page > 1 && page > Math.ceil(products.length / INITIAL_PAGE_SIZE)) notFound();
  return (
    <HomeShop
      key={page}
      products={pageSlice(products, page)}
      initialPage={page}
      isMainHeading
      initialTotalCount={products.length}
      initialCategoryCounts={computeCategoryCounts(products)}
      initialMaxPrice={computeMaxPriceBaht(products)}
    />
  );
}
