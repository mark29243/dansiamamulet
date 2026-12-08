import { createAdminClient } from '@/lib/supabase/server';
import { fetchAllRows } from '@/lib/supabase/paginate';
import JuneStockClient from './JuneStockClient';

export const dynamic = 'force-dynamic';

const JUNE_SELECT_COLS =
  'id, name, name_th, price, stock, mark_location, mark_fb, mark_tt, mark_ig, mark_shopee2, mark_thaimart, mark_nexgen, mark_ennxo, images, shopee_images, description, description_th, name_shopee, updated_at';

export default async function AdminJuneStockPage() {
  const admin = createAdminClient();

  const { data: allProducts, error: hasError } = await fetchAllRows((from, to) =>
    admin
      .from('june_products')
      .select(JUNE_SELECT_COLS)
      .order('id', { ascending: false })
      .range(from, to)
  );

  if (hasError) {
    if ((hasError as any).code === '42P01') {
      return (
        <div className="container" style={{ padding: '40px 20px', textAlign: 'center' }}>
          <h2 className="serif">June Products Table Not Found</h2>
          <p>Please run the database migration script first.</p>
        </div>
      );
    }
    const isEgress = (hasError as any).status === 402 || (hasError as any).message?.includes('exceed_egress_quota');
    return (
      <div className="container" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <div style={{ background: '#FEE2E2', border: '1px solid #EF4444', color: '#991B1B', padding: 24, borderRadius: 12, maxWidth: 640, margin: '20px auto', textAlign: 'left' }}>
          <h2 style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
            ⚠️ ไม่สามารถโหลดสต็อก June ได้ (Database Error)
          </h2>
          <p style={{ fontSize: 14, margin: '8px 0', lineHeight: 1.5 }}>
            {(hasError as any).message || 'เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล'}
          </p>
          {isEgress && (
            <div style={{ marginTop: 12, padding: 12, background: '#FEF2F2', borderRadius: 8, border: '1px solid #FCA5A5', fontSize: 13, color: '#7F1D1D' }}>
              <strong>สาเหตุหลัก:</strong> โปรเจกต์ Supabase ติดจำกัด <strong>Egress Quota (HTTP 402 Payment Required)</strong>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#f9f9f9', minHeight: '100vh', paddingBottom: '60px' }}>
      <JuneStockClient initialProducts={allProducts} isStaffRoute={false} />
    </div>
  );
}
