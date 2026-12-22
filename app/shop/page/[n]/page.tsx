import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { parsePageParam } from '@/lib/shop-data';
import ShopListing from '../../ShopListing';

export const revalidate = 86400;

// Built on first visit, then cached like the other shop pages.
export function generateStaticParams() {
  return [];
}

export function generateMetadata({ params }: { params: { n: string } }): Metadata {
  const page = parsePageParam(params.n);
  if (!page) notFound();
  return {
    title: `Shop Thai Amulets, Page ${page}`,
    description: `Page ${page} of our full collection of Thai Buddhist amulets: Somdej, Luang Pho, Takrut, coin amulets and more. Worldwide shipping.`,
    alternates: { canonical: `/shop/page/${page}` },
    openGraph: { title: `Shop Thai Amulets, Page ${page} · Dan Siam Amulets`, url: `/shop/page/${page}`, type: 'website' },
  };
}

export default function ShopPageN({ params }: { params: { n: string } }) {
  const page = parsePageParam(params.n);
  if (!page) notFound();
  if (page === 1) permanentRedirect('/shop');
  return <ShopListing page={page} />;
}
