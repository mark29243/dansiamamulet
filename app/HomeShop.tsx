'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import Link from '@/components/LocalLink';
import ProductCard from '@/components/ProductCard';
import QuickView from '@/components/QuickView';
import { useLang } from '@/components/LangProvider';
import { getDict, getCatName, CAT_SLUG } from '@/lib/i18n';
import { useCurrency } from '@/components/CurrencyProvider';
import { IcoSearch, IcoFilter } from '@/components/icons';
import { createClient } from '@/lib/supabase/client';
import { toSlimProduct } from '@/lib/shop-data';
import type { Product } from '@/lib/types';
import type { CategoryMeta } from '@/lib/category-meta';
import { VIRTUES, filterProductsByVirtue, type VirtueInfo } from '@/lib/virtues';

const DESKTOP_PER_PAGE = 20;
const MOBILE_PER_PAGE = 20;

let fullCatalogPromise: Promise<Product[]> | null = null;

async function loadFullCatalogFromSupabase(): Promise<Product[]> {
  if (fullCatalogPromise) return fullCatalogPromise;
  fullCatalogPromise = (async () => {
    const supabase = createClient();
    const pageSize = 1000;
    const all: Product[] = [];
    for (let from = 0; ; from += pageSize) {
      const { data, error } = await supabase
        .from('products')
        .select('id, slug, name, name_th, name_zh, category, price, sale_price, stock, images, is_featured, created_at')
        .eq('published', true)
        .order('stock', { ascending: false })
        .order('id', { ascending: true })
        .range(from, from + pageSize - 1);
      if (error) throw error;
      const rows = (data ?? []) as Partial<Product>[];
      for (const row of rows) {
        all.push(toSlimProduct(row));
      }
      if (rows.length < pageSize) break;
    }
    return all;
  })().catch((err) => {
    fullCatalogPromise = null;
    throw err;
  });
  return fullCatalogPromise;
}

