import { Globe, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

export function Footer() {
  const { language, toggleLanguage, t, tf } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-sand bg-obsidian text-alabaster">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-alabaster text-sm font-bold text-obsidian">
                {language === 'ar' ? 'س' : 'S'}
              </span>
              <div className="leading-none">
                <div className="font-editorial text-xl font-semibold tracking-wider text-alabaster">
                  {t.brand.name}
                </div>
                <div className="text-[10px] uppercase tracking-[0.16em] text-alabaster/60">
                  {t.brand.subtitle}
                </div>
              </div>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-alabaster/70">
              {t.brand.tagline}
            </p>
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-alabaster transition hover:border-white/40 hover:bg-white/5"
            >
              <Globe className="h-3.5 w-3.5 text-accent" />
              <span>{t.nav.language}</span>
            </button>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-alabaster/60">
              {t.footer.shopHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-alabaster/80">
              <li>
                <Link to="/shop" className="transition hover:text-white">
                  {t.nav.shop}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=lighting" className="transition hover:text-white">
                  {language === 'ar' ? 'الإضاءة' : 'Lighting'}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=audio" className="transition hover:text-white">
                  {language === 'ar' ? 'الصوتيات' : 'Audio'}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=home-objects" className="transition hover:text-white">
                  {language === 'ar' ? 'مستلزمات المنزل' : 'Home Objects'}
                </Link>
              </li>
              <li>
                <Link to="/shop?badge=sale" className="transition hover:text-white">
                  {t.home.tabSale}
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-alabaster/60">
              {t.footer.accountHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-alabaster/80">
              <li>
                <Link to="/account" className="transition hover:text-white">
                  {t.nav.account}
                </Link>
              </li>
              <li>
                <Link to="/orders" className="transition hover:text-white">
                  {t.nav.orders}
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="transition hover:text-white">
                  {t.nav.wishlist}
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-white">
                  {t.nav.cart}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="transition hover:text-accent">
                  {t.nav.admin} ({t.demo.badge})
                </Link>
              </li>
            </ul>
          </div>

          {/* Architecture roadmap */}
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-alabaster/60">
              <Layers className="h-3.5 w-3.5 text-accent" />
              <span>{t.footer.architectureHeading}</span>
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-alabaster/75">
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-sage" />
                <span>{t.footer.stage1}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span>{t.footer.stage2}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-alabaster/30" />
                <span>{t.footer.stage3}</span>
              </li>
            </ul>
            <p className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3 text-xs leading-relaxed text-alabaster/65">
              {t.footer.demoNote}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-alabaster/55 sm:flex-row">
          <p>{tf(t.footer.rights, { year })}</p>
          <p>{t.demo.badge} • Netlify SPA Ready</p>
        </div>
      </div>
    </footer>
  );
}
