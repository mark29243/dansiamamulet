import ProductView, { productMetadata } from '../../../product/[slug]/ProductView';

export const revalidate = 86400;

// Built on first visit, then cached: 580 more pages at build time would use up the Vercel quota.
export function generateStaticParams() {
  return [];
}

type Props = { params: { slug: string } };

export function generateMetadata({ params }: Props) {
  return productMetadata(params.slug, 'th');
}

export default function ThaiProductPage({ params }: Props) {
  return <ProductView slug={params.slug} lang="th" />;
}
