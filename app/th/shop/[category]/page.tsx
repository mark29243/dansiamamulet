import type { Metadata } from 'next';
import CategoryListing, { categoryMetadata } from '../../../shop/[category]/CategoryListing';

export const revalidate = 86400;

// Built on first visit, then cached. Unknown categories return 404.
export function generateStaticParams() {
  return [];
}

export function generateMetadata({ params }: { params: { category: string } }): Metadata {
  return categoryMetadata(params.category, 1, 'th');
}

export default function ThaiCategoryPage({ params }: { params: { category: string } }) {
  return <CategoryListing slug={params.category} page={1} lang="th" />;
}
