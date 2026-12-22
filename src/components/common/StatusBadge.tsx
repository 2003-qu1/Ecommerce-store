import { useLanguage } from '../../context/LanguageContext';
import type { CustomerSegment, OrderStatus } from '../../types';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useLanguage();
  const styles: Record<OrderStatus, string> = {
    pending: 'bg-amber-soft text-amber border-amber/20',
    processing: 'bg-accent-soft text-accent border-accent/20',
    shipped: 'bg-[#EEF2F8] text-[#285086] border-[#285086]/20',
    delivered: 'bg-sage-soft text-sage border-sage/20',
    cancelled: 'bg-danger-soft text-danger border-danger/20',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${styles[status]}`}
    >
      {t.orders.statuses[status]}
    </span>
  );
}

export function StockStatusBadge({
  stock,
  threshold,
}: {
  stock: number;
  threshold: number;
}) {
  const { t, tf } = useLanguage();
  if (stock === 0) {
    return (
      <span className="inline-flex items-center rounded-full border border-danger/20 bg-danger-soft px-2.5 py-0.5 text-xs font-medium text-danger whitespace-nowrap">
        {t.product.outOfStock}
      </span>
    );
  }
  if (stock <= threshold) {
    return (
      <span className="inline-flex items-center rounded-full border border-amber/20 bg-amber-soft px-2.5 py-0.5 text-xs font-medium text-amber whitespace-nowrap">
        {tf(t.product.lowStock, { count: stock })}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-sage/20 bg-sage-soft px-2.5 py-0.5 text-xs font-medium text-sage whitespace-nowrap">
      {t.product.inStock}
    </span>
  );
}

export function SegmentBadge({ segment }: { segment: CustomerSegment }) {
  const { t } = useLanguage();
  const styles: Record<CustomerSegment, string> = {
    vip: 'bg-obsidian text-alabaster border-obsidian',
    repeat: 'bg-sage-soft text-sage border-sage/20',
    new: 'bg-linen text-muted border-sand-dark',
  };
  const label = {
    vip: t.admin.vip,
    repeat: t.admin.repeat,
    new: t.admin.newSegment,
  }[segment];

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${styles[segment]}`}
    >
      {label}
    </span>
  );
}
