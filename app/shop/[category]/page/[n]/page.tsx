import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { parsePageParam } from '@/lib/shop-data';
import CategoryListing, { categoryMetadata } from '../../CategoryListing';

export const revalidate = 86400;

// Built on first visit, then cached like the other shop pages.
export function generateStaticParams() {
  return [];
}

export function generateMetadata({ params }: { params: { category: string; n: string } }): Metadata {
  const page = parsePageParam(params.n);
  if (!page) notFound();
  return categoryMetadata(params.category, page);
}

export default function CategoryPageN({ params }: { params: { category: string; n: string } }) {
  const page = parsePageParam(params.n);
  if (!page) notFound();
  if (page === 1) permanentRedirect(`/shop/${params.category}`);
  return <CategoryListing slug={params.category} page={page} />;
}
