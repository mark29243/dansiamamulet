import type { Metadata } from 'next';
import ReviewsContent from './ReviewsContent';

export const metadata: Metadata = {
  title: 'Customer Reviews · รีวิวจากลูกค้า',
  description: 'Reviews from customers who bought Thai amulets from Dan Siam Amulets, shared after their orders arrived.',
  alternates: { canonical: '/reviews' },
  openGraph: {
    title: 'Customer Reviews · Dan Siam Amulets',
    description: 'Reviews from customers who bought Thai amulets from Dan Siam Amulets.',
    url: '/reviews',
    type: 'website',
  },
};

export default function ReviewsPage() {
  return <ReviewsContent />;
}
