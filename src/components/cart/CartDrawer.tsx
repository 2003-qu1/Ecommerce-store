import { useEffect } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { APP_CONFIG } from '../../services/config';
import { formatCurrency } from '../../utils/format';
import { ProductImage } from '../common/ProductImage';

export function CartDrawer() {
  const {
    detailedItems,
    itemCount,
    subtotal,
    discount,
    shipping,
    total,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();
  const { language, t, tf, loc } = useLanguage();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const progress = Math.min(
    100,
    Math.round(((subtotal - discount) / APP_CONFIG.freeShippingThreshold) * 100)
  );
  const remaining = Math.max(
    0,
    APP_CONFIG.freeShippingThreshold - (subtotal - discount)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.drawerTitle}
    >
      <div
        className="fixed inset-0 bg-obsidian/45 backdrop-blur-xs animate-fade-in"
        onClick={closeDrawer}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-surface shadow-[var(--shadow-drawer)] animate-drawer-end">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-sand px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-ink" />
            <h2 className="text-base font-semibold text-ink">
              {t.cart.drawerTitle}
            </h2>
            <span className="rounded-full bg-linen px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">
              {itemCount}
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label={t.nav.close}
            className="rounded-full p-2 text-muted transition hover:bg-linen hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free shipping progress */}
        {detailedItems.length > 0 && (
          <div className="border-b border-sand bg-alabaster px-6 py-3">
            <div className="mb-1.5 flex items-center gap-2 text-xs text-ink-soft">
              <Truck className="h-3.5 w-3.5 text-accent" />
              <span>
                {remaining === 0
                  ? t.cart.freeShippingUnlocked
                  : tf(t.cart.freeShippingRemaining, {
                      amount: formatCurrency(remaining, language),
                    })}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {detailedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-linen text-muted">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-ink">
                {t.cart.emptyTitle}
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-muted">
                {t.cart.emptyBody}
              </p>
              <Link
                to="/shop"
                onClick={closeDrawer}
                className="mt-6 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-alabaster transition hover:bg-accent"
              >
                {t.cart.continueShopping}
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-sand">
              {detailedItems.map((item) => {
                const colorObj = item.product.colors.find(
                  (c) => c.id === item.selectedColorId
                );
                return (
                  <li
                    key={`${item.productId}-${item.selectedColorId}-${item.selectedSize}`}
                    className="flex gap-4 py-4"
                  >
                    <Link
                      to={`/products/${item.product.slug}`}
                      onClick={closeDrawer}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-linen"
                    >
                      <ProductImage
                        src={item.product.images[0]}
                        alt={loc(item.product.name)}
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/products/${item.product.slug}`}
                          onClick={closeDrawer}
                          className="truncate text-sm font-semibold text-ink hover:text-accent"
                        >
                          {loc(item.product.name)}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            removeItem(
                              item.productId,
                              item.selectedColorId,
                              item.selectedSize
                            )
                          }
                          aria-label={t.cart.removeItem}
                          className="p-1 text-muted-light transition hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-muted">
                        {colorObj && <span>{loc(colorObj.name)}</span>}
                        {item.selectedSize && <span>• {item.selectedSize}</span>}
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-2.5">
                        <div className="inline-flex items-center rounded-full border border-sand bg-alabaster">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity - 1,
                                item.selectedColorId,
                                item.selectedSize
                              )
                            }
                            aria-label="Decrease quantity"
                            className="p-1.5 text-ink transition hover:text-accent"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-6 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity + 1,
                                item.selectedColorId,
                                item.selectedSize
                              )
                            }
                            disabled={item.quantity >= item.product.stock}
                            aria-label="Increase quantity"
                            className="p-1.5 text-ink transition hover:text-accent disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-ink tabular-nums">
                          {formatCurrency(item.lineTotal, language)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {detailedItems.length > 0 && (
          <div className="border-t border-sand bg-alabaster px-6 py-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>{t.cart.subtotal}</span>
                <span className="tabular-nums">
                  {formatCurrency(subtotal, language)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sage">
                  <span>{t.cart.discount}</span>
                  <span className="tabular-nums">
                    -{formatCurrency(discount, language)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>{t.cart.shipping}</span>
                <span className="tabular-nums">
                  {shipping === 0
                    ? t.cart.freeShipping
                    : formatCurrency(shipping, language)}
                </span>
              </div>
              <div className="flex justify-between border-t border-sand pt-2.5 text-base font-semibold text-ink">
                <span>{t.cart.total}</span>
                <span className="tabular-nums">
                  {formatCurrency(total, language)}
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-2">
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-alabaster transition hover:bg-accent"
              >
                <span>{t.cart.checkout}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="rounded-full border border-sand-dark bg-surface px-5 py-2.5 text-center text-sm font-medium text-ink transition hover:border-ink"
              >
                {t.cart.viewFullCart}
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
