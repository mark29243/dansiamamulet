import type { Metadata } from 'next';
import { SLUG_TO_CAT } from '@/lib/category-meta';
import { VIRTUES } from '@/lib/virtues';
import CategoryListing, { categoryMetadata } from './CategoryListing';

export const revalidate = 86400; // 24 hours (served from Vercel Edge CDN)
export const dynamicParams = false;

export async function generateStaticParams() {
  return [...Object.keys(SLUG_TO_CAT), ...Object.keys(VIRTUES)].map((category) => ({ category }));
}

export function generateMetadata({ params }: { params: { category: string } }): Metadata {
  return categoryMetadata(params.category, 1);
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  return <CategoryListing slug={params.category} page={1} />;
}
