import { useMemo, useState } from 'react';
import { Eye, Mail, MapPin, Phone, Search } from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { OrderStatusBadge, SegmentBadge } from '../../components/common/StatusBadge';
import { useLanguage } from '../../context/LanguageContext';
import { useStoreData } from '../../context/StoreDataContext';
import type { Customer, CustomerSegment } from '../../types';
import { formatCurrency, formatDate } from '../../utils/format';

export function AdminCustomersPage() {
  const { language, t } = useLanguage();
  const { customers, orders } = useStoreData();

  const [query, setQuery] = useState('');
  const [segmentFilter, setSegmentFilter] = useState<'all' | CustomerSegment>(
    'all'
  );
  const [selected, setSelected] = useState<Customer | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return customers.filter((c) => {
      if (segmentFilter !== 'all' && c.segment !== segmentFilter) return false;
      if (term) {
        const hay = `${c.name} ${c.email} ${c.city}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [customers, query, segmentFilter]);

  const customerOrders = useMemo(() => {
    if (!selected) return [];
    return orders.filter(
      (o) =>
        o.customerId === selected.id ||
        o.customerEmail.toLowerCase() === selected.email.toLowerCase()
    );
  }, [orders, selected]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold text-ink sm:text-4xl">
          {t.admin.customersTitle}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {t.admin.customersSubtitle}
        </p>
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
          value={segmentFilter}
          onChange={(e) =>
            setSegmentFilter(e.target.value as 'all' | CustomerSegment)
          }
          className="rounded-full border border-sand-dark bg-surface px-4 py-2.5 text-sm font-medium focus:border-accent focus:outline-none"
        >
          <option value="all">{t.admin.allSegments}</option>
          <option value="vip">{t.admin.vip}</option>
          <option value="repeat">{t.admin.repeat}</option>
          <option value="new">{t.admin.newSegment}</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-sand bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-alabaster text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3.5 text-start">{t.admin.navCustomers}</th>
                <th className="px-4 py-3.5 text-start">{t.checkout.city}</th>
                <th className="px-4 py-3.5 text-start">{t.common.status}</th>
                <th className="px-4 py-3.5 text-start">{t.admin.joined}</th>
                <th className="px-4 py-3.5 text-start">{t.nav.orders}</th>
                <th className="px-4 py-3.5 text-end">{t.admin.spent}</th>
                <th className="px-5 py-3.5 text-end">{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {filtered.map((customer) => (
                <tr key={customer.id} className="hover:bg-alabaster/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linen text-xs font-bold text-ink">
                        {customer.avatarInitials}
                      </span>
                      <div>
                        <div className="font-semibold text-ink">
                          {customer.name}
                        </div>
                        <div className="text-xs text-muted">
                          {customer.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">
                    {customer.city}, {customer.country}
                  </td>
                  <td className="px-4 py-3">
                    <SegmentBadge segment={customer.segment} />
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {formatDate(customer.joinedAt, language)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {customer.ordersCount}
                  </td>
                  <td className="px-4 py-3 text-end font-semibold text-ink tabular-nums">
                    {formatCurrency(customer.totalSpent, language)}
                  </td>
                  <td className="px-5 py-3 text-end">
                    <button
                      type="button"
                      onClick={() => setSelected(customer)}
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
        title={t.admin.customerDetails}
        maxWidthClass="max-w-xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-obsidian text-lg font-bold text-alabaster">
                {selected.avatarInitials}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold text-ink">
                    {selected.name}
                  </h3>
                  <SegmentBadge segment={selected.segment} />
                </div>
                <p className="text-xs text-muted">
                  {t.admin.joined}: {formatDate(selected.joinedAt, language)}
                </p>
              </div>
            </div>

            <div className="grid gap-2 rounded-xl border border-sand bg-alabaster p-4 text-xs text-ink-soft">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-accent" />
                <span>{selected.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-accent" />
                <span>{selected.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                <span>
                  {selected.city}, {selected.country}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-sand p-3">
                <div className="text-xs text-muted">{t.nav.orders}</div>
                <div className="mt-1 text-lg font-bold tabular-nums">
                  {selected.ordersCount}
                </div>
              </div>
              <div className="rounded-xl border border-sand p-3">
                <div className="text-xs text-muted">{t.admin.spent}</div>
                <div className="mt-1 text-lg font-bold tabular-nums">
                  {formatCurrency(selected.totalSpent, language)}
                </div>
              </div>
              <div className="rounded-xl border border-sand p-3">
                <div className="text-xs text-muted">{t.admin.points}</div>
                <div className="mt-1 text-lg font-bold tabular-nums">
                  {selected.rewardPoints}
                </div>
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                {t.orders.title}
              </h4>
              {customerOrders.length === 0 ? (
                <p className="text-xs text-muted">{t.admin.noCustomerOrders}</p>
              ) : (
                <ul className="divide-y divide-sand rounded-xl border border-sand">
                  {customerOrders.map((o) => (
                    <li
                      key={o.id}
                      className="flex items-center justify-between gap-3 p-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-ink tabular-nums">
                          {o.orderNumber}
                        </div>
                        <div className="text-muted">
                          {formatDate(o.createdAt, language)}
                        </div>
                      </div>
                      <OrderStatusBadge status={o.status} />
                      <span className="font-semibold text-ink tabular-nums">
                        {formatCurrency(o.total, language)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
