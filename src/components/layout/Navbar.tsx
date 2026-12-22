import { useEffect, useRef, useState } from 'react';
import {
  Globe,
  Heart,
  LayoutDashboard,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { useStoreData } from '../../context/StoreDataContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatCurrency } from '../../utils/format';
import { ProductImage } from '../common/ProductImage';

export function Navbar() {
  const { language, toggleLanguage, t, loc } = useLanguage();
  const { itemCount, openDrawer } = useCart();
  const { ids: wishlistIds } = useWishlist();
  const { products } = useStoreData();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [bannerVisible, setBannerVisible] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  const trimmed = query.trim().toLowerCase();
  const quickResults = trimmed
    ? products
        .filter((p) => p.active)
        .filter(
          (p) =>
            p.name.en.toLowerCase().includes(trimmed) ||
            p.name.ar.toLowerCase().includes(trimmed) ||
            p.sku.toLowerCase().includes(trimmed) ||
            p.shortDescription.en.toLowerCase().includes(trimmed) ||
            p.shortDescription.ar.toLowerCase().includes(trimmed)
        )
        .slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
    setQuery('');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-accent' : 'text-ink-soft hover:text-ink'
    }`;

  return (
    <>
      {bannerVisible && (
        <div className="bg-obsidian text-alabaster">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6 lg:px-8">
            <div className="flex flex-1 items-center justify-center gap-2 text-center">
              <span className="hidden rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white sm:inline-block">
                {t.demo.badge}
              </span>
              <span className="text-alabaster/90">{t.demo.ribbon}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              aria-label={t.common.close}
              className="rounded-full p-0.5 text-alabaster/70 transition hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-sand/80 bg-alabaster/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
          {/* Start: Mobile menu + Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t.nav.menu}
              className="rounded-full p-2 text-ink transition hover:bg-linen lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-sm font-bold text-alabaster">
                {language === 'ar' ? 'س' : 'S'}
              </span>
              <div className="leading-none">
                <div className="font-editorial text-xl font-semibold tracking-wider text-ink">
                  {t.brand.name}
                </div>
                <div className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
                  {t.brand.subtitle}
                </div>
              </div>
            </Link>
          </div>

          {/* Center: Desktop nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            <NavLink to="/" end className={navLinkClass}>
              {t.nav.home}
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              {t.nav.shop}
            </NavLink>
            <NavLink to="/shop?badge=new" className={navLinkClass}>
              {t.nav.newArrivals}
            </NavLink>
            <NavLink to="/orders" className={navLinkClass}>
              {t.nav.orders}
            </NavLink>
            <NavLink
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-sand-dark bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-ink hover:bg-ink hover:text-alabaster"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>{t.nav.admin}</span>
            </NavLink>
          </nav>

          {/* End: Utility actions */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={t.nav.search}
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-linen"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand bg-surface px-3 text-xs font-semibold text-ink transition hover:border-ink"
              title="Switch language (Arabic / English)"
            >
              <Globe className="h-3.5 w-3.5 text-accent" />
              <span>{t.nav.language}</span>
            </button>

            <Link
              to="/wishlist"
              aria-label={t.nav.wishlist}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-linen"
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishlistIds.length > 0 && (
                <span className="absolute end-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              to="/account"
              aria-label={t.nav.account}
              className="hidden h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-linen sm:flex"
            >
              <User className="h-[18px] w-[18px]" />
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={t.nav.cart}
              className="relative flex h-10 items-center gap-2 rounded-full bg-ink px-3.5 text-alabaster transition hover:bg-accent"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="text-xs font-semibold tabular-nums">{itemCount}</span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-sand bg-surface animate-fade-in">
            <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="pointer-events-none absolute start-4 h-4 w-4 text-muted" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.nav.searchPlaceholder}
                  className="w-full rounded-full border border-sand-dark bg-alabaster py-3 ps-11 pe-24 text-sm text-ink placeholder:text-muted-light focus:border-accent focus:bg-surface focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setQuery('');
                  }}
                  aria-label={t.nav.close}
                  className="absolute end-3 rounded-full p-1.5 text-muted hover:bg-linen hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>

              {quickResults.length > 0 && (
                <div className="mt-3 divide-y divide-sand rounded-2xl border border-sand bg-alabaster">
                  {quickResults.map((p) => (
                    <Link
                      key={p.id}
                      to={`/products/${p.slug}`}
                      onClick={() => {
                        setSearchOpen(false);
                        setQuery('');
                      }}
                      className="flex items-center gap-3 p-3 transition hover:bg-linen"
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-linen">
                        <ProductImage src={p.images[0]} alt={loc(p.name)} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-ink">
                          {loc(p.name)}
                        </div>
                        <div className="truncate text-xs text-muted">{p.sku}</div>
                      </div>
                      <span className="text-sm font-semibold text-ink tabular-nums">
                        {formatCurrency(p.price, language)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.menu}
        >
          <div
            className="fixed inset-0 bg-obsidian/50 backdrop-blur-xs animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 start-0 z-10 flex w-80 max-w-[85vw] flex-col bg-surface shadow-[var(--shadow-drawer)] animate-fade-in">
            <div className="flex items-center justify-between border-b border-sand px-5 py-4">
              <span className="font-editorial text-xl font-semibold text-ink">
                {t.brand.name}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={t.nav.close}
                className="rounded-full p-2 text-muted hover:bg-linen"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
              {[
                { to: '/', label: t.nav.home },
                { to: '/shop', label: t.nav.shop },
                { to: '/shop?badge=new', label: t.nav.newArrivals },
                { to: '/wishlist', label: t.nav.wishlist },
                { to: '/cart', label: t.nav.cart },
                { to: '/orders', label: t.nav.orders },
                { to: '/account', label: t.nav.account },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-ink transition hover:bg-linen"
                >
                  {item.label}
                </Link>
              ))}

              <div className="my-3 border-t border-sand" />

              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-obsidian px-4 py-3 text-sm font-semibold text-alabaster"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>{t.nav.admin}</span>
              </Link>
            </nav>

            <div className="border-t border-sand p-4">
              <button
                type="button"
                onClick={() => {
                  toggleLanguage();
                  setMobileOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-sand-dark bg-alabaster px-4 py-2.5 text-sm font-semibold text-ink"
              >
                <Globe className="h-4 w-4 text-accent" />
                <span>{t.nav.language}</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
