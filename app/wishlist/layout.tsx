import type { Metadata } from 'next';

// A personal page: keep it out of search and stop it inheriting the home page's canonical.
export const metadata: Metadata = {
  title: 'Wishlist',
  robots: { index: false, follow: true },
  alternates: { canonical: '/wishlist' },
};

export default function WishlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
