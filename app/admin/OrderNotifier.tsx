'use client';

import { useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';

const ACTIVE_ORDER_STATUSES = ['pending', 'pending_alipay', 'pending_review', 'paid'];
const CHIME_STATUSES = new Set(['paid', 'pending_review']);

function playNotificationSound() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.type = 'sine';
    gain.gain.value = 0.15;
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.stop(ctx.currentTime + 0.5);
    setTimeout(() => {
      try {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.frequency.value = 1175;
        osc2.type = 'sine';
        gain2.gain.value = 0.15;
        osc2.start();
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
        osc2.stop(ctx.currentTime + 1);
      } catch {}
    }, 200);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1500);
  } catch {}
}

export default function OrderNotifier({ onNewOrders }: { onNewOrders: (count: number) => void }) {
  const countRef = useRef(0);

  useEffect(() => {
    let cleanup: (() => void) | null = null;
    const supabase = createClient();

    async function refreshCount() {
      const { count } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .in('status', ACTIVE_ORDER_STATUSES);
      countRef.current = count ?? 0;
      onNewOrders(countRef.current);
    }

    async function init() {
      try {
        await refreshCount();

        const channel = supabase
          .channel('order-notify')
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
            refreshCount().catch(() => {});
            const newStatus = (payload.new as any)?.status;
            if (CHIME_STATUSES.has(newStatus)) {
              playNotificationSound();
            }
          })
          .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, (payload) => {
            refreshCount().catch(() => {});
            const oldStatus = (payload.old as any)?.status;
            const newStatus = (payload.new as any)?.status;
            if (oldStatus !== newStatus && CHIME_STATUSES.has(newStatus)) {
              playNotificationSound();
            }
          })
          .subscribe();

        cleanup = () => {
          supabase.removeChannel(channel);
        };
      } catch {}
    }

    init();
    return () => { cleanup?.(); };
  }, [onNewOrders]);

  return null;
}
