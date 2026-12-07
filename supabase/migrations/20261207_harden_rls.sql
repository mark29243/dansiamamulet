-- Security hardening migration: lock down overly permissive / missing RLS policies.
-- Safe to run repeatedly in Supabase SQL Editor (Dashboard -> SQL Editor).

ALTER TABLE IF EXISTS public.shopee_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.june_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.label_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.wishlist_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.processed_webhook_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "shopee_products_all" ON public.shopee_products;
DROP POLICY IF EXISTS "shopee_products_admin" ON public.shopee_products;
CREATE POLICY "shopee_products_admin" ON public.shopee_products
  FOR ALL USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "june_products_all" ON public.june_products;
DROP POLICY IF EXISTS "june_products_admin" ON public.june_products;
CREATE POLICY "june_products_admin" ON public.june_products
  FOR ALL USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "label_contacts_admin" ON public.label_contacts;
CREATE POLICY "label_contacts_admin" ON public.label_contacts
  FOR ALL USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "wishlist_events_admin" ON public.wishlist_events;
CREATE POLICY "wishlist_events_admin" ON public.wishlist_events
  FOR ALL USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "processed_webhook_events_admin" ON public.processed_webhook_events;
CREATE POLICY "processed_webhook_events_admin" ON public.processed_webhook_events
  FOR ALL USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));
