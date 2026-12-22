import { thaiPageMetadata } from '@/lib/locale';
import FAQContent from '../../faq/FAQContent';
import { faqJsonLdThai } from '../../faq/faq-jsonld';

export const metadata = thaiPageMetadata(
  '/faq',
  'คำถามที่พบบ่อย · Dan Siam Amulets',
  'คำตอบเรื่องความแท้ของพระเครื่อง ระยะเวลาจัดส่ง วิธีชำระเงิน การคืนสินค้า และช่องทางติดต่อ Dan Siam Amulets',
);

export default function ThaiFAQPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLdThai).replace(/</g, '\\u003c') }}
      />
      <FAQContent />
    </>
  );
}
