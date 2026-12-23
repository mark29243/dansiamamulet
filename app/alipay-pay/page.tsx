'use client';

import { Suspense, useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from '@/components/LocalLink';
import { useLang } from '@/components/LangProvider';
import { useCart } from '@/components/CartProvider';
import { trackPurchase } from '@/lib/gtm';
import { useFormatPrice } from '@/components/CurrencyProvider';
import { IcoMobile, IcoMoney, IcoUpload, IcoWarning, IcoCheck } from '@/components/icons';

const ALIPAY_NAME = process.env.NEXT_PUBLIC_ALIPAY_NAME || 'jacky(* JARUN)';

function AlipayInner() {
  const sp = useSearchParams();
  const { lang } = useLang();
  const formatPrice = useFormatPrice();
  const { clear } = useCart();
  const orderId = sp.get('order') ?? '';
  const queryAmount = sp.get('amount') ?? '';
  const queryEmail = sp.get('email') ?? '';
  const shortId = orderId.slice(0, 8).toUpperCase();

  const [emailInput, setEmailInput] = useState(queryEmail);
  const [verifiedCny, setVerifiedCny] = useState<string | null>(null);
  const [verifiedTotalSatang, setVerifiedTotalSatang] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!orderId || !queryEmail) return;
    fetch('/api/orders/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: orderId, email: queryEmail }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.order) {
          if (d.order.cny_amount) setVerifiedCny(d.order.cny_amount);
          if (typeof d.order.total === 'number') setVerifiedTotalSatang(d.order.total);
        }
      })
      .catch(() => {});
  }, [orderId, queryEmail]);

  const displayAmount = verifiedCny || queryAmount || (verifiedTotalSatang ? ((verifiedTotalSatang / 100) * 0.20).toFixed(2) : '0.00');

  function handleFile(f: File) {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError('');
  }

  async function handleUpload() {
    const cleanEmail = emailInput.trim();
    if (!file || !orderId) return;
    if (!cleanEmail) {
      setError(lang === 'th' ? 'กรุณากรอกอีเมลที่ใช้สั่งซื้อ' : lang === 'zh' ? '请输入下单邮箱' : 'Please enter your order email');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('orderId', orderId);
      fd.append('file', file);
      fd.append('email', cleanEmail);
      const res = await fetch('/api/upload-slip', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      clear();
      if (data.order?.id) {
        trackPurchase(data.order);
      }
      setDone(true);
    } catch (e: any) {
      setError(e.message || (lang === 'th' ? 'เกิดข้อผิดพลาด' : lang === 'zh' ? '上传失败' : 'Something went wrong'));
    } finally {
      setUploading(false);
    }
  }

  if (done) {
    return (
      <div className="container animate-fade-in" style={{ padding: '80px 24px', maxWidth: 480, textAlign: 'center' }}>
        <div style={{ width: 72, height: 72, background: 'var(--jade)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: '0 8px 24px rgba(45,90,61,0.3)' }}>
          <IcoCheck size={36} strokeWidth={2.5} style={{ color: '#fff' }} />
        </div>
        <h1 className="serif" style={{ fontSize: 24, fontWeight: 600, color: 'var(--text)', marginBottom: 12 }}>
          {lang === 'th' ? 'ส่งสลิปเรียบร้อยแล้ว!' : lang === 'zh' ? '付款截图已提交！' : 'Payment Slip Submitted!'}
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 32 }}>
          {lang === 'th'
            ? `เราจะตรวจสอบและยืนยันคำสั่งซื้อ #${shortId} ภายใน 24 ชั่วโมง`
            : lang === 'zh'
              ? `我们将在 24 小时内审核并确认订单 #${shortId}`
              : `We will verify your transfer and confirm order #${shortId} within 24 hours.`}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href={`/track?order=${shortId}&email=${encodeURIComponent(emailInput.trim())}`} className="btn-gold">
            {lang === 'th' ? 'ติดตามคำสั่งซื้อ' : lang === 'zh' ? '追踪订单' : 'Track Order'}
          </Link>
          <Link href="/shop" className="btn-outline">
            {lang === 'th' ? 'ช้อปต่อ' : lang === 'zh' ? '继续购物' : 'Continue Shopping'}
          </Link>
        </div>
      </div>
    );
  }

  const steps = [
    { icon: <IcoMobile size={24} />, primary: lang === 'th' ? 'สแกน QR' : lang === 'zh' ? '扫码' : 'Scan QR', sub: lang === 'en' ? '扫码' : 'Scan QR' },
    { arrow: true },
    { icon: <IcoMoney size={24} />, primary: lang === 'th' ? `โอน ¥${displayAmount}` : lang === 'zh' ? `转账 ¥${displayAmount}` : `Pay ¥${displayAmount}`, sub: 'Alipay CNY' },
    { arrow: true },
    { icon: <IcoUpload size={24} />, primary: lang === 'th' ? 'ส่งสลิป' : lang === 'zh' ? '上传截图' : 'Upload Slip', sub: lang === 'en' ? '上传截图' : 'Upload Slip' },
  ];

  return (
    <div className="container animate-fade-in" style={{ padding: '48px 24px 80px', maxWidth: 520, textAlign: 'center' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>{lang === 'zh' ? '支付宝' : 'Alipay'}</div>
        <h1 className="serif" style={{ fontSize: 22, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
          {lang === 'th' ? 'ชำระเงินผ่าน Alipay' : lang === 'zh' ? '支付宝 Alipay 付款' : 'Pay with Alipay'}
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          {lang === 'th' ? 'สแกน QR Code แล้วโอนยอดด้านล่าง' : lang === 'zh' ? '请扫描下方二维码并转账对应金额' : 'Scan the QR code below and transfer the exact amount shown'}
        </p>
      </div>

      {/* Amount */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 20, background: 'rgba(0,164,233,0.06)', border: '1px solid rgba(0,164,233,0.2)' }}>
        <div style={{ fontSize: 12, letterSpacing: 2, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>
          {lang === 'th' ? 'ยอดชำระ / 付款金额' : lang === 'zh' ? '付款金额' : 'Amount Due / 付款金额'}
        </div>
        <div className="serif" style={{ fontSize: 40, fontWeight: 700, color: '#0070ba' }}>¥{displayAmount}</div>
        {verifiedTotalSatang !== null && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            (≈ {formatPrice(verifiedTotalSatang, lang)})
          </div>
        )}
        <div style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 4 }}>
          {lang === 'th' ? 'หมายเลขคำสั่งซื้อ' : lang === 'zh' ? '订单号' : 'Order Number'}: #{shortId}
        </div>
      </div>

      {/* QR Code */}
      <div className="card" style={{ padding: 24, marginBottom: 20, display: 'inline-block' }}>
        <img src="/alipay-qr.jpg" alt="Alipay QR Code" style={{ width: 220, height: 220, objectFit: 'contain', borderRadius: 8 }} />
        <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-muted)' }}>
          {lang === 'th' ? 'บัญชีผู้รับ / 收款方:' : lang === 'zh' ? '收款方:' : 'Recipient / 收款方:'}{' '}
          <strong style={{ color: 'var(--text)' }}>{ALIPAY_NAME}</strong>
        </div>
      </div>

      {/* Steps */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 20 }}>
        {steps.map((s, i) =>
          'arrow' in s
            ? <div key={i} style={{ display: 'flex', alignItems: 'center', color: 'var(--text-faint)', fontSize: 18, flex: 0, padding: '0 4px' }}>→</div>
            : <div key={i} style={{ flex: 1, textAlign: 'center', padding: '14px 8px', background: 'var(--cream)', borderRadius: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4, color: 'var(--gold-dark)' }}>{s.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{s.primary}</div>
                <div style={{ fontSize: 11, color: 'var(--text-faint)' }}>{s.sub}</div>
              </div>
        )}
      </div>

      {/* Upload slip */}
      <div className="card" style={{ padding: 24, marginBottom: 24, textAlign: 'left' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
          <IcoUpload size={16} />
          {lang === 'th' ? 'ส่งสลิปการโอนเงิน' : lang === 'zh' ? '上传付款截图' : 'Upload Payment Slip'}
        </div>

        {!queryEmail && (
          <div style={{ marginBottom: 14 }}>
            <label className="label" style={{ fontSize: 12 }}>
              {lang === 'th' ? 'อีเมลที่ใช้สั่งซื้อ *' : lang === 'zh' ? '下单邮箱 *' : 'Order Email *'}
            </label>
            <input
              type="email"
              className="input"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        />

        {!preview ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            style={{
              width: '100%', padding: '28px 16px', border: '2px dashed var(--cream-dark)',
              borderRadius: 8, background: 'var(--cream)', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
            }}
          >
            <span style={{ display: 'flex', color: 'var(--text-muted)' }}><IcoUpload size={32} /></span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {lang === 'th' ? 'แตะเพื่อเลือกรูปสลิป / 点击选择截图' : lang === 'zh' ? '点击选择付款截图' : 'Tap to choose slip image / 点击选择截图'}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>
              {lang === 'th' ? 'JPG, PNG ขนาดไม่เกิน 10MB' : lang === 'zh' ? '支持 JPG、PNG，最大 10MB' : 'JPG, PNG, WEBP up to 10MB'}
            </span>
          </button>
        ) : (
          <div>
            <img src={preview} alt="slip preview" style={{ width: '100%', maxHeight: 280, objectFit: 'contain', borderRadius: 8, border: '1px solid var(--cream-dark)', marginBottom: 12 }} />
            <button type="button" onClick={() => inputRef.current?.click()} style={{ fontSize: 12, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', marginBottom: 4, display: 'block' }}>
              {lang === 'th' ? 'เปลี่ยนรูป / 重新选择' : lang === 'zh' ? '重新选择图片' : 'Change image'}
            </button>
          </div>
        )}

        {error && (
          <div style={{ marginTop: 10, fontSize: 13, color: '#c0392b', background: 'rgba(192,57,43,0.08)', padding: '8px 12px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
            <IcoWarning size={14} /> {error}
          </div>
        )}

        <button
          type="button"
          className="btn-gold"
          disabled={!file || uploading}
          onClick={handleUpload}
          style={{ width: '100%', marginTop: 16, opacity: !file ? 0.5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        >
          {uploading
            ? <><span className="spinner" /> {lang === 'th' ? 'กำลังส่ง...' : lang === 'zh' ? '提交中...' : 'Uploading...'}</>
            : <><IcoUpload size={14} /> {lang === 'th' ? 'ส่งสลิป / 提交截图' : lang === 'zh' ? '提交截图' : 'Submit Slip'}</>}
        </button>
      </div>

      <p className="serif" style={{ fontSize: 11, color: 'var(--text-faint)', fontStyle: 'italic' }}>
        {lang === 'th' ? 'คำสั่งซื้อจะได้รับการยืนยันหลังตรวจสอบการโอนเงินแล้ว' : lang === 'zh' ? '订单将在核实收款后确认' : 'Your order will be confirmed after we verify your payment transfer.'}
      </p>
    </div>
  );
}

export default function AlipayPayPage() {
  return (
    <Suspense fallback={<div style={{ padding: 80, textAlign: 'center' }}><div className="spinner" /></div>}>
      <AlipayInner />
    </Suspense>
  );
}
