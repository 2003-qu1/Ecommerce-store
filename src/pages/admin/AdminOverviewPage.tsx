import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ProductImage } from '../../components/common/ProductImage';
import { OrderStatusBadge, StockStatusBadge } from '../../components/common/StatusBadge';
import { useLanguage } from '../../context/LanguageContext';
import { useStoreData } from '../../context/StoreDataContext';
import { dashboardApi } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';

export function AdminOverviewPage() {
  const { language, t, loc } = useLanguage();
  const { products, categories, orders, customers } = useStoreData();
  const [range, setRange] = useState<'7d' | '30d' | '12m'>('12m');

  const metrics = useMemo(() => {
    const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = nonCancelled.reduce((sum, o) => sum + o.total, 0);
    const aov = nonCancelled.length > 0 ? totalRevenue / nonCancelled.length : 0;
    const lowStock = products.filter(
      (p) => p.stock > 0 && p.stock <= p.lowStockThreshold
    ).length;
    const outOfStock = products.filter((p) => p.stock === 0).length;
    return {
      totalRevenue,
      totalOrders: orders.length,
      activeProducts: products.filter((p) => p.active).length,
      totalCustomers: customers.length,
      aov,
      lowAndOut: lowStock + outOfStock,
    };
  }, [products, orders, customers]);

  const trendData = useMemo(() => dashboardApi.getRevenueTrend(range), [range]);

  const categoryMix = useMemo(() => {
    return categories.map((cat) => {
      const count = products.filter((p) => p.categoryId === cat.id).length;
      const inventoryVal = products
        .filter((p) => p.categoryId === cat.id)
        .reduce((sum, p) => sum + p.price * p.stock, 0);
      return {
        name: loc(cat.name),
        value: Math.round(inventoryVal),
        products: count,
      };
    });
  }, [categories, products, loc]);

  const lowStockItems = useMemo(
    () =>
      products
        .filter((p) => p.stock <= p.lowStockThreshold)
        .sort((a, b) => a.stock - b.stock),
    [products]
  );

  const kpis = [
    {
      label: t.admin.kpiRevenue,
      value: formatCurrency(metrics.totalRevenue, language),
      delta: '+18.4%',
      icon: DollarSign,
    },
    {
      label: t.admin.kpiOrders,
      value: String(metrics.totalOrders),
      delta: '+12.1%',
      icon: ShoppingCart,
    },
    {
      label: t.admin.kpiProducts,
      value: String(metrics.activeProducts),
      delta: `${products.length} total`,
      icon: Package,
    },
    {
      label: t.admin.kpiCustomers,
      value: String(metrics.totalCustomers),
      delta: '+9.6%',
      icon: Users,
    },
    {
      label: t.admin.kpiAov,
      value: formatCurrency(metrics.aov, language),
      delta: '+4.2%',
      icon: TrendingUp,
    },
    {
      label: t.admin.kpiLowStock,
      value: String(metrics.lowAndOut),
      delta: metrics.lowAndOut > 0 ? 'Action' : 'OK',
      icon: AlertTriangle,
      alert: metrics.lowAndOut > 0,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold text-ink sm:text-4xl">
          {t.admin.overviewTitle}
        </h1>
        <p className="mt-1 text-sm text-muted">{t.admin.overviewSubtitle}</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="flex items-start justify-between rounded-2xl border border-sand bg-surface p-5 shadow-xs"
            >
              <div>
                <div className="text-xs font-medium text-muted">{kpi.label}</div>
                <div className="mt-2 text-2xl font-bold text-ink tabular-nums">
                  {kpi.value}
                </div>
                <span
                  className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    kpi.alert
                      ? 'bg-amber-soft text-amber'
                      : 'bg-sage-soft text-sage'
                  }`}
                >
                  {kpi.delta}
                </span>
              </div>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  kpi.alert
                    ? 'bg-amber-soft text-amber'
                    : 'bg-linen text-accent'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-sand bg-surface p-5 xl:col-span-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink">
                {t.admin.revenueChartTitle}
              </h2>
              <p className="text-xs text-muted">
                {t.admin.revenueChartSubtitle}
              </p>
            </div>
            <div className="inline-flex rounded-full border border-sand bg-alabaster p-1">
              {(
                [
                  { id: '7d', label: t.admin.range7d },
                  { id: '30d', label: t.admin.range30d },
                  { id: '12m', label: t.admin.range12m },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRange(r.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    range === r.id
                      ? 'bg-ink text-alabaster'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trendData}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B4532A" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#B4532A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E2D8" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#645F57', fontSize: 12 }}
                  axisLine={{ stroke: '#E8E2D8' }}
                />
                <YAxis
                  tick={{ fill: '#645F57', fontSize: 12 }}
                  axisLine={{ stroke: '#E8E2D8' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E8E2D8',
                    backgroundColor: '#FFFFFF',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#B4532A"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-sand bg-surface p-5 xl:col-span-4">
          <h2 className="mb-1 text-base font-semibold text-ink">
            {t.admin.categoryChartTitle}
          </h2>
          <p className="mb-4 text-xs text-muted">
            {language === 'ar'
              ? 'قيمة المخزون الحالية حسب القسم'
              : 'Stock value breakdown by department'}
          </p>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryMix}
                layout="vertical"
                margin={{ top: 0, right: 12, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E2D8" />
                <XAxis
                  type="number"
                  tick={{ fill: '#645F57', fontSize: 11 }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={90}
                  tick={{ fill: '#171614', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E8E2D8',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="value" fill="#171614" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Panels */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Recent Orders */}
        <div className="overflow-hidden rounded-2xl border border-sand bg-surface xl:col-span-8">
          <div className="flex items-center justify-between border-b border-sand px-5 py-4">
            <h2 className="text-base font-semibold text-ink">
              {t.admin.recentOrdersTitle}
            </h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              <span>{t.home.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-sm">
              <thead className="bg-alabaster text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 text-start">{t.orders.orderNo}</th>
                  <th className="px-5 py-3 text-start">{t.admin.navCustomers}</th>
                  <th className="px-5 py-3 text-start">{t.orders.date}</th>
                  <th className="px-5 py-3 text-start">{t.orders.status}</th>
                  <th className="px-5 py-3 text-end">{t.orders.total}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-alabaster/60">
                    <td className="px-5 py-3 font-semibold text-ink tabular-nums">
                      {order.orderNumber}
                    </td>
                    <td className="px-5 py-3 text-ink-soft">
                      {order.customerName}
                    </td>
                    <td className="px-5 py-3 text-xs text-muted">
                      {formatDate(order.createdAt, language)}
                    </td>
                    <td className="px-5 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-3 text-end font-semibold text-ink tabular-nums">
                      {formatCurrency(order.total, language)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low stock alerts */}
        <div className="rounded-2xl border border-sand bg-surface xl:col-span-4">
          <div className="flex items-center justify-between border-b border-sand px-5 py-4">
            <h2 className="text-base font-semibold text-ink">
              {t.admin.lowStockTitle}
            </h2>
            <Link
              to="/admin/inventory"
              className="text-xs font-semibold text-accent hover:underline"
            >
              {t.admin.manageInventory}
            </Link>
          </div>
          <div className="divide-y divide-sand p-2">
            {lowStockItems.length === 0 ? (
              <p className="p-4 text-sm text-sage">{t.admin.allStockHealthy}</p>
            ) : (
              lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl p-3 hover:bg-alabaster"
                >
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-linen">
                    <ProductImage src={item.images[0]} alt={loc(item.name)} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-ink">
                      {loc(item.name)}
                    </div>
                    <div className="text-[11px] text-muted">{item.sku}</div>
                  </div>
                  <StockStatusBadge
                    stock={item.stock}
                    threshold={item.lowStockThreshold}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
