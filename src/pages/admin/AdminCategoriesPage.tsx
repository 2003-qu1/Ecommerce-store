import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { ProductImage } from '../../components/common/ProductImage';
import { useLanguage } from '../../context/LanguageContext';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import type { Category } from '../../types';

export function AdminCategoriesPage() {
  const { t, tf, loc } = useLanguage();
  const { categories, products, saveCategory, deleteCategory } = useStoreData();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [slug, setSlug] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descAr, setDescAr] = useState('');
  const [image, setImage] = useState('/images/vase.jpg');

  const openCreate = () => {
    setEditing(null);
    setNameEn('');
    setNameAr('');
    setSlug('');
    setDescEn('');
    setDescAr('');
    setImage('/images/vase.jpg');
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setNameEn(cat.name.en);
    setNameAr(cat.name.ar);
    setSlug(cat.slug);
    setDescEn(cat.description.en);
    setDescAr(cat.description.ar);
    setImage(cat.image);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim()) return;
    const computedSlug =
      slug.trim() ||
      nameEn
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');

    await saveCategory({
      id: editing?.id || `cat-${Date.now()}`,
      slug: computedSlug,
      name: {
        en: nameEn.trim(),
        ar: nameAr.trim() || nameEn.trim(),
      },
      description: {
        en: descEn.trim(),
        ar: descAr.trim() || descEn.trim(),
      },
      image: image.trim() || '/images/vase.jpg',
      featured: editing?.featured ?? true,
    });
    setModalOpen(false);
    showToast(t.admin.categorySaved, 'success');
  };

  const handleDelete = async (cat: Category) => {
    try {
      await deleteCategory(cat.id);
      showToast(t.admin.categoryDeleted, 'info');
    } catch {
      showToast(t.admin.cannotDeleteCategory, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-ink sm:text-4xl">
            {t.admin.categoriesTitle}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {t.admin.categoriesSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-alabaster transition hover:bg-accent"
        >
          <Plus className="h-4 w-4" />
          <span>{t.admin.addCategory}</span>
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <article
              key={cat.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-sand bg-surface"
            >
              <div className="aspect-[16/10] bg-linen">
                <ProductImage src={cat.image} alt={loc(cat.name)} />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-ink">
                      {loc(cat.name)}
                    </h2>
                    <p className="text-xs text-muted">/{cat.slug}</p>
                  </div>
                  <span className="rounded-full bg-linen px-2.5 py-0.5 text-xs font-semibold text-ink">
                    {tf(t.home.itemsCount, { count })}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-muted">
                  {loc(cat.description)}
                </p>
                <div className="mt-4 flex justify-end gap-1.5 border-t border-sand pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="inline-flex items-center gap-1 rounded-full border border-sand-dark px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>{t.common.edit}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    className="inline-flex items-center gap-1 rounded-full border border-sand-dark px-3 py-1.5 text-xs font-semibold text-danger hover:border-danger hover:bg-danger-soft"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>{t.admin.delete}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.admin.editCategory : t.admin.addCategory}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.nameEn} *
              </label>
              <input
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.nameAr}
              </label>
              <input
                dir="rtl"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.slug}
              </label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="lighting"
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.shortDescEn}
              </label>
              <textarea
                rows={2}
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.shortDescAr}
              </label>
              <textarea
                dir="rtl"
                rows={2}
                value={descAr}
                onChange={(e) => setDescAr(e.target.value)}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-muted">
                {t.admin.imageUrl}
              </label>
              <input
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2 text-sm"
              />
            </div>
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
    </div>
  );
}
