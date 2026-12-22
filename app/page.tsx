import type { Metadata } from 'next';
import { pageAlternates } from '@/lib/locale';
import HomeView from './HomeView';

// ISR: Cache homepage on Edge CDN for 24 hours to maximize performance & save Vercel CPU quota
export const revalidate = 86400;

export const metadata: Metadata = { alternates: pageAlternates('/', 'en') };

export default function HomePage() {
  return <HomeView />;
}