export default function HomeShop({
  products,
  defaultCategory,
  currentSlug,
  virtueInfo,
  preFilteredByVirtue = false,
  initialTotalCount,
  initialCategoryCounts,
  initialMaxPrice,
  virtueProductIds,
  initialPage = 1,
  categoryInfo,
  isMainHeading = false,
}: {
  products: Product[];
  defaultCategory?: string;
  currentSlug?: string;
  virtueInfo?: VirtueInfo;
  preFilteredByVirtue?: boolean;
  initialTotalCount?: number;
  initialCategoryCounts?: Record<string, number>;
  initialMaxPrice?: number;
  virtueProductIds?: number[];
  /** Listing page rendered by the server; `products` holds only that page. */
  initialPage?: number;
  categoryInfo?: CategoryMeta;
  /** True when the shop title is the page's H1 (not on the home page, which has its own). */
  isMainHeading?: boolean;
}) {
  const { lang } = useLang();
  const { rates } = useCurrency();
  const currencySymbol = lang === 'th' ? '฿' : lang === 'zh' ? '¥' : '$';
  const currencyRate = lang === 'th' ? 1 : lang === 'zh' ? (rates['CNY'] ?? 0.20) : (rates['USD'] ?? 0.028);
  const t = getDict(lang);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'instock'>('all');
  const [sort, setSort] = useState<'default' | 'price-asc' | 'price-desc' | 'name' | 'newest'>('default');
  const [page, setPage] = useState(initialPage);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    // addEventListener on MediaQueryList requires Safari 14+ / iOS 14+
    // fallback to deprecated addListener for older iOS Safari
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    } else {
      (mq as any).addListener(handler);
      return () => (mq as any).removeListener(handler);
    }
  }, []);
  const PER_PAGE = isMobile ? MOBILE_PER_PAGE : DESKTOP_PER_PAGE;

  const CAT_ORDER = ['พระสมเด็จ', 'พระนางพญา', 'พระปิดตา', 'พระนาคปรก', 'พระกริ่ง', 'พระผง', 'พระรอด', 'เหรียญ', 'เหรียญพระ', 'รูปหล่อ', 'เครื่องราง', 'พระพิฆเนศ', 'หลวงพ่อทวด', 'หลวงปู่โต พรหมรังสี', 'หลวงพ่อคูณ', 'หลวงพ่อเงิน', 'พระเกจิอาจารย์'];

  const [fullCatalog, setFullCatalog] = useState<Product[] | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(false);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    if (initialCategoryCounts && !fullCatalog) {
      for (const [k, v] of Object.entries(initialCategoryCounts)) {
        counts.set(k, v);
      }
    } else {
      const source = fullCatalog ?? products;
      source.forEach((p) => {
        p.category.split(',').forEach((c) => {
          const cat = c.trim();
          if (cat) counts.set(cat, (counts.get(cat) || 0) + 1);
        });
      });
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => {
        const ia = CAT_ORDER.indexOf(a.name);
        const ib = CAT_ORDER.indexOf(b.name);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
  }, [products, fullCatalog, initialCategoryCounts]);

  const [selectedCats, setSelectedCats] = useState<string[]>(defaultCategory ? [defaultCategory] : []);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, Infinity]);

  // Read optional ?category=... on client so / and /shop remain static ISR-cached
  useEffect(() => {
    if (defaultCategory || virtueInfo || typeof window === 'undefined') return;
    const cat = new URLSearchParams(window.location.search).get('category');
    if (cat) {
      const cats = cat.split(',').map((c) => c.trim()).filter(Boolean);
      if (cats.length > 0) setSelectedCats(cats);
    }
  }, [defaultCategory, virtueInfo]);

  // Reset price range when language changes to prevent currency mismatch
  useEffect(() => {
    setPriceRange([0, Infinity]);
  }, [lang]);
  const [searchResults, setSearchResults] = useState<Product[] | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const hasMoreThanInitial = (initialTotalCount ?? products.length) > products.length;
  const isDefaultFilters =
    !search.trim() &&
    sort === 'default' &&
    filter === 'all' &&
    priceRange[0] === 0 &&
    priceRange[1] === Infinity &&
    (defaultCategory
      ? selectedCats.length === 1 && selectedCats[0] === defaultCategory
      : selectedCats.length === 0);
  const isDefaultInitialView = isDefaultFilters && page === initialPage;
  // The server already sent exactly this page, so there is nothing to slice or load.
  const isServerPage = isDefaultInitialView && !fullCatalog;

  useEffect(() => {
    if (isDefaultInitialView || !hasMoreThanInitial || fullCatalog) return;
    let cancelled = false;
    setCatalogLoading(true);
    loadFullCatalogFromSupabase()
      .then((rows) => {
        if (!cancelled) setFullCatalog(rows);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setCatalogLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isDefaultInitialView, hasMoreThanInitial, fullCatalog]);

  const maxPrice = useMemo(() => {
    if (!fullCatalog && initialMaxPrice !== undefined) return initialMaxPrice;
    const base = fullCatalog ?? products;
    const src = defaultCategory
      ? base.filter((p) => p.category.split(',').map((c) => c.trim()).includes(defaultCategory))
      : base;
    if (!src.length) return 0;
    return Math.max(...src.map((p) => p.sale_price ?? p.price)) / 100;
  }, [products, fullCatalog, initialMaxPrice, defaultCategory]);

  // Fetch search results from API when search term changes
  useEffect(() => {
    clearTimeout(debounceRef.current);
    const trimmed = search.trim();
    if (!trimmed) {
      setSearchResults(null);
      setSearchLoading(false);
      return;
    }
    const ctrl = new AbortController();
    setSearchLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}&limit=100`, { signal: ctrl.signal });
        const data = await res.json();
        if (!ctrl.signal.aborted) {
          setSearchResults((data.results ?? []) as Product[]);
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError' && !ctrl.signal.aborted) {
          setSearchResults([]);
        }
      } finally {
        if (!ctrl.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }, 400);
    return () => {
      clearTimeout(debounceRef.current);
      ctrl.abort();
    };
  }, [search]);

  const virtueIdSet = useMemo(
    () => (virtueProductIds ? new Set(virtueProductIds) : null),
    [virtueProductIds]
  );

  const filtered = useMemo(() => {
    // Use API search results when searching, otherwise full lazy-loaded catalog (or initial SSR slice)
    let r = search.trim() ? (searchResults ?? []) : [...(fullCatalog ?? products)];

    if (virtueInfo && (!preFilteredByVirtue || search.trim() || fullCatalog)) {
      if (virtueIdSet) {
        r = r.filter((p) => virtueIdSet.has(p.id));
      } else {
        r = filterProductsByVirtue(r, virtueInfo.slug);
      }
    }

    if (filter === 'instock') r = r.filter((p) => p.stock > 0);
    if (selectedCats.length > 0) r = r.filter((p) => {
      const cats = p.category.split(',').map((c) => c.trim());
      return selectedCats.some((sc) => cats.includes(sc));
    });
    r = r.filter((p) => {
      const priceBaht = (p.sale_price ?? p.price) / 100;
      const localPrice = priceBaht * currencyRate;
      return localPrice >= priceRange[0] && localPrice <= priceRange[1];
    });
    if (sort === 'price-asc') r.sort((a, b) => (a.sale_price ?? a.price) - (b.sale_price ?? b.price));
    else if (sort === 'price-desc') r.sort((a, b) => (b.sale_price ?? b.price) - (a.sale_price ?? a.price));
    else if (sort === 'name') {
      const getName = (p: Product) => (lang === 'th' ? (p.name_th || p.name) : lang === 'zh' ? (p.name_zh || p.name) : p.name);
      const locale = lang === 'th' ? 'th' : lang === 'zh' ? 'zh' : 'en';
      r.sort((a, b) => getName(a).localeCompare(getName(b), locale));
    }
    else if (sort === 'newest') {
      r.sort((a, b) => {
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
        const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
        return tb !== ta ? tb - ta : b.id - a.id;
      });
    }
    return r;
  }, [products, fullCatalog, searchResults, search, filter, selectedCats, priceRange, sort, virtueInfo, preFilteredByVirtue, virtueIdSet, currencyRate, lang]);

  // Filtering starts again at page 1; clearing the filters returns to the page in the URL.
  useEffect(() => { setPage(isDefaultFilters ? initialPage : 1); }, [isDefaultFilters, initialPage, search, filter, selectedCats, priceRange, sort, virtueInfo]);

  const displayTotal =
    isServerPage
      ? (initialTotalCount ?? filtered.length)
      : !fullCatalog && catalogLoading && initialTotalCount !== undefined
        ? initialTotalCount
        : filtered.length;
  const sidebarTotalProducts = fullCatalog?.length ?? initialTotalCount ?? products.length;

  const pages = Math.max(1, Math.ceil(displayTotal / PER_PAGE));
  const maxPageForLoaded = isServerPage ? pages : filtered.length > 0 ? Math.max(1, Math.ceil(filtered.length / PER_PAGE)) : 1;
  const effectivePage = !fullCatalog && catalogLoading ? page : Math.min(page, Math.min(pages, maxPageForLoaded));
  const start = (effectivePage - 1) * PER_PAGE;
  const pageItems = isServerPage ? filtered : filtered.slice(start, start + PER_PAGE);

  const basePath = currentSlug ? `/shop/${currentSlug}` : '/shop';
  const goTo = (n: number) =>
    isDefaultFilters
      ? { href: n === 1 ? basePath : `${basePath}/page/${n}` }
      : { onClick: () => { setPage(n); window.scrollTo({ top: 300, behavior: 'smooth' }); } };

  useEffect(() => {
    if (!catalogLoading && page > maxPageForLoaded && filtered.length > 0) {
      setPage(maxPageForLoaded);
    }
  }, [page, maxPageForLoaded, filtered.length, catalogLoading]);

  const extraSelectedCats = defaultCategory ? selectedCats.filter((c) => c !== defaultCategory) : selectedCats;
  const hasActiveFilters = Boolean(search || filter !== 'all' || extraSelectedCats.length > 0 || priceRange[1] !== Infinity);

  function clearAllFilters() {
    setSearch('');
    setFilter('all');
    setSelectedCats(defaultCategory ? [defaultCategory] : []);
    setPriceRange([0, Infinity]);
    setSort('default');
  }

  function toggleCat(cat: string) {
    if (defaultCategory && cat === defaultCategory) return;
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  const Heading = categoryInfo || isMainHeading ? 'h1' : 'h2';
  const titleClass = lang === 'th' ? 'thai' : lang === 'zh' ? 'zh' : 'serif';

  return (
    <section id="shop" style={{ paddingBottom: 80 }}>
      {/* Header */}
      {virtueInfo ? (
        <div style={{ maxWidth: 840, margin: '0 auto', textAlign: 'center', padding: '48px 24px 24px' }}>
          <div className="serif" style={{ fontSize: 11, letterSpacing: 5, color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 12 }}>
            ✦ SACRED VIRTUE & INTENTION · ตามพุทธคุณ ✦
          </div>
          <div style={{ fontSize: 36, marginBottom: 8 }}>{virtueInfo.icon}</div>
          <h1 className={titleClass} style={{ fontSize: 32, fontWeight: 600, color: 'var(--text)', marginBottom: 12 }}>
            {lang === 'th' ? virtueInfo.th : lang === 'zh' ? virtueInfo.zh : virtueInfo.en}
          </h1>
          <div style={{
            display: 'inline-block',
            padding: '5px 16px',
            borderRadius: 999,
            background: 'rgba(201, 168, 76, 0.12)',
            border: '1px solid rgba(201, 168, 76, 0.4)',
            color: 'var(--gold-dark)',
            fontSize: 12,
            fontWeight: 500,
            marginBottom: 16
          }}>
            {lang === 'th' ? virtueInfo.badge_th : lang === 'zh' ? virtueInfo.badge_zh : virtueInfo.badge_en}
          </div>
          <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.8, maxWidth: 720, margin: '0 auto 16px' }}>
            {lang === 'th' ? virtueInfo.desc_th : lang === 'zh' ? virtueInfo.desc_zh : virtueInfo.desc_en}
          </p>
          <div style={{ marginTop: 8, fontSize: 13, color: 'var(--text-faint)' }}>
            {displayTotal} {t.shop.results}
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '56px 24px 24px' }}>
          <div className="serif" style={{ fontSize: 10, letterSpacing: 5, color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 10 }}>
            ✦ COLLECTION ✦
          </div>
          <Heading className={titleClass} style={{ fontSize: 32, fontWeight: lang === 'en' ? 300 : 600, color: 'var(--text)', fontStyle: lang === 'en' ? 'italic' : 'normal' }}>
            {categoryInfo ? categoryInfo[lang] : t.shop.title}
          </Heading>
          {categoryInfo && (
            <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.8, maxWidth: 720, margin: '14px auto 0' }}>
              {lang === 'th' ? categoryInfo.desc_th : lang === 'zh' ? categoryInfo.desc_zh : categoryInfo.desc_en}
            </p>
          )}
          <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-muted)' }}>
            {displayTotal} {t.shop.results}
          </div>
        </div>
      )}

      {/* Quick Virtue Navigation Bar */}
      <div className="container" style={{ marginBottom: 28, padding: '0 24px', width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
        <div style={{
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
          paddingBottom: 6,
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
          justifyContent: isMobile ? 'flex-start' : 'center',
          flexWrap: isMobile ? 'nowrap' : 'wrap',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
        }}>
          <Link
            href="/shop"
            prefetch={false}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              borderRadius: 999,
              textDecoration: 'none',
              fontSize: 13,
              whiteSpace: 'nowrap',
              background: !currentSlug ? 'var(--gold)' : 'var(--glass)',
              backdropFilter: 'var(--glass-blur)',
              WebkitBackdropFilter: 'var(--glass-blur)',
              color: !currentSlug ? 'var(--deep)' : 'var(--text)',
              fontWeight: !currentSlug ? 600 : 400,
              border: '1px solid ' + (!currentSlug ? 'var(--gold)' : 'var(--glass-border)'),
              boxShadow: !currentSlug ? '0 2px 8px rgba(201, 168, 76, 0.3)' : 'none',
            }}
          >
            <span>✦</span>
            <span>{lang === 'th' ? 'พระเครื่องทั้งหมด' : lang === 'zh' ? '全部圣物' : 'All Amulets'}</span>
          </Link>
          {Object.values(VIRTUES).map((v) => {
            const isActive = currentSlug === v.slug;
            return (
              <Link
                key={v.slug}
                href={`/shop/${v.slug}`}
                prefetch={false}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 16px',
                  borderRadius: 999,
                  textDecoration: 'none',
                  fontSize: 13,
                  whiteSpace: 'nowrap',
                  background: isActive ? 'var(--gold)' : 'var(--glass)',
                  backdropFilter: 'var(--glass-blur)',
                  WebkitBackdropFilter: 'var(--glass-blur)',
                  color: isActive ? 'var(--deep)' : 'var(--text)',
                  fontWeight: isActive ? 600 : 400,
                  border: '1px solid ' + (isActive ? 'var(--gold)' : 'var(--glass-border)'),
                  boxShadow: isActive ? '0 2px 8px rgba(201, 168, 76, 0.3)' : 'none',
                }}
              >
                <span>{v.icon}</span>
                <span>{lang === 'th' ? v.th : lang === 'zh' ? v.zh : v.en}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="container" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 32 }} data-grid="shop">
        {/* Sidebar (desktop) */}
        <aside className="hide-mobile" style={{ position: 'sticky', top: 140, alignSelf: 'start', maxHeight: 'calc(100vh - 160px)', overflowY: 'auto', background: 'var(--glass)', backdropFilter: 'var(--glass-blur)', WebkitBackdropFilter: 'var(--glass-blur)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-lg)', padding: 20 }}>
          <FilterPanel
            t={t} lang={lang} categories={categories}
            selectedCats={selectedCats} toggleCat={toggleCat}
            filter={filter} setFilter={setFilter}
            priceRange={priceRange} setPriceRange={setPriceRange}
            maxPrice={maxPrice}
            currencySymbol={currencySymbol}
            currencyRate={currencyRate}
            hasActiveFilters={!!hasActiveFilters}
            clearAll={clearAllFilters}
            currentSlug={currentSlug}
            totalProducts={sidebarTotalProducts}
          />
        </aside>

        {/* Main content */}
        <div>
          {/* Top toolbar */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', background: 'var(--glass)', backdropFilter: 'var(--glass-blur)', WebkitBackdropFilter: 'var(--glass-blur)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-lg)', padding: '10px 14px' }}>
            <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
              <input
                className="input"
                placeholder={t.shop.search}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: 38, paddingRight: search ? 38 : 14 }}
                aria-label={t.shop.search}
              />
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-faint)', display: 'flex' }}>
                {searchLoading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : <IcoSearch size={16} />}
              </span>
              {search && (
                <button
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 18, padding: 4 }}
                >
                  ×
                </button>
              )}
            </div>

            <button
              onClick={() => setMobileFilterOpen(true)}
              className="serif show-mobile-only"
              style={{
                background: 'transparent',
                border: '1px solid var(--cream-dark)',
                padding: '11px 16px',
                fontSize: 12,
                letterSpacing: 1,
                borderRadius: 'var(--radius)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
              }}
            >
              <IcoFilter size={14} /> {t.shop.filterBy}
              {(extraSelectedCats.length > 0 || filter !== 'all') && (
                <span style={{ background: 'var(--gold)', color: 'var(--deep)', borderRadius: 999, padding: '0 7px', fontSize: 10, fontWeight: 600 }}>
                  {extraSelectedCats.length + (filter !== 'all' ? 1 : 0)}
                </span>
              )}
            </button>

            <select
              className="input"
              style={{ width: 'auto', cursor: 'pointer', paddingRight: 32 }}
              value={sort}
              onChange={(e) => setSort(e.target.value as any)}
              aria-label={t.shop.sortBy}
            >
              <option value="default">{t.shop.sortBy}: {t.shop.sortDefault}</option>
              <option value="newest">{lang === 'th' ? 'สินค้าล่าสุด' : lang === 'zh' ? '最新商品' : 'Newest First'}</option>
              <option value="price-asc">{t.shop.sortPriceLow}</option>
              <option value="price-desc">{t.shop.sortPriceHigh}</option>
              <option value="name">{t.shop.sortName}</option>
            </select>
          </div>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
              {extraSelectedCats.map((c) => (
                <Chip key={c} onRemove={() => toggleCat(c)}>{getCatName(c, lang)}</Chip>
              ))}
              {filter === 'instock' && <Chip onRemove={() => setFilter('all')}>{t.shop.instock}</Chip>}
              {search && <Chip onRemove={() => setSearch('')}>"{search}"</Chip>}
              <button onClick={clearAllFilters} className="btn-text" style={{ padding: '4px 8px', fontSize: 12 }}>
                {t.shop.clearFilters}
              </button>
            </div>
          )}

          {/* Results */}
          {((catalogLoading && pageItems.length === 0) || searchLoading || (Boolean(search.trim()) && searchResults === null)) ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }} data-grid='products'>
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 300, borderRadius: 'var(--radius-lg)' }} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state animate-fade-in">
              <div className="icon" style={{ display: 'flex', justifyContent: 'center', color: 'var(--gold)' }}><IcoSearch size={56} /></div>
              <h3 className="serif" style={{ fontSize: 20, marginBottom: 8, color: 'var(--text)' }}>
                {t.shop.noResults}
              </h3>
              <p style={{ fontSize: 13, marginBottom: 16 }}>
                {lang === 'th' ? 'ลองปรับการค้นหาหรือล้างตัวกรอง' : lang === 'zh' ? '尝试调整搜索或清除筛选条件' : 'Try adjusting your search or clearing filters'}
              </p>
              <button onClick={clearAllFilters} className="btn-outline">{t.shop.clearFilters}</button>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }} data-grid='products'>
                {pageItems.map((p) => (
                  <ProductCard key={p.id} p={p} onQuickView={setQuickView} />
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <nav aria-label="Pagination" style={{ display: 'flex', justifyContent: 'center', gap: 6, paddingTop: 40, flexWrap: 'wrap', alignItems: 'center' }}>
                  <PageBtn disabled={effectivePage === 1} {...goTo(effectivePage - 1)} aria-label="Previous page">‹</PageBtn>
                  {Array.from({ length: pages }).map((_, i) => {
                    // Show first, last, current and neighbors
                    if (pages > 7 && i !== 0 && i !== pages - 1 && Math.abs(i + 1 - effectivePage) > 1) {
                      if (i + 1 === effectivePage - 2 || i + 1 === effectivePage + 2) return <span key={i} style={{ padding: '0 4px', color: 'var(--text-faint)' }}>…</span>;
                      return null;
                    }
                    return (
                      <PageBtn key={i} active={i + 1 === effectivePage} {...goTo(i + 1)}>
                        {i + 1}
                      </PageBtn>
                    );
                  })}
                  <PageBtn disabled={effectivePage === pages} {...goTo(effectivePage + 1)} aria-label="Next page">›</PageBtn>
                </nav>
              )}

              <div className="serif" style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', marginTop: 16 }}>
                {t.shop.showing} {start + 1}–{Math.min(start + PER_PAGE, displayTotal)} {t.shop.of} {displayTotal}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFilterOpen && (
        <>
          <div
            className="drawer-overlay open"
            onClick={() => setMobileFilterOpen(false)}
            style={{ zIndex: 998 }}
          />
          <aside
            className="drawer open"
            style={{ background: 'var(--cream)', color: 'var(--text)', overflowY: 'auto' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid var(--cream-dark)' }}>
              <h3 className="serif" style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>{t.shop.filterBy}</h3>
              <button onClick={() => setMobileFilterOpen(false)} aria-label="Close" style={{ background: 'transparent', border: 'none', fontSize: 24, color: 'var(--text)' }}>×</button>
            </div>
            <FilterPanel
              t={t} lang={lang} categories={categories}
              selectedCats={selectedCats} toggleCat={toggleCat}
              filter={filter} setFilter={setFilter}
              priceRange={priceRange} setPriceRange={setPriceRange}
              maxPrice={maxPrice}
              currencySymbol={currencySymbol}
              currencyRate={currencyRate}
              hasActiveFilters={!!hasActiveFilters}
              clearAll={clearAllFilters}
              currentSlug={currentSlug}
              totalProducts={sidebarTotalProducts}
            />
            <button
              onClick={() => setMobileFilterOpen(false)}
              className="btn-gold"
              style={{ marginTop: 20, width: '100%' }}
            >
              {lang === 'th' ? `แสดง ${displayTotal} รายการ` : lang === 'zh' ? `显示 ${displayTotal} 件` : `Show ${displayTotal} results`}
            </button>
          </aside>
        </>
      )}

      {/* Quick view modal */}
      <QuickView product={quickView} onClose={() => setQuickView(null)} />

      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 900px) {
          [data-grid="shop"] { grid-template-columns: minmax(0, 1fr) !important; }
        }
        @media (max-width: 640px) {
          [data-grid="products"] { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 10px !important; }
        }
      ` }} />
    </section>
  );
}

