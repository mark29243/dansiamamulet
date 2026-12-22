import type { Metadata } from 'next';
import { pageAlternates } from '@/lib/locale';
import AboutContent from './AboutContent';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Meet Dan Siam Amulets: hand-picked Thai Buddhist amulets, over 20 years of experience, and our own authenticity guarantee.',
  keywords: ['about Dan Siam', 'Thai amulet authenticity', 'Buddhist amulet shop', 'เกี่ยวกับเรา', '关于我们', 'Thai amulet guarantee'],
  alternates: pageAlternates('/about', 'en'),
  openGraph: {
    title: 'About Dan Siam Amulets · Our Story',
    description: 'Founded to connect the rich tradition of Thai Buddhist amulets with devotees worldwide. Every amulet is hand-picked and guaranteed authentic by our shop.',
    url: '/about',
    type: 'website',
  },
};

export default function AboutPage() {
  return <AboutContent />;
}
