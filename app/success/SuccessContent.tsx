'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from '@/components/LocalLink';
import { useCart } from '@/components/CartProvider';
import { useLang } from '@/components/LangProvider';
import { getDict } from '@/lib/i18n';
import { useFormatPrice } from '@/components/CurrencyProvider';
import { IcoCheck, IcoMail, IcoWarning } from '@/components/icons';
import { trackPurchase } from '@/lib/gtm';

const CONFIRMED_STATUSES = new Set(['paid', 'shipped', 'delivered']);
const CANCELLED_STATUSES = new Set(['cancelled', 'refunded']);

function SuccessInner() {
  const sp = useSearchParams();
  const sessionId = sp.get('session_id');
  const { clear } = useCart();
  const { lang } = useLang();
  const formatPrice = useFormatPrice();
  const t = getDict(lang);
  const [order, setOrder] = useState<{
    id: string;
    status: string;
    total: number;
    items: any[];
    customer_email?: string;
    discount_code?: string | null;
    discount_amount?: number | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const handledPaidRef = useRef(false);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const tryFetch = () => {
      if (cancelled) return;
      attempts++;
      fetch(`/api/orders/by-session?session_id=${encodeURIComponent(sessionId)}`)
        .then((r) => r.json())
        .then((data) => {
          if (cancelled) return;
          const fetchedOrder = data.order ?? null;
          if (fetchedOrder) {
            setOrder(fetchedOrder);
            if (fetchedOrder.status === 'pending' && attempts < 8) {
              timer = setTimeout(tryFetch, 1500);
              return;
            }
            setLoading(false);
          } else if (attempts < 5) {
            timer = setTimeout(tryFetch, 1500);
          } else {
            setLoading(false);
          }
        })
        .catch(() => {
          if (!cancelled) setLoading(false);
        });
    };
    tryFetch();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId]);

  useEffect(() => {
    if (order?.id && CONFIRMED_STATUSES.has(order.status) && !handledPaidRef.current) {
      handledPaidRef.current = true;
      clear();
      trackPurchase(order);
    }
  }, [order, clear]);

  const isConfirmed = !!order && CONFIRMED_STATUSES.has(order.status);
  const isCancelled = !!order && CANCELLED_STATUSES.has(order.status);
  const isPending = !!order && !isConfirmed && !isCancelled;

  return (
    <div className="container animate-fade-in" style={{ padding: '60px 24px 80px', maxWidth: 640, textAlign: 'center' }}>
      {/* Status icon */}
      <div
        style={{
          width: 80,
          height: 80,
          background: isCancelled ? 'var(--burgundy)' : isPending || loading ? 'var(--gold-dark)' : 'var(--jade)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 28px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
          animation: 'scaleIn 0.4s ease',
          color: '#fff',
        }}
      >
        {isCancelled || isPending ? <IcoWarning size={36} /> : <IcoCheck size={36} strokeWidth={2.5} />}
      </div>

      <h1 className="serif" style={{ fontSize: 32, fontWeight: 600, color: 'var(--text)', marginBottom: 14 }}>
        {loading
          ? (lang === 'th' ? 'กำลังตรวจสอบการชำระเงิน...' : lang === 'zh' ? '正在确认付款...' : 'Verifying Payment...')
          : isCancelled
            ? (lang === 'th' ? 'คำสั่งซื้อถูกยกเลิก' : lang === 'zh' ? '订单已取消' : 'Order Cancelled')
            : isPending
              ? (lang === 'th' ? 'กำลังรอการยืนยันยอดชำระ' : lang === 'zh' ? '等待付款确认' : 'Payment Processing')
              : t.success.title}
      </h1>
      <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.8, marginBottom: 32, maxWidth: 480, margin: '0 auto 32px' }}>
        {loading
          ? (lang === 'th' ? 'กรุณารอสักครู่ ระบบกำลังยืนยันรายการกับผู้ให้บริการชำระเงิน' : lang === 'zh' ? '请稍候，我们正在向支付机构确认您的订单。' : 'Please wait a moment while we confirm your payment status.')
          : isCancelled
            ? (lang === 'th' ? 'การชำระเงินไม่สำเร็จหรือหมดเวลา รายการสินค้ายังอยู่ในตะกร้าของคุณ' : lang === 'zh' ? '付款未完成或已过期，商品仍保留在您的购物车中。' : 'Payment was not completed or has expired. Your items remain in your cart.')
            : isPending
              ? (lang === 'th' ? 'หากคุณชำระเงินผ่าน PromptPay แล้ว กรุณารอสักครู่หรือตรวจสอบสถานะด้วยอีเมลยืนยัน' : lang === 'zh' ? '如果您已完成支付，请稍候并通过确认邮件查询状态。' : 'If you have completed payment, confirmation may take a short moment. Please refresh or check your order status.')
              : t.success.body}
      </p>

      {loading ? (
        <div className="card" style={{ padding: 24, marginBottom: 24 }}>
          <div className="spinner" style={{ color: 'var(--gold-dark)' }} />
          <span style={{ marginLeft: 10, fontSize: 13, color: 'var(--text-muted)' }}>{t.common.loading}</span>
        </div>
      ) : order ? (
        <div className="card" style={{ padding: 28, marginBottom: 28, textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid var(--cream-dark)' }}>
            <div>
              <div className="serif" style={{ fontSize: 10, color: 'var(--text-faint)', letterSpacing: 2, marginBottom: 4 }}>{t.success.orderNo}</div>
              <div className="serif" style={{ fontSize: 18, fontWeight: 600, color: 'var(--gold-dark)' }}>
                #{order.id.slice(0, 8).toUpperCase()}
              </div>
            </div>
            <span
              className="badge badge-success"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                ...(isCancelled ? { background: 'rgba(92,26,26,0.12)', color: '#5C1A1A' } : isPending ? { background: 'rgba(186,117,23,0.14)', color: '#8B5E0F' } : {}),
              }}
            >
              {isConfirmed && <IcoCheck size={11} />} {order.status.toUpperCase()}
            </span>
          </div>

          {order.items && order.items.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              {order.items.map((it: any, i: number) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13 }}>
                  <span style={{ color: 'var(--text)' }}>{it.name.slice(0, 50)} <span style={{ color: 'var(--text-faint)' }}>× {it.qty}</span></span>
                  <span className="serif" style={{ color: 'var(--gold-dark)', fontWeight: 600 }}>{formatPrice(it.price * it.qty, lang)}</span>
                </div>
              ))}
            </div>
          )}

          {Number(order.discount_amount) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13, color: '#2D5A3D' }}>
              <span>{lang === 'th' ? 'ส่วนลด' : lang === 'zh' ? '优惠' : 'Discount'}{order.discount_code ? ` (${order.discount_code})` : ''}</span>
              <span className="serif" style={{ fontWeight: 600 }}>-{formatPrice(Number(order.discount_amount), lang)}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--cream-dark)', paddingTop: 14, alignItems: 'baseline' }}>
            <span className="serif" style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--text-muted)' }}>{t.cart.total}</span>
            <span className="serif" style={{ fontSize: 22, fontWeight: 600, color: 'var(--gold-dark)' }}>{formatPrice(order.total, lang)}</span>
          </div>
        </div>
      ) : sessionId ? (
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
          {lang === 'th' ? 'ไม่พบข้อมูลคำสั่งซื้อในขณะนี้ หากชำระเงินแล้วโปรดตรวจสอบอีเมลหรือติดต่อร้าน' : lang === 'zh' ? '暂未找到订单，如已完成付款请查看确认邮件或联系客服。' : 'Order record not found yet. If you completed payment, please check your confirmation email or contact support.'}
        </p>
      ) : null}

      {isConfirmed && (
        <div className="card" style={{ padding: 16, background: 'rgba(45,90,61,0.06)', border: '1px solid rgba(45,90,61,0.15)', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ color: 'var(--jade)', flexShrink: 0 }}><IcoMail size={22} /></span>
          <span style={{ fontSize: 13, color: 'var(--text)' }}>{t.success.emailSent}</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        {isCancelled ? (
          <Link href="/cart" className="btn-gold">
            {lang === 'th' ? '← กลับไปตะกร้าสินค้า' : lang === 'zh' ? '← 返回购物车' : '← Back to Cart'}
          </Link>
        ) : (
          <Link href={order ? `/track?order=${order.id.slice(0, 8).toUpperCase()}` : '/track'} className="btn-gold">
            {lang === 'th' ? '📦 ติดตามพัสดุ' : lang === 'zh' ? '📦 追踪订单' : '📦 Track Order'}
          </Link>
        )}
        <Link href="/shop" className="btn-outline">{t.success.shop}</Link>
      </div>

      <div style={{ marginTop: 40, paddingTop: 32, borderTop: '1px solid var(--cream-dark)' }}>
        <p className="serif" style={{ fontSize: 12, color: 'var(--text-faint)', letterSpacing: 1, fontStyle: 'italic' }}>
          {lang === 'th' ? 'มีคำถาม? ติดต่อเราที่' : lang === 'zh' ? '有问题？联系我们' : 'Questions? Contact us at'} <a href="mailto:dansiamamulets2@gmail.com" style={{ color: 'var(--gold-dark)' }}>dansiamamulets2@gmail.com</a>
        </p>
      </div>
    </div>
  );
}

export default function SuccessContent() {
  return (
    <Suspense fallback={<div style={{ padding: 80, textAlign: 'center' }}><div className="spinner" /></div>}>
      <SuccessInner />
    </Suspense>
  );
}
