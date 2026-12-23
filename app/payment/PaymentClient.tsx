'use client';

import Link from '@/components/LocalLink';
import { useLang } from '@/components/LangProvider';
import { IcoLock, IcoLightning, IcoGlobe, IcoMobile } from '@/components/icons';

type Method = {
  id: string;
  iconText: string;
  nameTh: string;
  nameEn: string;
  nameZh: string;
  descTh: string;
  descEn: string;
  descZh: string;
  color: string;
  bg: string;
  border: string;
  badge?: { th: string; en: string; zh: string };
  badgeColor?: string;
  logosTh: string[];
  logosEn: string[];
  logosZh: string[];
};

const METHODS: Method[] = [
  {
    id: 'promptpay',
    iconText: 'QR',
    nameTh: 'พร้อมเพย์ (PromptPay)',
    nameEn: 'PromptPay QR',
    nameZh: '泰国 PromptPay 扫码付',
    descTh: 'สแกน QR จ่ายด้วยแอปธนาคารไทยทุกธนาคาร ทันใจ ไม่มีค่าธรรมเนียม',
    descEn: 'Scan QR via any Thai mobile banking app. Instant confirmation, zero fees.',
    descZh: '使用任意泰国银行 App 扫描二维码即可支付，即时确认，零手续费。',
    color: '#6B21A8',
    bg: 'rgba(107,33,168,0.06)',
    border: 'rgba(107,33,168,0.2)',
    badge: { th: 'แนะนำสำหรับลูกค้าไทย', en: 'Recommended in Thailand', zh: '泰国客户推荐' },
    badgeColor: '#6B21A8',
    logosTh: ['กสิกร', 'SCB', 'กรุงเทพ', 'กรุงไทย', 'TTB', 'ทุกธนาคาร'],
    logosEn: ['KBank', 'SCB', 'Bangkok Bank', 'Krungthai', 'TTB', 'All Thai Banks'],
    logosZh: ['开泰银行', '汇商银行', '盘谷银行', '泰京银行', 'TTB', '所有泰国银行'],
  },
  {
    id: 'card',
    iconText: '▪▪▪',
    nameTh: 'บัตรเครดิต / เดบิต',
    nameEn: 'Credit / Debit Card',
    nameZh: '信用卡 / 借记卡',
    descTh: 'รองรับ Visa, Mastercard และ American Express จากทุกธนาคารทั่วโลก',
    descEn: 'Visa, Mastercard, and American Express cards accepted worldwide.',
    descZh: '支持全球银行发行的 Visa、Mastercard 和 American Express 银行卡。',
    color: '#1A56DB',
    bg: 'rgba(26,86,219,0.05)',
    border: 'rgba(26,86,219,0.2)',
    logosTh: ['VISA', 'Mastercard', 'Amex'],
    logosEn: ['VISA', 'Mastercard', 'Amex'],
    logosZh: ['VISA', 'Mastercard', 'Amex'],
  },
  {
    id: 'applepay',
    iconText: '',
    nameTh: 'Apple Pay',
    nameEn: 'Apple Pay',
    nameZh: 'Apple Pay',
    descTh: 'ชำระด้วย Face ID หรือ Touch ID บน iPhone, iPad และ Mac ได้ทันที',
    descEn: 'Express checkout using Face ID or Touch ID on iPhone, iPad, or Mac.',
    descZh: '在 iPhone、iPad 或 Mac 上使用面容 ID / 触控 ID 一键安全支付。',
    color: '#1D1D1F',
    bg: 'rgba(29,29,31,0.04)',
    border: 'rgba(29,29,31,0.12)',
    logosTh: ['iPhone', 'iPad', 'Mac'],
    logosEn: ['iPhone', 'iPad', 'Mac'],
    logosZh: ['iPhone', 'iPad', 'Mac'],
  },
  {
    id: 'googlepay',
    iconText: 'G',
    nameTh: 'Google Pay',
    nameEn: 'Google Pay',
    nameZh: 'Google Pay',
    descTh: 'ชำระเงินสะดวกบนอุปกรณ์ Android หรือเบราว์เซอร์ Chrome โดยไม่ต้องกรอกเลขบัตรซ้ำ',
    descEn: 'Fast checkout on Android or Chrome without re-entering card details.',
    descZh: '在 Android 设备或 Chrome 浏览器上快速结账，无需重复输入卡号。',
    color: '#1A73E8',
    bg: 'rgba(26,115,232,0.05)',
    border: 'rgba(26,115,232,0.15)',
    logosTh: ['Android', 'Chrome'],
    logosEn: ['Android', 'Chrome'],
    logosZh: ['Android', 'Chrome'],
  },
  {
    id: 'alipay',
    iconText: '支',
    nameTh: 'Alipay ชำระเป็นเงินหยวน (CNY)',
    nameEn: 'Alipay (CNY Transfer)',
    nameZh: '支付宝转账 (人民币 CNY)',
    descTh: 'สแกน QR โอนเงินหยวนเข้าบัญชีร้านโดยตรง แล้วอัปโหลดสลิปเพื่อยืนยันคำสั่งซื้อ',
    descEn: 'Scan our Alipay QR to transfer CNY directly and upload your payment slip to confirm.',
    descZh: '扫描本店支付宝二维码直接转入人民币，随后上传付款截图即可确认订单。',
    color: '#1677FF',
    bg: 'rgba(22,119,255,0.06)',
    border: 'rgba(22,119,255,0.2)',
    badge: { th: 'สำหรับลูกค้าจีน', en: 'Popular for China Orders', zh: '中国客户专属' },
    badgeColor: '#1677FF',
    logosTh: ['CNY', 'Alipay QR'],
    logosEn: ['CNY', 'Alipay QR'],
    logosZh: ['人民币 CNY', '支付宝扫码'],
  },
];

