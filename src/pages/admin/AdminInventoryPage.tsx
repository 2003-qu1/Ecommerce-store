import { useMemo, useState } from 'react';
import { Download, Minus, Plus, Search } from 'lucide-react';
import { ProductImage } from '../../components/common/ProductImage';
import { StockStatusBadge } from '../../components/common/StatusBadge';
import { useLanguage } from '../../context/LanguageContext';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { exportToCsv, formatCurrency } from '../../utils/format';

type StockFilter = 'all' | 'healthy' | 'low' | 'out';

export function AdminInventoryPage() {
  const { language, t, loc } = useLanguage();
  const { products, updateStock } = useStoreData();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StockFilter>('all');

  const stats = useMemo(() => {
    const healthy = products.filter(
      (p) => p.stock > p.lowStockThreshold
    ).length;
    const low = products.filter(
      (p) => p.stock > 0 && p.stock <= p.lowStockThreshold
    ).length;
    const out = products.filter((p) => p.stock === 0).length;
    const value = products.reduce((sum, p) => sum + p.price * p.stock, 0);
    return { total: products.length, healthy, low, out, value };
  }, [products]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter((p) => {
      if (filter === 'healthy' && p.stock <= p.lowStockThreshold) return false;
      if (
        filter === 'low' &&
        !(p.stock > 0 && p.stock <= p.lowStockThreshold)
      ) {
        return false;
      }
      if (filter === 'out' && p.stock !== 0) return false;
      if (term) {
        const hay = `${p.name.en} ${p.name.ar} ${p.sku}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [products, query, filter]);

  const adjust = async (productId: string, nextStock: number) => {
    await updateStock(productId, Math.max(0, nextStock));
    showToast(t.admin.stockUpdated, 'success');
  };

  const handleExport = () => {
    exportToCsv(
      'sana-demo-inventory.csv',
      products.map((p) => ({
        SKU: p.sku,
        Name_EN: p.name.en,
        Name_AR: p.name.ar,
        Price_SAR: p.price,
        Stock: p.stock,
        Low_Stock_Threshold: p.lowStockThreshold,
        Stock_Value_SAR: p.price * p.stock,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-ink sm:text-4xl">
            {t.admin.inventoryTitle}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {t.admin.inventorySubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-full border border-sand-dark bg-surface px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{t.admin.exportCsv}</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: t.admin.totalSkus, value: stats.total },
          { label: t.admin.healthyStock, value: stats.healthy },
          { label: t.admin.lowStockLabel, value: stats.low },
          { label: t.admin.outOfStockLabel, value: stats.out },
          {
            label: t.admin.inventoryValue,
            value: formatCurrency(stats.value, language),
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-sand bg-surface p-4"
          >
            <div className="text-xs text-muted">{card.label}</div>
            <div className="mt-1.5 text-xl font-bold text-ink tabular-nums">
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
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
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: t.common.all },
              { id: 'healthy', label: t.admin.healthyStock },
              { id: 'low', label: t.admin.lowStockLabel },
              { id: 'out', label: t.admin.outOfStockLabel },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                filter === f.id
                  ? 'border-ink bg-ink text-alabaster'
                  : 'border-sand bg-surface text-ink-soft hover:border-sand-dark'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-2xl border border-sand bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-alabaster text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3.5 text-start">{t.admin.navProducts}</th>
                <th className="px-4 py-3.5 text-start">{t.admin.sku}</th>
                <th className="px-4 py-3.5 text-start">{t.common.status}</th>
                <th className="px-4 py-3.5 text-start">{t.admin.threshold}</th>
                <th className="px-4 py-3.5 text-start">{t.admin.stock}</th>
                <th className="px-5 py-3.5 text-end">
                  {t.admin.inventoryValue}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-alabaster/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-linen">
                        <ProductImage src={p.images[0]} alt={loc(p.name)} />
                      </div>
                      <span className="font-semibold text-ink">
                        {loc(p.name)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{p.sku}</td>
                  <td className="px-4 py-3">
                    <StockStatusBadge
                      stock={p.stock}
                      threshold={p.lowStockThreshold}
                    />
                  </td>
                  <td className="px-4 py-3 text-muted tabular-nums">
                    {p.lowStockThreshold}
                  </td>
                  <td className="px-4 py-3">
                    <div className="inline-flex items-center rounded-full border border-sand-dark bg-alabaster">
                      <button
                        type="button"
                        onClick={() => adjust(p.id, p.stock - 1)}
                        disabled={p.stock === 0}
                        aria-label="Decrease stock"
                        className="p-1.5 text-ink hover:text-accent disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-xs font-bold tabular-nums">
                        {p.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjust(p.id, p.stock + 1)}
                        aria-label="Increase stock"
                        className="p-1.5 text-ink hover:text-accent"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-end font-semibold text-ink tabular-nums">
                    {formatCurrency(p.price * p.stock, language)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
