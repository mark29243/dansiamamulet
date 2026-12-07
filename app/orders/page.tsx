import { createClient, createAdminClient } from '@/lib/supabase/server';
import { escapeIlike } from '@/lib/order-query';
import type { Order } from '@/lib/types';
import OrdersClient from './OrdersClient';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return <OrdersClient orders={null} userEmail={null} />;

  const admin = createAdminClient();
  const { data: userOrders } = await admin
    .from('orders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  let mergedOrders = (userOrders ?? []) as Order[];
  const cleanEmail = user.email?.toLowerCase().trim();
  if (cleanEmail && user.email_confirmed_at) {
    const { data: guestOrders } = await admin
      .from('orders')
      .select('*')
      .is('user_id', null)
      .ilike('customer_email', escapeIlike(cleanEmail))
      .order('created_at', { ascending: false });

    if (guestOrders && guestOrders.length > 0) {
      const seen = new Set(mergedOrders.map((o) => o.id));
      for (const go of guestOrders as Order[]) {
        if (!seen.has(go.id)) {
          seen.add(go.id);
          mergedOrders.push(go);
        }
      }
      mergedOrders.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
  }

  let reviewedOrderIds: string[] = [];
  if (mergedOrders.length > 0) {
    const { data: revRows } = await admin
      .from('reviews')
      .select('order_id')
      .in('order_id', mergedOrders.map((o) => o.id));
    reviewedOrderIds = (revRows ?? []).map((r: any) => String(r.order_id));
  }

  return (
    <OrdersClient
      orders={mergedOrders}
      userEmail={user.email ?? null}
      reviewedOrderIds={reviewedOrderIds}
    />
  );
}
