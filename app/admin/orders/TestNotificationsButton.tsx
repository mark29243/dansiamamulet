'use client';

import { useState } from 'react';

type TestResponse = {
  lineOrder: { ok: boolean; error: string | null };
  lineSold: { ok: boolean; error: string | null };
  adminEmail: { ok: boolean; id?: string | null; error: string | null };
  env: {
    hasResendKey: boolean;
    hasResendFrom: boolean;
    hasAdminEmail: boolean;
    hasLineToken: boolean;
    hasLineTarget: boolean;
  };
};

export default function TestNotificationsButton() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TestResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runTest() {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/admin/test-notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || `HTTP ${res.status}`);
        return;
      }
      setResult(data as TestResponse);
    } catch (e: any) {
      setError(e?.message || 'Request failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
      <button
        type="button"
        onClick={runTest}
        disabled={busy}
        className="btn-outline"
        style={{ padding: '10px 14px', fontSize: 12, whiteSpace: 'nowrap' }}
      >
        {busy ? '⏳ กำลังทดสอบ...' : '🔔 ทดสอบแจ้งเตือน LINE + อีเมล'}
      </button>

      {error && (
        <div
          className="card"
          style={{
            padding: '10px 14px',
            fontSize: 12,
            color: '#991b1b',
            background: '#fef2f2',
            borderColor: '#fecaca',
            maxWidth: 440,
          }}
        >
          ❌ ทดสอบไม่สำเร็จ: {error}
        </div>
      )}

      {result && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            fontSize: 12,
            lineHeight: 1.7,
            maxWidth: 460,
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <strong style={{ color: 'var(--text)' }}>ผลการทดสอบระบบแจ้งเตือน</strong>
            <button
              type="button"
              onClick={() => setResult(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-faint)', fontSize: 13 }}
            >
              ✕
            </button>
          </div>
          <div>
            {result.lineOrder.ok ? '✅' : '❌'} LINE ออเดอร์ใหม่:{' '}
            {result.lineOrder.ok ? 'ส่งสำเร็จ (เช็กใน LINE ได้เลย)' : result.lineOrder.error || 'ไม่สำเร็จ'}
          </div>
          <div>
            {result.lineSold.ok ? '✅' : '❌'} LINE สินค้าหมด/ปิดสต็อก:{' '}
            {result.lineSold.ok ? 'ส่งสำเร็จ (พร้อมรูปถ้ามี)' : result.lineSold.error || 'ไม่สำเร็จ'}
          </div>
          <div>
            {result.adminEmail.ok ? '✅' : '❌'} อีเมลแอดมิน (Resend):{' '}
            {result.adminEmail.ok ? `ส่งสำเร็จ (${result.adminEmail.id || 'ok'})` : result.adminEmail.error || 'ไม่สำเร็จ'}
          </div>
          <div style={{ marginTop: 8, paddingTop: 6, borderTop: '1px solid var(--cream-dark)', fontSize: 11, color: 'var(--text-muted)' }}>
            Vercel Env: RESEND_API_KEY={result.env.hasResendKey ? '✓' : '✗'} · ADMIN_EMAIL=
            {result.env.hasAdminEmail ? 'custom' : 'fallback'} · RESEND_FROM=
            {result.env.hasResendFrom ? 'custom' : 'fallback'} · LINE_TOKEN={result.env.hasLineToken ? '✓' : '✗'} · LINE_TARGET=
            {result.env.hasLineTarget ? '✓' : '✗'}
          </div>
        </div>
      )}
    </div>
  );
}
