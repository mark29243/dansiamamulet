import { createPublicClient } from '@/lib/supabase/server';
import type { Product } from '@/lib/types';
import { INITIAL_PAGE_SIZE, computeCategoryCounts, computeMaxPriceBaht, toSlimProduct } from '@/lib/shop-data';
import HomeHero from './HomeHero';
import HomeShop from './HomeShop';
import ReviewsSection from '@/components/ReviewsSection';

// ISR: Cache homepage on Edge CDN for 24 hours to maximize performance & save Vercel CPU quota
export const revalidate = 86400;

async function getProducts(): Promise<Product[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from('products')
    .select('id, slug, name, name_th, category, price, sale_price, stock, images, is_featured, created_at')
    .eq('published', true)
    .order('stock', { ascending: false })
    .order('id', { ascending: true });
  if (error) {
    console.error('Failed to load products:', error);
    return [];
  }
  return (data ?? []) as unknown as Product[];
}

async function getHomepageSettings(): Promise<Record<string, string>> {
  try {
    const res = await fetch('https://pub-37c44db5189443e5945025e6f5b8855f.r2.dev/homepage-settings.json', { next: { revalidate: 86400 } });
    if (!res.ok) return {};
    return await res.json();
  } catch (e) {
    return {};
  }
}

export default async function HomePage() {
  const [products, customImages] = await Promise.all([
    getProducts(),
    getHomepageSettings()
  ]);

  const newestProducts = products
    .filter((p) => (p.stock ?? 1) > 0 && p.images && p.images.length > 0)
    .sort((a, b) => b.id - a.id)
    .slice(0, 4)
    .map(toSlimProduct);

  const categoryCounts = computeCategoryCounts(products);
  const maxPrice = computeMaxPriceBaht(products);
  const initialProducts = products.slice(0, INITIAL_PAGE_SIZE).map(toSlimProduct);

  return (
    <>
      <HomeHero productCount={products.length} products={newestProducts} customImages={customImages} />
      <ReviewsSection />
      <HomeShop
        products={initialProducts}
        initialTotalCount={products.length}
        initialCategoryCounts={categoryCounts}
        initialMaxPrice={maxPrice}
      />
    </>
  );
}
