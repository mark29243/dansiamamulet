import { createPublicClient } from '@/lib/supabase/server';
import ProductView, { productMetadata } from './ProductView';

export const revalidate = 86400; // 24 hours (served from Vercel Edge CDN)

export async function generateStaticParams() {
  const supabase = createPublicClient();
  const { data: products } = await supabase.from('products').select('slug').eq('published', true);
  return (products || []).filter((p) => p && p.slug && p.slug.trim().length > 0).map((p) => ({ slug: p.slug.trim() }));
}

type Props = { params: { slug: string } };

export function generateMetadata({ params }: Props) {
  return productMetadata(params.slug, 'en');
}

export default function ProductPage({ params }: Props) {
  return <ProductView slug={params.slug} lang="en" />;
}
