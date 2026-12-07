import type { Metadata } from 'next';
import PaymentClient from './PaymentClient';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dansiamamulets.com';

export const metadata: Metadata = {
  title: 'Payment Methods · วิธีการชำระเงิน',
  description: 'Supported payment methods at Dan Siam Amulets — Visa, Mastercard, Amex, PromptPay QR, Apple Pay, Google Pay, and Alipay CNY.',
  alternates: {
    canonical: `${siteUrl}/payment`,
  },
};

export default function PaymentPage() {
  return <PaymentClient />;
}
