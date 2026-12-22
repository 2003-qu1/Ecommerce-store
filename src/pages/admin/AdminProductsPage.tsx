import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { ProductImage } from '../../components/common/ProductImage';
import { StockStatusBadge } from '../../components/common/StatusBadge';
import { useLanguage } from '../../context/LanguageContext';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import type { Product } from '../../types';
import { formatCurrency } from '../../utils/format';

interface ProductFormState {
  id: string;
  nameEn: string;
  nameAr: string;
  shortDescEn: string;
  shortDescAr: string;
  sku: string;
  categoryId: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  lowStockThreshold: string;
  imageUrl: string;
  featured: boolean;
  active: boolean;
}

const emptyForm = (defaultCatId: string): ProductFormState => ({
  id: '',
  nameEn: '',
  nameAr: '',
  shortDescEn: '',
  shortDescAr: '',
  sku: `SN-NEW-${Math.floor(100 + Math.random() * 899)}`,
  categoryId: defaultCatId,
  price: '450',
  compareAtPrice: '',
  stock: '10',
  lowStockThreshold: '4',
  imageUrl: '/images/lamp.jpg',
  featured: false,
  active: true,
});

export function AdminProductsPage() {
  const { language, t, tf, loc } = useLanguage();
  const { products, categories, saveProduct, deleteProduct } = useStoreData();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrigin, setEditingOrigin] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormState>(
    emptyForm(categories[0]?.id || 'cat-lighting')
  );
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (term) {
        const hay = `${p.name.en} ${p.name.ar} ${p.sku}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [products, query, catFilter]);

  const openCreate = () => {
    setEditingOrigin(null);
    setForm(emptyForm(categories[0]?.id || 'cat-lighting'));
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingOrigin(product);
    setForm({
      id: product.id,
      nameEn: product.name.en,
      nameAr: product.name.ar,
      shortDescEn: product.shortDescription.en,
      shortDescAr: product.shortDescription.ar,
      sku: product.sku,
      categoryId: product.categoryId,
      price: String(product.price),
      compareAtPrice: product.compareAtPrice
        ? String(product.compareAtPrice)
        : '',
      stock: String(product.stock),
      lowStockThreshold: String(product.lowStockThreshold),
      imageUrl: product.images[0] || '/images/lamp.jpg',
      featured: product.featured,
      active: product.active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameEn.trim() || !form.sku.trim()) return;

    const slugBase = form.nameEn
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const payload: Product = {
      id: editingOrigin?.id || `prod-${Date.now()}`,
      slug: editingOrigin?.slug || `${slugBase}-${Date.now().toString(36)}`,
      sku: form.sku.trim(),
      name: {
        en: form.nameEn.trim(),
        ar: form.nameAr.trim() || form.nameEn.trim(),
      },
      shortDescription: {
        en: form.shortDescEn.trim() || form.nameEn.trim(),
        ar: form.shortDescAr.trim() || form.nameAr.trim() || form.nameEn.trim(),
      },
      description:
        editingOrigin?.description || {
          en: form.shortDescEn.trim() || form.nameEn.trim(),
          ar: form.shortDescAr.trim() || form.nameAr.trim() || form.nameEn.trim(),
        },
      categoryId: form.categoryId,
      price: Math.max(0, Number(form.price) || 0),
      compareAtPrice: form.compareAtPrice
        ? Math.max(0, Number(form.compareAtPrice))
        : undefined,
      rating: editingOrigin?.rating ?? 5,
      reviewCount: editingOrigin?.reviewCount ?? 0,
      stock: Math.max(0, Math.floor(Number(form.stock) || 0)),
      lowStockThreshold: Math.max(
        0,
        Math.floor(Number(form.lowStockThreshold) || 4)
      ),
      images: [
        form.imageUrl.trim() || '/images/lamp.jpg',
        ...(editingOrigin?.images.slice(1) || []),
      ],
      colors: editingOrigin?.colors || [
        { id: 'default', name: { en: 'Natural', ar: 'طبيعي' }, hex: '#C7B8A5' },
      ],
      sizes: editingOrigin?.sizes,
      badges: editingOrigin?.badges || ['new'],
      featured: form.featured,
      active: form.active,
      specs: editingOrigin?.specs || [],
      reviews: editingOrigin?.reviews || [],
      createdAt:
        editingOrigin?.createdAt || new Date().toISOString().slice(0, 10),
    };

    await saveProduct(payload);
    setModalOpen(false);
    showToast(t.admin.productSaved, 'success');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteProduct(deleteTarget.id);
    setDeleteTarget(null);
    showToast(t.admin.productDeleted, 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-ink sm:text-4xl">
            {t.admin.productsTitle}
          </h1>
          <p className="mt-1 text-sm text-muted">{t.admin.productsSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-alabaster transition hover:bg-accent"
        >
          <Plus className="h-4 w-4" />
          <span>{t.admin.addProduct}</span>
        </button>
      </div>

      {/* Filters */}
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
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-full border border-sand-dark bg-surface px-4 py-2.5 text-sm font-medium focus:border-accent focus:outline-none"
        >
          <option value="all">{t.shop.allCategories}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {loc(cat.name)}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-sand bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-alabaster text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3.5 text-start">{t.admin.navProducts}</th>
                <th className="px-4 py-3.5 text-start">{t.admin.sku}</th>
                <th className="px-4 py-3.5 text-start">{t.admin.category}</th>
                <th className="px-4 py-3.5 text-start">{t.admin.price}</th>
                <th className="px-4 py-3.5 text-start">{t.admin.stock}</th>
                <th className="px-4 py-3.5 text-start">{t.common.status}</th>
                <th className="px-5 py-3.5 text-end">{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {filtered.map((product) => {
                const cat = categories.find((c) => c.id === product.categoryId);
                return (
                  <tr key={product.id} className="hover:bg-alabaster/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-linen">
                          <ProductImage
                            src={product.images[0]}
                            alt={loc(product.name)}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-ink">
                            {loc(product.name)}
                          </div>
                          {product.featured && (
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                              {t.admin.featured}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-muted">
                      {product.sku}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {cat ? loc(cat.name) : '—'}
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink tabular-nums">
                      {formatCurrency(product.price, language)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold tabular-nums">
                          {product.stock}
                        </span>
                        <StockStatusBadge
                          stock={product.stock}
                          threshold={product.lowStockThreshold}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.active
                            ? 'bg-sage-soft text-sage'
                            : 'bg-linen text-muted'
                        }`}
                      >
                        {product.active ? t.admin.active : t.admin.inactive}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-end">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          aria-label={t.admin.editProduct}
                          className="rounded-lg p-2 text-muted transition hover:bg-linen hover:text-ink"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          aria-label={t.admin.deleteProduct}
                          className="rounded-lg p-2 text-muted transition hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingOrigin ? t.admin.editProduct : t.admin.addProduct}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.nameEn} *
              </label>
              <input
                required
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.nameAr}
              </label>
              <input
                dir="rtl"
                value={form.nameAr}
                onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.shortDescEn}
              </label>
              <input
                value={form.shortDescEn}
                onChange={(e) =>
                  setForm({ ...form, shortDescEn: e.target.value })
                }
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.shortDescAr}
              </label>
              <input
                dir="rtl"
                value={form.shortDescAr}
                onChange={(e) =>
                  setForm({ ...form, shortDescAr: e.target.value })
                }
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.sku} *
              </label>
              <input
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.category}
              </label>
              <select
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {loc(cat.name)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.price} *
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.comparePrice}
              </label>
              <input
                type="number"
                min={0}
                value={form.compareAtPrice}
                onChange={(e) =>
                  setForm({ ...form, compareAtPrice: e.target.value })
                }
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.stock} *
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.threshold}
              </label>
              <input
                type="number"
                min={0}
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowStockThreshold: e.target.value })
                }
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.imageUrl}
              </label>
              <input
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
                className="h-4 w-4 accent-accent"
              />
              <span>{t.admin.featured}</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="h-4 w-4 accent-accent"
              />
              <span>{t.admin.active}</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 border-t border-sand pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full border border-sand-dark px-5 py-2 text-xs font-semibold text-ink"
            >
              {t.admin.cancel}
            </button>
            <button
              type="submit"
              className="rounded-full bg-ink px-6 py-2 text-xs font-semibold text-alabaster hover:bg-accent"
            >
              {t.admin.save}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={t.admin.deleteConfirmTitle}
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-muted">
          {deleteTarget
            ? tf(t.admin.deleteConfirmBody, { name: loc(deleteTarget.name) })
            : ''}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="rounded-full border border-sand-dark px-5 py-2 text-xs font-semibold text-ink"
          >
            {t.admin.cancel}
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            className="rounded-full bg-danger px-5 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            {t.admin.delete}
          </button>
        </div>
      </Modal>
    </div>
  );
}
