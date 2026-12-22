import { useEffect, useMemo, useState } from 'react';
import { PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ProductCard } from '../components/product/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import { useStoreData } from '../context/StoreDataContext';
import { useDebounce } from '../hooks/useDebounce';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'rating' | 'newest';

export function ShopPage() {
  const { t, tf, loc } = useLanguage();
  const { products, categories } = useStoreData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get('category') || 'all'
  );
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [featuredOnly, setFeaturedOnly] = useState(
    () => searchParams.get('featured') === 'true'
  );
  const [onSaleOnly, setOnSaleOnly] = useState(
    () => searchParams.get('badge') === 'sale'
  );
  const [newOnly, setNewOnly] = useState(
    () => searchParams.get('badge') === 'new'
  );
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params when navigating from Navbar/Footer links
  useEffect(() => {
    const q = searchParams.get('q');
    const cat = searchParams.get('category');
    const badge = searchParams.get('badge');
    const feat = searchParams.get('featured');
    if (q !== null) setQuery(q);
    if (cat !== null) setSelectedCategory(cat);
    setOnSaleOnly(badge === 'sale');
    setNewOnly(badge === 'new');
    if (feat === 'true') setFeaturedOnly(true);
  }, [searchParams]);

  const debouncedQuery = useDebounce(query, 180);
  const activeProducts = useMemo(
    () => products.filter((p) => p.active),
    [products]
  );

  const filtered = useMemo(() => {
    const term = debouncedQuery.trim().toLowerCase();
    const minVal = minPrice ? Number(minPrice) : 0;
    const maxVal = maxPrice ? Number(maxPrice) : Infinity;

    const categoryObj = categories.find((c) => c.slug === selectedCategory);

    const list = activeProducts.filter((p) => {
      if (categoryObj && p.categoryId !== categoryObj.id) return false;
      if (p.price < minVal || p.price > maxVal) return false;
      if (inStockOnly && p.stock === 0) return false;
      if (featuredOnly && !p.featured) return false;
      if (onSaleOnly && !(p.compareAtPrice && p.compareAtPrice > p.price)) {
        return false;
      }
      if (newOnly && !p.badges.includes('new')) return false;
      if (term) {
        const hay = [
          p.name.en,
          p.name.ar,
          p.shortDescription.en,
          p.shortDescription.ar,
          p.sku,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
        case 'newest':
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        default:
          return Number(b.featured) - Number(a.featured) || b.rating - a.rating;
      }
    });
  }, [
    activeProducts,
    categories,
    debouncedQuery,
    selectedCategory,
    minPrice,
    maxPrice,
    inStockOnly,
    featuredOnly,
    onSaleOnly,
    newOnly,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    selectedCategory !== 'all' ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    inStockOnly ||
    featuredOnly ||
    onSaleOnly ||
    newOnly;

  const clearAll = () => {
    setQuery('');
    setSelectedCategory('all');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setFeaturedOnly(false);
    setOnSaleOnly(false);
    setNewOnly(false);
    setSortBy('featured');
    setSearchParams({});
  };

  const renderFilterContent = () => (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
          {t.shop.categories}
        </h3>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              searchParams.delete('category');
              setSearchParams(searchParams);
            }}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-start text-sm transition ${
              selectedCategory === 'all'
                ? 'bg-ink font-semibold text-alabaster'
                : 'text-ink-soft hover:bg-linen'
            }`}
          >
            <span>{t.shop.allCategories}</span>
            <span className="text-xs opacity-70 tabular-nums">
              {activeProducts.length}
            </span>
          </button>

          {categories.map((cat) => {
            const count = activeProducts.filter(
              (p) => p.categoryId === cat.id
            ).length;
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  searchParams.set('category', cat.slug);
                  setSearchParams(searchParams);
                }}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-start text-sm transition ${
                  active
                    ? 'bg-ink font-semibold text-alabaster'
                    : 'text-ink-soft hover:bg-linen'
                }`}
              >
                <span>{loc(cat.name)}</span>
                <span className="text-xs opacity-70 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price range */}
      <div className="border-t border-sand pt-5">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
          {t.shop.priceRange}
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder={t.shop.minPrice}
            aria-label={t.shop.minPrice}
            className="w-full rounded-xl border border-sand-dark bg-alabaster px-3 py-2 text-sm text-ink placeholder:text-muted-light focus:border-accent focus:outline-none tabular-nums"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t.shop.maxPrice}
            aria-label={t.shop.maxPrice}
            className="w-full rounded-xl border border-sand-dark bg-alabaster px-3 py-2 text-sm text-ink placeholder:text-muted-light focus:border-accent focus:outline-none tabular-nums"
          />
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5 border-t border-sand pt-5">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
          {t.shop.availability}
        </h3>
        {[
          {
            label: t.shop.inStockOnly,
            checked: inStockOnly,
            toggle: () => setInStockOnly((v) => !v),
          },
          {
            label: t.shop.featuredOnly,
            checked: featuredOnly,
            toggle: () => setFeaturedOnly((v) => !v),
          },
          {
            label: t.shop.onSaleOnly,
            checked: onSaleOnly,
            toggle: () => setOnSaleOnly((v) => !v),
          },
          {
            label: t.nav.newArrivals,
            checked: newOnly,
            toggle: () => setNewOnly((v) => !v),
          },
        ].map((item) => (
          <label
            key={item.label}
            className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-soft"
          >
            <input
              type="checkbox"
              checked={item.checked}
              onChange={item.toggle}
              className="h-4 w-4 rounded border-sand-dark accent-accent"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAll}
          className="w-full rounded-full border border-sand-dark bg-surface px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink"
        >
          {t.shop.clearFilters}
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="mb-8 border-b border-sand pb-6">
        <h1 className="font-editorial text-4xl font-semibold text-ink sm:text-5xl">
          {t.shop.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
          {t.shop.subtitle}
        </p>
      </div>

      {/* Category quick rail */}
      <div className="no-scrollbar mb-6 flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
            selectedCategory === 'all'
              ? 'border-ink bg-ink text-alabaster'
              : 'border-sand bg-surface text-ink-soft hover:border-sand-dark'
          }`}
        >
          {t.shop.allCategories}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              selectedCategory === cat.slug
                ? 'border-ink bg-ink text-alabaster'
                : 'border-sand bg-surface text-ink-soft hover:border-sand-dark'
            }`}
          >
            {loc(cat.name)}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-sand bg-surface p-5">
            {renderFilterContent()}
          </div>
        </aside>

        {/* Main Column */}
        <div className="lg:col-span-9">
          {/* Toolbar */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.shop.searchPlaceholder}
                aria-label={t.shop.searchPlaceholder}
                className="w-full rounded-full border border-sand-dark bg-surface py-2.5 ps-10 pe-4 text-sm text-ink placeholder:text-muted-light focus:border-accent focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-sand-dark bg-surface px-4 py-2.5 text-xs font-semibold text-ink lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{t.shop.filters}</span>
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label={t.shop.sortBy}
                className="rounded-full border border-sand-dark bg-surface px-4 py-2.5 text-xs font-semibold text-ink focus:border-accent focus:outline-none sm:text-sm"
              >
                <option value="featured">{t.shop.sortFeatured}</option>
                <option value="price_asc">{t.shop.sortPriceAsc}</option>
                <option value="price_desc">{t.shop.sortPriceDesc}</option>
                <option value="rating">{t.shop.sortRating}</option>
                <option value="newest">{t.shop.sortNewest}</option>
              </select>
            </div>
          </div>

          {/* Count + active pills */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span>
              {tf(t.shop.showingResults, {
                count: filtered.length,
                total: activeProducts.length,
              })}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
              >
                <X className="h-3 w-3" />
                <span>{t.shop.clearFilters}</span>
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="h-6 w-6" />}
              title={t.shop.noResultsTitle}
              body={t.shop.noResultsBody}
              actionLabel={t.shop.clearFilters}
              onAction={clearAll}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t.shop.filters}
        >
          <div
            className="fixed inset-0 bg-obsidian/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside className="fixed inset-y-0 end-0 z-10 flex w-80 max-w-[85vw] flex-col bg-surface shadow-[var(--shadow-drawer)] animate-drawer-end">
            <div className="flex items-center justify-between border-b border-sand px-5 py-4">
              <h2 className="text-base font-semibold text-ink">{t.shop.filters}</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label={t.common.close}
                className="rounded-full p-1.5 text-muted hover:bg-linen"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {renderFilterContent()}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
