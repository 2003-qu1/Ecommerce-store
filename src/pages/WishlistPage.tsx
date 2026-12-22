import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ProductImage } from '../components/common/ProductImage';
import { StockStatusBadge } from '../components/common/StatusBadge';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useStoreData } from '../context/StoreDataContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { formatCurrency } from '../utils/format';

export function WishlistPage() {
  const { language, t, loc } = useLanguage();
  const { products } = useStoreData();
  const { ids, removeItem } = useWishlist();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const savedProducts = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const moveOne = (id: string) => {
    const product = products.find((p) => p.id === id);
    if (!product || product.stock === 0) return;
    addItem(product.id, 1, product.colors[0]?.id, product.sizes?.[0]?.en, false);
    removeItem(product.id);
    showToast(`${loc(product.name)} — ${t.product.addedToCart}`, 'success');
  };

  const moveAll = () => {
    let moved = 0;
    savedProducts.forEach((p) => {
      if (p.stock > 0) {
        addItem(p.id, 1, p.colors[0]?.id, p.sizes?.[0]?.en, false);
        removeItem(p.id);
        moved += 1;
      }
    });
    if (moved > 0) showToast(t.wishlist.movedAll, 'success');
  };

  if (savedProducts.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
        <EmptyState
          icon={<Heart className="h-6 w-6" />}
          title={t.wishlist.emptyTitle}
          body={t.wishlist.emptyBody}
          actionLabel={t.cart.continueShopping}
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-sand pb-6">
        <div>
          <h1 className="font-editorial text-4xl font-semibold text-ink sm:text-5xl">
            {t.wishlist.title}
          </h1>
          <p className="mt-2 text-sm text-muted">{t.wishlist.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={moveAll}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-alabaster transition hover:bg-accent"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>{t.wishlist.moveAllToCart}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {savedProducts.map((product) => (
          <article
            key={product.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-sand bg-surface"
          >
            <Link
              to={`/products/${product.slug}`}
              className="aspect-square overflow-hidden bg-linen"
            >
              <ProductImage
                src={product.images[0]}
                alt={loc(product.name)}
                className="transition duration-500 hover:scale-105"
              />
            </Link>

            <div className="flex flex-1 flex-col p-4">
              <div className="mb-2">
                <StockStatusBadge
                  stock={product.stock}
                  threshold={product.lowStockThreshold}
                />
              </div>
              <Link
                to={`/products/${product.slug}`}
                className="text-sm font-semibold text-ink hover:text-accent"
              >
                {loc(product.name)}
              </Link>
              <div className="mt-1 text-sm font-semibold text-ink tabular-nums">
                {formatCurrency(product.price, language)}
              </div>

              <div className="mt-auto flex items-center gap-2 pt-4">
                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={() => moveOne(product.id)}
                  className="flex-1 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-alabaster transition hover:bg-accent disabled:opacity-45"
                >
                  {t.wishlist.moveToCart}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    removeItem(product.id);
                    showToast(t.product.removedFromWishlist, 'info');
                  }}
                  aria-label={t.wishlist.remove}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-sand text-muted transition hover:border-danger hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
