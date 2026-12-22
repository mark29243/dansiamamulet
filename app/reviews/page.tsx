import type { Metadata } from 'next';
import { pageAlternates } from '@/lib/locale';
import ReviewsContent from './ReviewsContent';

export const metadata: Metadata = {
  title: 'Customer Reviews · รีวิวจากลูกค้า',
  description: 'Reviews from customers who bought Thai amulets from Dan Siam Amulets, shared after their orders arrived.',
  alternates: pageAlternates('/reviews', 'en'),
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
