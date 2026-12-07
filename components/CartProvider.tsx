'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react';
import type { CartItem } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import { trackAddToCart } from '@/lib/gtm';

export type LiveCatalogProduct = {
  id: number;
  slug: string;
  price: number;
  sale_price: number | null;
  stock: number;
  images?: string[];
};

type CartCtx = {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (productId: number) => void;
  setQty: (productId: number, qty: number) => void;
  clear: () => void;
  syncCatalog: (products: LiveCatalogProduct[]) => void;
  count: number;
  subtotal: number;
  hydrated: boolean;
};

const CartContext = createContext<CartCtx>({
  items: [],
  add: () => {},
  remove: () => {},
  setQty: () => {},
  clear: () => {},
  syncCatalog: () => {},
  count: 0,
  subtotal: 0,
  hydrated: false,
});

const KEY = 'dansiam_cart';

function clampQty(qty: number, maxStock?: number): number {
  const safe = Math.max(1, Math.floor(qty) || 1);
  if (typeof maxStock === 'number' && maxStock > 0) {
    return Math.min(safe, maxStock);
  }
  return safe;
}

// Helper to merge two item lists by product_id
function mergeItems(local: CartItem[], remote: CartItem[]): CartItem[] {
  const map = new Map<number, CartItem>();
  for (const item of remote) {
    map.set(item.product_id, { ...item, qty: clampQty(item.qty, item.maxStock) });
  }
  for (const item of local) {
    if (map.has(item.product_id)) {
      const existing = map.get(item.product_id)!;
      const maxStock = item.maxStock ?? existing.maxStock;
      map.set(item.product_id, {
        ...existing,
        slug: item.slug ?? existing.slug,
        maxStock,
        qty: clampQty(Math.max(existing.qty, item.qty), maxStock),
      });
    } else {
      map.set(item.product_id, { ...item, qty: clampQty(item.qty, item.maxStock) });
    }
  }
  return Array.from(map.values());
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const userIdRef = useRef<string | null>(null);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const itemsRef = useRef<CartItem[]>([]);
  const clearedRef = useRef(false);

  const persistLocal = (next: CartItem[]) => {
    itemsRef.current = next;
    try {
      if (next.length === 0) {
        localStorage.removeItem(KEY);
      } else {
        localStorage.setItem(KEY, JSON.stringify(next));
      }
    } catch {}
  };

  // Sync with remote DB cart using always-current itemsRef (prevents race with clear() or add())
  const syncWithRemote = useCallback(async (uid: string) => {
    try {
      const supabase = createClient();
      if (clearedRef.current) {
        await supabase.from('carts').upsert({
          user_id: uid,
          items: [],
          updated_at: new Date().toISOString(),
        });
        return;
      }

      const currentLocal = itemsRef.current;
      const { data, error } = await supabase
        .from('carts')
        .select('items')
        .eq('user_id', uid)
        .maybeSingle();

      if (clearedRef.current) return;

      if (!error && data?.items) {
        const remoteItems = (data.items as CartItem[]) || [];
        const merged = mergeItems(itemsRef.current, remoteItems);
        persistLocal(merged);
        setItems(merged);
        if (merged.length > 0 && merged.length !== remoteItems.length) {
          await supabase.from('carts').upsert({
            user_id: uid,
            items: merged,
            updated_at: new Date().toISOString(),
          });
        }
      } else if (currentLocal.length > 0) {
        await supabase.from('carts').upsert({
          user_id: uid,
          items: currentLocal,
          updated_at: new Date().toISOString(),
        });
      }
    } catch (e) {
      console.warn('[Cart] remote sync failed:', e);
    }
  }, []);

  // 1. Initial hydration from localStorage & check auth
  useEffect(() => {
    let localItems: CartItem[] = [];
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) localItems = JSON.parse(saved);
    } catch {}

    if (!clearedRef.current && itemsRef.current.length === 0) {
      itemsRef.current = localItems;
      setItems(localItems);
    }
    setHydrated(true);

    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.id) {
        userIdRef.current = user.id;
        syncWithRemote(user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const newUserId = session?.user?.id ?? null;
      userIdRef.current = newUserId;
      if (newUserId && (event === 'SIGNED_IN' || event === 'USER_UPDATED')) {
        syncWithRemote(newUserId);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [syncWithRemote]);

  // 2. Persist to localStorage and DB whenever items change
  useEffect(() => {
    if (!hydrated) return;

    persistLocal(items);

    if (userIdRef.current) {
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
      const uid = userIdRef.current;
      syncTimeoutRef.current = setTimeout(() => {
        const supabase = createClient();
        supabase
          .from('carts')
          .upsert({
            user_id: uid,
            items,
            updated_at: new Date().toISOString(),
          })
          .then();
      }, 500);
    }
  }, [items, hydrated]);

  const add = useCallback((item: CartItem) => {
    clearedRef.current = false;
    trackAddToCart(item);
    const prev = itemsRef.current;
    const existing = prev.find((i) => i.product_id === item.product_id);
    const maxStock = item.maxStock ?? existing?.maxStock;
    const next = existing
      ? prev.map((i) =>
          i.product_id === item.product_id
            ? {
                ...i,
                slug: item.slug ?? i.slug,
                maxStock,
                price: item.price,
                image: item.image || i.image,
                qty: clampQty(i.qty + item.qty, maxStock),
              }
            : i
        )
      : [...prev, { ...item, qty: clampQty(item.qty, maxStock) }];
    persistLocal(next);
    setItems(next);
  }, []);

  const remove = useCallback((productId: number) => {
    const next = itemsRef.current.filter((i) => i.product_id !== productId);
    persistLocal(next);
    setItems(next);
  }, []);

  const setQty = useCallback((productId: number, qty: number) => {
    if (qty < 1) return remove(productId);
    const next = itemsRef.current.map((i) =>
      i.product_id === productId ? { ...i, qty: clampQty(qty, i.maxStock) } : i
    );
    persistLocal(next);
    setItems(next);
  }, [remove]);

  const syncCatalog = useCallback((liveProducts: LiveCatalogProduct[]) => {
    const map = new Map(liveProducts.map((p) => [p.id, p]));
    let changed = false;
    const next = itemsRef.current.map((item) => {
      const live = map.get(item.product_id);
      if (!live) {
        if (item.maxStock !== 0) {
          changed = true;
          return { ...item, maxStock: 0 };
        }
        return item;
      }
      const livePrice = live.sale_price ?? live.price;
      const liveImage = live.images?.[0] || item.image;
      const liveQty = live.stock > 0 ? Math.min(item.qty, live.stock) : item.qty;
      if (
        item.slug !== live.slug ||
        item.price !== livePrice ||
        item.maxStock !== live.stock ||
        item.qty !== liveQty ||
        item.image !== liveImage
      ) {
        changed = true;
        return {
          ...item,
          slug: live.slug,
          price: livePrice,
          maxStock: live.stock,
          image: liveImage,
          qty: liveQty,
        };
      }
      return item;
    });
    if (changed) {
      persistLocal(next);
      setItems(next);
    }
  }, []);

  const clear = useCallback(() => {
    clearedRef.current = true;
    persistLocal([]);
    setItems([]);
    if (userIdRef.current) {
      const supabase = createClient();
      supabase
        .from('carts')
        .upsert({
          user_id: userIdRef.current,
          items: [],
          updated_at: new Date().toISOString(),
        })
        .then();
    }
  }, []);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{ items, add, remove, setQty, clear, syncCatalog, count, subtotal, hydrated }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

