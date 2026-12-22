import { Heart, Plus, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useWishlist } from '../../context/WishlistContext';
import type { Product } from '../../types';
import { calculateDiscountPercent, formatCurrency } from '../../utils/format';
import { ProductImage } from '../common/ProductImage';
import { RatingStars } from '../common/RatingStars';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { language, t, loc, tf } = useLanguage();
  const { addItem } = useCart();
  const { hasItem, toggleItem } = useWishlist();
  const { showToast } = useToast();

  const saved = hasItem(product.id);
  const discountPercent = calculateDiscountPercent(
    product.price,
    product.compareAtPrice
  );
  const outOfStock = product.stock === 0;

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleItem(product.id);
    showToast(added ? t.product.addedToWishlist : t.product.removedFromWishlist, 'info');
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem(product.id, 1, product.colors[0]?.id, product.sizes?.[0]?.en, true);
    showToast(`${loc(product.name)} — ${t.product.addedToCart}`, 'success');
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-sand bg-surface transition duration-300 hover:border-sand-dark hover:shadow-[var(--shadow-card)]">
      <div className="relative aspect-square overflow-hidden bg-linen">
        <Link to={`/products/${product.slug}`} className="block h-full w-full">
          <ProductImage
            src={product.images[0]}
            alt={loc(product.name)}
            className="transition duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute start-3 top-3 flex flex-wrap gap-1.5">
          {outOfStock ? (
            <span className="rounded-full bg-obsidian/90 px-2.5 py-1 text-[11px] font-medium text-alabaster">
              {t.product.outOfStock}
            </span>
          ) : (
            <>
              {discountPercent > 0 && (
                <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-white">
                  -{discountPercent}%
                </span>
              )}
              {product.badges.includes('new') && (
                <span className="rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-medium text-ink shadow-xs">
                  {t.product.new}
                </span>
              )}
              {product.badges.includes('limited') && (
                <span className="rounded-full bg-obsidian/90 px-2.5 py-1 text-[11px] font-medium text-alabaster">
                  {t.product.limited}
                </span>
              )}
            </>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={saved ? t.product.removeFromWishlist : t.product.addToWishlist}
          className={`absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition ${
            saved
              ? 'border-accent/20 bg-accent text-white'
              : 'border-white/60 bg-surface/85 text-ink hover:bg-surface hover:text-accent'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
        </button>

        {/* Quick add button */}
        {!outOfStock && (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-2 rounded-full bg-obsidian/92 px-4 py-2.5 text-xs font-semibold text-alabaster opacity-0 backdrop-blur-sm transition duration-200 hover:bg-accent group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100 sm:text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.product.quickAdd}</span>
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <RatingStars rating={product.rating} count={product.reviewCount} />
          {product.colors.length > 0 && (
            <div className="flex items-center gap-1">
              {product.colors.slice(0, 3).map((color) => (
                <span
                  key={color.id}
                  title={loc(color.name)}
                  className="h-3 w-3 rounded-full border border-black/15"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          )}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="text-sm font-semibold text-ink transition hover:text-accent sm:text-[15px]"
        >
          {loc(product.name)}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
          {loc(product.shortDescription)}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold text-ink tabular-nums">
              {formatCurrency(product.price, language)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-muted-light line-through tabular-nums">
                {formatCurrency(product.compareAtPrice, language)}
              </span>
            )}
          </div>

          {product.stock > 0 && product.stock <= product.lowStockThreshold && (
            <span className="text-[11px] font-medium text-amber">
              {tf(t.product.lowStock, { count: product.stock })}
            </span>
          )}

          {/* Mobile quick add icon */}
          {!outOfStock && (
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={t.product.addToCart}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-linen text-ink transition hover:border-accent hover:bg-accent hover:text-white sm:hidden"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