export default function PaymentClient() {
  const { lang } = useLang();

  const pick = <T,>(th: T, en: T, zh: T): T => (lang === 'th' ? th : lang === 'zh' ? zh : en);

  const trustItems = [
    { icon: <IcoLock size={13} />, label: pick('ปลอดภัย 100%', '100% Encrypted', '100% 安全加密') },
    { icon: <IcoLightning size={13} />, label: pick('ยืนยันทันที', 'Instant Checkout', '即时确认') },
    { icon: <IcoGlobe size={13} />, label: pick('รองรับหลายสกุลเงิน', 'Multi-Currency', '支持多币种') },
    { icon: <IcoMobile size={13} />, label: pick('ใช้ได้ทุกอุปกรณ์', 'All Devices', '全设备支持') },
  ];

  return (
    <div className="container" style={{ padding: '48px 24px 80px', maxWidth: 800 }}>
      <nav className="breadcrumb" style={{ marginBottom: 24 }}>
        <Link href="/">{pick('หน้าแรก', 'Home', '首页')}</Link>
        <span className="breadcrumb-sep">/</span>
        <span style={{ color: 'var(--text)' }}>{pick('วิธีการชำระเงิน', 'Payment Methods', '支付方式')}</span>
      </nav>

      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <h1 className="serif" style={{ fontSize: 32, fontWeight: 600, color: 'var(--text)', marginBottom: 10 }}>
          {pick('วิธีการชำระเงิน', 'Payment Methods', '支付方式')}
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-faint)' }}>
          {pick(
            'ชำระเงินได้หลายช่องทาง ปลอดภัย 100% ทุกคำสั่งซื้อ',
            'Multiple secure payment channels for domestic and international collectors',
            '多种安全支付方式，全面保障海内外恭请订单'
          )}
        </p>
      </div>

      {/* Trust bar */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 40 }}>
        {trustItems.map((item) => (
          <span
            key={item.label}
            style={{
              fontSize: 12, padding: '6px 14px',
              background: 'var(--cream)', border: '1px solid var(--cream-dark)',
              borderRadius: 20, color: 'var(--text-muted)',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}
          >
            {item.icon} {item.label}
          </span>
        ))}
      </div>

      {/* Payment method cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {METHODS.map((m) => {
          const title = pick(m.nameTh, m.nameEn, m.nameZh);
          const desc = pick(m.descTh, m.descEn, m.descZh);
          const logos = pick(m.logosTh, m.logosEn, m.logosZh);
          const badge = m.badge ? pick(m.badge.th, m.badge.en, m.badge.zh) : null;
          return (
            <div
              key={m.id}
              className="card"
              style={{ padding: '24px 28px', background: m.bg, border: `1px solid ${m.border}`, position: 'relative' }}
            >
              {badge && (
                <span style={{
                  position: 'absolute', top: 16, right: 16,
                  fontSize: 10, padding: '3px 10px', borderRadius: 20,
                  background: m.badgeColor, color: '#fff', letterSpacing: 0.5,
                }}>
                  {badge}
                </span>
              )}

              <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 14,
                  background: m.color, color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, fontWeight: 700,
                  flexShrink: 0, fontFamily: 'sans-serif',
                }}>
                  {m.id === 'alipay' && lang !== 'zh' ? 'A' : m.iconText}
                </div>

                <div style={{ flex: 1, minWidth: 200 }}>
                  <h2 className="serif" style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)', margin: '0 0 8px' }}>
                    {title}
                  </h2>

                  <p style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6, marginBottom: 12 }}>
                    {desc}
                  </p>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {logos.map((l) => (
                      <span
                        key={l}
                        style={{
                          fontSize: 10, padding: '3px 10px',
                          border: `1px solid ${m.border}`, borderRadius: 4,
                          color: m.color, fontWeight: 600, background: '#fff',
                          letterSpacing: 0.5,
                        }}
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stripe security note */}
      <div className="card" style={{ marginTop: 28, padding: 20, textAlign: 'center', background: 'rgba(45,90,61,0.04)', border: '1px solid rgba(45,90,61,0.12)' }}>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
          <IcoLock size={13} style={{ flexShrink: 0 }} />
          {pick(
            <>การชำระเงินด้วยบัตร, PromptPay, Apple Pay และ Google Pay ดำเนินการผ่าน <strong style={{ color: 'var(--text)' }}>Stripe</strong> — ระบบชำระเงินมาตรฐานระดับโลก ข้อมูลบัตรถูกเข้ารหัส 100%</>,
            <>Card, PromptPay, Apple Pay, and Google Pay transactions are processed via <strong style={{ color: 'var(--text)' }}>Stripe</strong> — PCI DSS Level 1 certified & end-to-end encrypted.</>,
            <>银行卡、PromptPay、Apple Pay 和 Google Pay 均通过 <strong style={{ color: 'var(--text)' }}>Stripe</strong> 国际认证通道处理，全程加密保护。</>
          )}
        </p>
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center', marginTop: 36 }}>
        <Link href="/shop" className="btn-gold" style={{ marginRight: 12 }}>
          {pick('เลือกซื้อสินค้า', 'Browse Shop', '浏览全部圣物')}
        </Link>
        <Link href="/faq" className="btn-outline">
          {pick('คำถามที่พบบ่อย', 'FAQ', '常见问题')}
        </Link>
      </div>
    </div>
  );
}
