import { useState } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ProductImage } from '../components/common/ProductImage';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { APP_CONFIG } from '../services/config';
import { formatCurrency } from '../utils/format';

export function CartPage() {
  const {
    detailedItems,
    subtotal,
    discount,
    shipping,
    tax,
    total,
    promo,
    updateQuantity,
    removeItem,
    clearCart,
    applyPromoCode,
    removePromoCode,
  } = useCart();
  const { language, t, tf, loc } = useLanguage();
  const { showToast } = useToast();

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  if (detailedItems.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title={t.cart.emptyTitle}
          body={t.cart.emptyBody}
          actionLabel={t.cart.continueShopping}
          actionTo="/shop"
        />
      </div>
    );
  }

  const remaining = Math.max(
    0,
    APP_CONFIG.freeShippingThreshold - (subtotal - discount)
  );
  const progress = Math.min(
    100,
    Math.round(((subtotal - discount) / APP_CONFIG.freeShippingThreshold) * 100)
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    if (!res.ok) {
      if (res.reason === 'min_subtotal' && res.promo) {
        setPromoFeedback({
          type: 'error',
          text: tf(t.cart.promoMinSubtotal, {
            code: res.promo.code,
            amount: formatCurrency(res.promo.minSubtotal, language),
          }),
        });
      } else {
        setPromoFeedback({ type: 'error', text: t.cart.promoInvalid });
      }
      return;
    }
    if (res.promo) {
      const msg = tf(t.cart.promoApplied, {
        code: res.promo.code,
        percent: res.promo.discountPercent,
      });
      setPromoFeedback({ type: 'success', text: msg });
      setPromoInput('');
      showToast(msg, 'success');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-sand pb-6">
        <div>
          <h1 className="font-editorial text-4xl font-semibold text-ink sm:text-5xl">
            {t.cart.title}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {t.demo.checkoutBannerBody}
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-muted underline-offset-4 hover:text-danger hover:underline"
        >
          {t.cart.clearCart}
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-4 lg:col-span-8">
          {/* Free shipping banner */}
          <div className="rounded-2xl border border-sand bg-surface p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-ink">
              <Truck className="h-4 w-4 text-accent" />
              <span>
                {remaining === 0
                  ? t.cart.freeShippingUnlocked
                  : tf(t.cart.freeShippingRemaining, {
                      amount: formatCurrency(remaining, language),
                    })}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-sand">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="divide-y divide-sand overflow-hidden rounded-2xl border border-sand bg-surface">
            {detailedItems.map((item) => {
              const colorObj = item.product.colors.find(
                (c) => c.id === item.selectedColorId
              );
              return (
                <div
                  key={`${item.productId}-${item.selectedColorId}-${item.selectedSize}`}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/products/${item.product.slug}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-linen"
                  >
                    <ProductImage
                      src={item.product.images[0]}
                      alt={loc(item.product.name)}
                    />
                  </Link>

                  <div className="min-w-0 flex-1 space-y-1">
                    <Link
                      to={`/products/${item.product.slug}`}
                      className="text-base font-semibold text-ink hover:text-accent"
                    >
                      {loc(item.product.name)}
                    </Link>
                    <div className="flex flex-wrap gap-x-2 text-xs text-muted">
                      <span>{item.product.sku}</span>
                      {colorObj && <span>• {loc(colorObj.name)}</span>}
                      {item.selectedSize && <span>• {item.selectedSize}</span>}
                    </div>
                    <div className="text-sm font-medium text-muted tabular-nums">
                      {formatCurrency(item.product.price, language)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex items-center rounded-full border border-sand-dark bg-alabaster">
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
                        className="p-2 text-ink hover:text-accent"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-7 text-center text-sm font-semibold tabular-nums">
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
                        className="p-2 text-ink hover:text-accent disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="w-24 text-end text-sm font-semibold text-ink tabular-nums">
                      {formatCurrency(item.lineTotal, language)}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        removeItem(
                          item.productId,
                          item.selectedColorId,
                          item.selectedSize
                        );
                        showToast(t.cart.itemRemoved, 'info');
                      }}
                      aria-label={t.cart.removeItem}
                      className="rounded-full p-2 text-muted-light transition hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-5 rounded-2xl border border-sand bg-surface p-6">
            <h2 className="text-lg font-semibold text-ink">
              {t.checkout.summaryTitle}
            </h2>

            {/* Promo code */}
            <div className="space-y-2">
              {promo ? (
                <div className="flex items-center justify-between rounded-xl border border-sage/30 bg-sage-soft px-3.5 py-2.5 text-xs font-semibold text-sage">
                  <div className="flex items-center gap-2">
                    <Tag className="h-3.5 w-3.5" />
                    <span>
                      {promo.code} (-{promo.discountPercent}%)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removePromoCode();
                      setPromoFeedback(null);
                    }}
                    className="underline"
                  >
                    {t.cart.removePromo}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={t.cart.promoPlaceholder}
                    className="min-w-0 flex-1 rounded-full border border-sand-dark bg-alabaster px-4 py-2 text-xs text-ink placeholder:text-muted-light focus:border-accent focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full border border-ink bg-surface px-4 py-2 text-xs font-semibold text-ink transition hover:bg-ink hover:text-alabaster"
                  >
                    {t.cart.applyPromo}
                  </button>
                </form>
              )}
              {promoFeedback && (
                <p
                  className={`text-xs ${
                    promoFeedback.type === 'error' ? 'text-danger' : 'text-sage'
                  }`}
                >
                  {promoFeedback.text}
                </p>
              )}
            </div>

            <dl className="space-y-2.5 border-t border-sand pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <dt>{t.cart.subtotal}</dt>
                <dd className="tabular-nums">{formatCurrency(subtotal, language)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sage">
                  <dt>{t.cart.discount}</dt>
                  <dd className="tabular-nums">-{formatCurrency(discount, language)}</dd>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <dt>{t.cart.shipping}</dt>
                <dd className="tabular-nums">
                  {shipping === 0
                    ? t.cart.freeShipping
                    : formatCurrency(shipping, language)}
                </dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>{t.cart.tax}</dt>
                <dd className="tabular-nums">{formatCurrency(tax, language)}</dd>
              </div>
              <div className="flex justify-between border-t border-sand pt-3 text-base font-bold text-ink">
                <dt>{t.cart.total}</dt>
                <dd className="tabular-nums">{formatCurrency(total, language)}</dd>
              </div>
            </dl>

            <div className="space-y-2.5 pt-2">
              <Link
                to="/checkout"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-alabaster transition hover:bg-accent"
              >
                <span>{t.cart.checkout}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                to="/shop"
                className="block w-full rounded-full border border-sand-dark px-6 py-2.5 text-center text-xs font-semibold text-ink transition hover:border-ink"
              >
                {t.cart.continueShopping}
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
