import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Boxes,
  FolderKanban,
  Globe,
  LayoutDashboard,
  Menu,
  Package,
  RotateCcw,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useStoreData } from '../context/StoreDataContext';
import { useToast } from '../context/ToastContext';

export function AdminLayout() {
  const { language, toggleLanguage, t } = useLanguage();
  const { resetDemoData } = useStoreData();
  const { showToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/admin', end: true, label: t.admin.navOverview, icon: LayoutDashboard },
    { to: '/admin/products', end: false, label: t.admin.navProducts, icon: Package },
    { to: '/admin/categories', end: false, label: t.admin.navCategories, icon: FolderKanban },
    { to: '/admin/orders', end: false, label: t.admin.navOrders, icon: ShoppingCart },
    { to: '/admin/inventory', end: false, label: t.admin.navInventory, icon: Boxes },
    { to: '/admin/customers', end: false, label: t.admin.navCustomers, icon: Users },
  ];

  const handleReset = async () => {
    if (!window.confirm(t.demo.resetConfirm)) return;
    await resetDemoData();
    showToast(t.demo.resetSuccess, 'info');
  };

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-obsidian text-alabaster">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link to="/admin" onClick={onNavigate} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-sm font-bold text-white">
            {language === 'ar' ? 'س' : 'S'}
          </span>
          <div className="leading-none">
            <div className="text-sm font-semibold text-alabaster">{t.admin.brand}</div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.14em] text-alabaster/55">
              {t.admin.demoWorkspace}
            </div>
          </div>
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label={t.nav.close}
            className="rounded-lg p-1.5 text-alabaster/70 hover:bg-white/10 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-alabaster/75 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom controls */}
      <div className="space-y-2 border-t border-white/10 p-4">
        <button
          type="button"
          onClick={handleReset}
          className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 px-3.5 py-2.5 text-xs font-medium text-alabaster/80 transition hover:bg-white/8 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{t.demo.resetData}</span>
        </button>

        <button
          type="button"
          onClick={toggleLanguage}
          className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 px-3.5 py-2.5 text-xs font-medium text-alabaster/80 transition hover:bg-white/8 hover:text-white"
        >
          <Globe className="h-3.5 w-3.5 text-accent" />
          <span>{t.nav.language}</span>
        </button>

        <Link
          to="/"
          onClick={onNavigate}
          className="flex w-full items-center gap-2.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <span>{t.admin.backToStore}</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-alabaster text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-obsidian/55 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 start-0 z-10 w-72 max-w-[85vw] shadow-[var(--shadow-drawer)]">
            {renderSidebarContent(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-sand bg-surface/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t.nav.menu}
              className="rounded-lg p-2 text-ink hover:bg-linen lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber/25 bg-amber-soft px-3 py-1 text-xs font-semibold text-amber">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>{t.admin.demoWorkspace}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-alabaster px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-ink"
            >
              <Globe className="h-3.5 w-3.5 text-accent" />
              <span>{t.nav.language}</span>
            </button>
            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-alabaster transition hover:bg-accent sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
              <span>{t.admin.backToStore}</span>
            </Link>
          </div>
        </header>

        {/* Persistent Demo Warning Banner */}
        <div className="border-b border-amber/20 bg-amber-soft/70 px-4 py-2.5 sm:px-6 lg:px-8">
          <p className="text-xs leading-relaxed text-amber">
            <strong className="font-semibold">{t.demo.adminBannerTitle}: </strong>
            {t.demo.adminBannerBody}
          </p>
        </div>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
