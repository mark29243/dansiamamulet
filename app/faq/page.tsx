import type { Metadata } from 'next';
import { pageAlternates } from '@/lib/locale';
import FAQContent from './FAQContent';
import { faqJsonLd } from './faq-jsonld';

export const metadata: Metadata = {
  title: 'FAQ · Frequently Asked Questions',
  description: 'Answers to common questions about Dan Siam Amulets — authenticity, shipping times, payment methods, returns, and how to contact us.',
  keywords: ['Thai amulet FAQ', 'amulet authenticity', 'shipping Thailand', 'พระเครื่องคำถาม', '佛牌常见问题'],
  alternates: pageAlternates('/faq', 'en'),
  openGraph: {
    title: 'FAQ · Dan Siam Amulets',
    description: 'Answers about amulet authenticity, worldwide shipping, payment methods, and returns.',
    url: '/faq',
    type: 'website',
  },
};

export default function FAQPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <FAQContent />
    </>
  );
}
