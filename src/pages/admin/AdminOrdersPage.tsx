import { useMemo, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { ProductImage } from '../../components/common/ProductImage';
import { OrderStatusBadge } from '../../components/common/StatusBadge';
import { useLanguage } from '../../context/LanguageContext';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import type { Order, OrderStatus } from '../../types';
import { formatCurrency, formatDate } from '../../utils/format';

const STATUSES: OrderStatus[] = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export function AdminOrdersPage() {
  const { language, t, tf, loc } = useLanguage();
  const { orders, updateOrderStatus } = useStoreData();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selected, setSelected] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (term) {
        const hay =
          `${o.orderNumber} ${o.customerName} ${o.customerEmail}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [orders, query, statusFilter]);

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    await updateOrderStatus(order.id, nextStatus);
    if (selected?.id === order.id) {
      setSelected({ ...order, status: nextStatus });
    }
    showToast(
      tf(t.admin.orderStatusUpdated, {
        order: order.orderNumber,
        status: t.orders.statuses[nextStatus],
      }),
      'success'
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold text-ink sm:text-4xl">
          {t.admin.ordersTitle}
        </h1>
        <p className="mt-1 text-sm text-muted">{t.admin.ordersSubtitle}</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.admin.searchPlaceholder}
            className="w-full rounded-full border border-sand-dark bg-surface py-2.5 ps-10 pe-4 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | OrderStatus)
          }
          className="rounded-full border border-sand-dark bg-surface px-4 py-2.5 text-sm font-medium focus:border-accent focus:outline-none"
        >
          <option value="all">{t.orders.allStatuses}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t.orders.statuses[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-sand bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-sm">
            <thead className="bg-alabaster text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3.5 text-start">{t.orders.orderNo}</th>
                <th className="px-4 py-3.5 text-start">{t.admin.navCustomers}</th>
                <th className="px-4 py-3.5 text-start">{t.orders.date}</th>
                <th className="px-4 py-3.5 text-start">{t.orders.items}</th>
                <th className="px-4 py-3.5 text-start">{t.orders.total}</th>
                <th className="px-4 py-3.5 text-start">{t.orders.status}</th>
                <th className="px-5 py-3.5 text-end">{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-alabaster/60">
                  <td className="px-5 py-3 font-semibold text-ink tabular-nums">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-ink">
                      {order.customerName}
                    </div>
                    <div className="text-xs text-muted">
                      {order.customerEmail}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {formatDate(order.createdAt, language)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {order.items.reduce((s, i) => s + i.quantity, 0)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink tabular-nums">
                    {formatCurrency(order.total, language)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order, e.target.value as OrderStatus)
                      }
                      aria-label={t.orders.status}
                      className="rounded-full border border-sand-dark bg-alabaster px-3 py-1 text-xs font-semibold text-ink focus:border-accent focus:outline-none"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {t.orders.statuses[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3 text-end">
                    <button
                      type="button"
                      onClick={() => setSelected(order)}
                      className="inline-flex items-center gap-1 rounded-full border border-sand-dark px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{t.common.view}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={
          selected ? `${t.orders.orderNo} ${selected.orderNumber}` : ''
        }
        maxWidthClass="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <OrderStatusBadge status={selected.status} />
              <span className="text-xs text-muted">
                {formatDate(selected.createdAt, language)}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-sand bg-alabaster p-4 text-xs leading-relaxed">
                <div className="font-semibold text-ink">
                  {selected.customerName}
                </div>
                <div className="text-muted">{selected.customerEmail}</div>
                <div className="text-muted">{selected.customerPhone}</div>
              </div>
              <div className="rounded-xl border border-sand bg-alabaster p-4 text-xs leading-relaxed">
                <div className="font-semibold text-ink">
                  {t.orders.shippingTo}
                </div>
                <div className="text-muted">
                  {selected.shippingAddress.street}
                </div>
                <div className="text-muted">
                  {selected.shippingAddress.city},{' '}
                  {selected.shippingAddress.country}
                </div>
              </div>
            </div>

            <ul className="divide-y divide-sand rounded-xl border border-sand">
              {selected.items.map((item, i) => (
                <li key={i} className="flex items-center gap-3 p-3 text-sm">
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
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(item.unitPrice * item.quantity, language)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex justify-between border-t border-sand pt-3 text-base font-bold text-ink">
              <span>{t.orders.total}</span>
              <span className="tabular-nums">
                {formatCurrency(selected.total, language)}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