function FilterPanel({
  t, lang, categories, selectedCats, toggleCat, filter, setFilter,
  priceRange, setPriceRange, maxPrice, hasActiveFilters, clearAll,
  currentSlug, totalProducts, currencySymbol = '฿', currencyRate = 1,
}: any) {
  const counts = new Map<string, number>(categories.map((c: any) => [c.name, c.count]));
  const localMax = Math.ceil(maxPrice * currencyRate);

  return (
    <>
      {/* By Virtue / Intention */}
      <div style={{ marginBottom: 22 }}>
        <h4 className="serif" style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: 'var(--gold-dark)', marginBottom: 10 }}>
          {lang === 'th' ? '✦ ตามพุทธคุณ' : lang === 'zh' ? '✦ 功效意愿' : '✦ BY VIRTUE'}
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {Object.values(VIRTUES).map((v) => {
            const isActive = currentSlug === v.slug;
            return (
              <Link
                key={v.slug}
                href={`/shop/${v.slug}`}
                prefetch={false}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 8px',
                  borderRadius: 6,
                  textDecoration: 'none',
                  fontSize: 13,
                  background: isActive ? 'var(--gold-faint, #F4EFE5)' : 'transparent',
                  color: isActive ? 'var(--gold-dark)' : 'var(--text-muted)',
                  fontWeight: isActive ? 600 : 400,
                  borderLeft: isActive ? '3px solid var(--gold)' : '3px solid transparent',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ fontSize: 14 }}>{v.icon}</span>
                <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {lang === 'th' ? v.th : lang === 'zh' ? v.zh : v.en}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div style={{ marginBottom: 20, paddingTop: 16, borderTop: '1px solid var(--cream-dark)' }}>
        <h4 className="serif" style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: 'var(--gold-dark)', marginBottom: 10 }}>
          {t.shop.category}
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Link href="/shop" prefetch={false} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '6px 8px', borderRadius: 6, textDecoration: 'none', fontSize: 13,
            background: !currentSlug ? 'var(--gold-faint, #F4EFE5)' : 'transparent',
            color: !currentSlug ? 'var(--gold-dark)' : 'var(--text-muted)',
            fontWeight: !currentSlug ? 600 : 400,
          }}>
            <span>{lang === 'th' ? 'ทั้งหมด' : lang === 'zh' ? '全部' : 'All'}</span>
            {!currentSlug && <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>{totalProducts}</span>}
          </Link>
          {Object.entries(CAT_SLUG).map(([nameTh, slug]) => {
            const count = counts.get(nameTh);
            const isActive = currentSlug === slug;
            return (
              <Link key={slug} href={`/shop/${slug}`} prefetch={false} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '6px 8px', borderRadius: 6, textDecoration: 'none', fontSize: 13,
                background: isActive ? 'var(--gold-faint, #F4EFE5)' : 'transparent',
                color: isActive ? 'var(--gold-dark)' : 'var(--text-muted)',
                fontWeight: isActive ? 600 : 400,
              }}>
                <span>{getCatName(nameTh, lang)}</span>
                {count !== undefined && <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>{count}</span>}
              </Link>
            );
          })}
        </div>
      </div>

      <div style={{ marginBottom: 20, paddingTop: 16, borderTop: '1px solid var(--cream-dark)' }}>
        <label style={checkboxLabelStyle}>
          <input
            type="checkbox"
            checked={filter === 'instock'}
            onChange={(e) => setFilter(e.target.checked ? 'instock' : 'all')}
            style={checkboxStyle}
          />
          {t.shop.instock}
        </label>
      </div>

      <div>
        <h4 className="serif" style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: 'var(--gold-dark)', marginBottom: 12 }}>
          {lang === 'th' ? `ราคา (${currencySymbol})` : lang === 'zh' ? `价格 (${currencySymbol})` : `Price (${currencySymbol})`}
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <input
            type="number"
            placeholder="Min"
            className="input"
            style={{ fontSize: 13, padding: 8 }}
            value={priceRange[0] || ''}
            onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
            min={0}
          />
          <input
            type="number"
            placeholder="Max"
            className="input"
            style={{ fontSize: 13, padding: 8 }}
            value={priceRange[1] === Infinity ? '' : priceRange[1]}
            onChange={(e) => setPriceRange([priceRange[0], e.target.value ? parseInt(e.target.value) : Infinity])}
            min={0}
          />
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 6 }}>
          {lang === 'th'
            ? `สูงสุด: ${currencySymbol}${localMax.toLocaleString()}`
            : lang === 'zh'
            ? `最高: ${currencySymbol}${localMax.toLocaleString()}`
            : `Max: ${currencySymbol}${localMax.toLocaleString()}`}
        </div>
      </div>
    </>
  );
}

const checkboxLabelStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '6px 0',
  fontSize: 13,
  cursor: 'pointer',
  color: 'var(--text)',
};
const checkboxStyle: React.CSSProperties = {
  width: 16,
  height: 16,
  accentColor: 'var(--gold-dark)',
  cursor: 'pointer',
};

function Chip({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: 'var(--cream-dark)',
        padding: '5px 8px 5px 12px',
        fontSize: 12,
        borderRadius: 100,
        color: 'var(--text)',
      }}
    >
      {children}
      <button
        onClick={onRemove}
        aria-label="Remove filter"
        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 16, padding: '0 4px', lineHeight: 1, display: 'flex' }}
      >
        ×
      </button>
    </span>
  );
}

function PageBtn({ active, href, onClick, disabled, children, ...rest }: any) {
  const style: React.CSSProperties = {
    display: 'inline-block',
    textAlign: 'center',
    textDecoration: 'none',
    background: active ? 'var(--gold)' : 'transparent',
    border: '1px solid ' + (active ? 'var(--gold)' : 'var(--cream-dark)'),
    color: active ? 'var(--deep)' : disabled ? 'var(--text-faint)' : 'var(--text-muted)',
    padding: '8px 14px',
    fontSize: 13,
    minWidth: 36,
    borderRadius: 'var(--radius)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    fontWeight: active ? 600 : 400,
  };
  const current = active ? 'page' : undefined;
  // Real links let search engines (and "open in new tab") reach every page.
  if (href && !disabled) {
    return <Link href={href} prefetch={false} className="serif" style={style} aria-current={current} {...rest}>{children}</Link>;
  }
  return (
    <button onClick={onClick} disabled={disabled} className="serif" style={style} aria-current={current} {...rest}>
      {children}
    </button>
  );
}
