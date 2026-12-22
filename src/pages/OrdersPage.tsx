import { useMemo, useState } from 'react';
import { Receipt, Search } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { ProductImage } from '../components/common/ProductImage';
import { OrderStatusBadge } from '../components/common/StatusBadge';
import { useLanguage } from '../context/LanguageContext';
import { useStoreData } from '../context/StoreDataContext';
import type { Order, OrderStatus } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

export function OrdersPage({ embedded = false }: { embedded?: boolean }) {
  const { language, t, loc } = useLanguage();
  const { orders } = useStoreData();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (term) {
        const hay = [
          order.orderNumber,
          order.customerName,
          ...order.items.map((i) => `${i.name.en} ${i.name.ar}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [orders, query, statusFilter]);

  const Wrapper = embedded ? 'div' : 'div';
  const wrapperClass = embedded
    ? 'space-y-5'
    : 'mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12';

  return (
    <Wrapper className={wrapperClass}>
      {!embedded && (
        <div className="mb-8 border-b border-sand pb-6">
          <h1 className="font-editorial text-4xl font-semibold text-ink sm:text-5xl">
            {t.orders.title}
          </h1>
          <p className="mt-2 text-sm text-muted">{t.orders.subtitle}</p>
        </div>
      )}

      {/* Controls */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.orders.searchPlaceholder}
            className="w-full rounded-full border border-sand-dark bg-surface py-2.5 ps-10 pe-4 text-sm text-ink placeholder:text-muted-light focus:border-accent focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | OrderStatus)
          }
          aria-label={t.orders.status}
          className="rounded-full border border-sand-dark bg-surface px-4 py-2.5 text-sm font-medium text-ink focus:border-accent focus:outline-none"
        >
          <option value="all">{t.orders.allStatuses}</option>
          {(
            ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const
          ).map((s) => (
            <option key={s} value={s}>
              {t.orders.statuses[s]}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title={t.orders.emptyTitle}
          body={t.orders.emptyBody}
          actionLabel={t.cart.continueShopping}
          actionTo="/shop"
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-2xl border border-sand bg-surface p-5 transition hover:border-sand-dark"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand pb-4">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                  <div>
                    <span className="text-xs text-muted">{t.orders.orderNo}: </span>
                    <span className="font-bold text-ink tabular-nums">
                      {order.orderNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-muted">{t.orders.date}: </span>
                    <span className="font-medium text-ink-soft">
                      {formatDate(order.createdAt, language)}
                    </span>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-base font-bold text-ink tabular-nums">
                    {formatCurrency(order.total, language)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(order)}
                    className="rounded-full border border-sand-dark px-4 py-1.5 text-xs font-semibold text-ink transition hover:border-ink hover:bg-linen"
                  >
                    {t.orders.viewDetails}
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                {order.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="flex items-center gap-3 rounded-xl border border-sand bg-alabaster/70 p-2 pe-3.5"
                  >
                    <div className="h-12 w-12 overflow-hidden rounded-lg bg-linen">
                      <ProductImage src={item.image} alt={loc(item.name)} />
                    </div>
                    <div className="text-xs">
                      <div className="font-semibold text-ink">
                        {loc(item.name)}
                      </div>
                      <div className="text-muted tabular-nums">
                        × {item.quantity} •{' '}
                        {formatCurrency(item.unitPrice, language)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Order Receipt Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={
          selectedOrder
            ? `${t.orders.orderNo} ${selectedOrder.orderNumber}`
            : ''
        }
        maxWidthClass="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <OrderStatusBadge status={selectedOrder.status} />
              <span className="text-xs text-muted">
                {formatDate(selectedOrder.createdAt, language)}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-sand bg-alabaster p-4 text-xs leading-relaxed">
                <div className="mb-1 font-semibold uppercase tracking-wider text-muted">
                  {t.orders.shippingTo}
                </div>
                <div className="font-semibold text-ink">
                  {selectedOrder.customerName}
                </div>
                <div className="text-muted">
                  {selectedOrder.shippingAddress.street}
                </div>
                <div className="text-muted">
                  {selectedOrder.shippingAddress.city},{' '}
                  {selectedOrder.shippingAddress.country}
                </div>
              </div>
              <div className="rounded-xl border border-sand bg-alabaster p-4 text-xs leading-relaxed">
                <div className="mb-1 font-semibold uppercase tracking-wider text-muted">
                  {t.orders.paymentMethod}
                </div>
                <div className="font-semibold text-ink">
                  {selectedOrder.paymentMethod}
                </div>
                <div className="mt-2 font-semibold uppercase tracking-wider text-muted">
                  {t.orders.deliveryMethod}
                </div>
                <div className="font-medium text-ink">
                  {selectedOrder.deliveryMethod}
                </div>
              </div>
            </div>

            <ul className="divide-y divide-sand rounded-xl border border-sand">
              {selectedOrder.items.map((item, i) => (
                <li key={i} className="flex items-center gap-3 p-3.5 text-sm">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-linen">
                    <ProductImage src={item.image} alt={loc(item.name)} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-ink">
                      {loc(item.name)}
                    </div>
                    <div className="text-xs text-muted">
                      {item.sku} • × {item.quantity}
                    </div>
                  </div>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatCurrency(item.unitPrice * item.quantity, language)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted">
                <dt>{t.cart.subtotal}</dt>
                <dd className="tabular-nums">
                  {formatCurrency(selectedOrder.subtotal, language)}
                </dd>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-sage">
                  <dt>{t.cart.discount}</dt>
                  <dd className="tabular-nums">
                    -{formatCurrency(selectedOrder.discount, language)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <dt>{t.cart.shipping}</dt>
                <dd className="tabular-nums">
                  {selectedOrder.shipping === 0
                    ? t.cart.freeShipping
                    : formatCurrency(selectedOrder.shipping, language)}
                </dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>{t.cart.tax}</dt>
                <dd className="tabular-nums">
                  {formatCurrency(selectedOrder.tax, language)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-sand pt-2.5 text-base font-bold text-ink">
                <dt>{t.cart.total}</dt>
                <dd className="tabular-nums">
                  {formatCurrency(selectedOrder.total, language)}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>
    </Wrapper>
  );
}
