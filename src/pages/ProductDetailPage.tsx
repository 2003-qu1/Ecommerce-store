import { useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ProductImage } from '../components/common/ProductImage';
import { RatingStars } from '../components/common/RatingStars';
import { StockStatusBadge } from '../components/common/StatusBadge';
import { ProductCard } from '../components/product/ProductCard';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useStoreData } from '../context/StoreDataContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import {
  calculateDiscountPercent,
  formatCurrency,
  formatDate,
} from '../utils/format';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { language, t, tf, loc } = useLanguage();
  const { products, categories, addProductReview } = useStoreData();
  const { addItem } = useCart();
  const { hasItem, toggleItem } = useWishlist();
  const { showToast } = useToast();

  const product = useMemo(
    () => products.find((p) => p.slug === slug),
    [products, slug]
  );

  const [activeImage, setActiveImage] = useState(0);
  const [selectedColorId, setSelectedColorId] = useState<string | undefined>();
  const [selectedSize, setSelectedSize] = useState<string | undefined>();
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<
    'description' | 'specs' | 'shipping' | 'reviews'
  >('description');

  // Demo review form state
  const [revName, setRevName] = useState('');
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revError, setRevError] = useState('');

  useEffect(() => {
    if (!product) return;
    setActiveImage(0);
    setSelectedColorId(product.colors[0]?.id);
    setSelectedSize(product.sizes?.[0]?.en);
    setQuantity(1);
    setActiveTab('description');
  }, [product?.id]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title={t.product.notFoundTitle}
          body={t.product.notFoundBody}
          actionLabel={t.product.backToShop}
          actionTo="/shop"
        />
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const saved = hasItem(product.id);
  const outOfStock = product.stock === 0;
  const discount = calculateDiscountPercent(
    product.price,
    product.compareAtPrice
  );
  const related = products
    .filter(
      (p) =>
        p.active &&
        p.id !== product.id &&
        (p.categoryId === product.categoryId || p.featured)
    )
    .slice(0, 4);

  const selectedColor = product.colors.find((c) => c.id === selectedColorId);

  const handleAddToCart = (goToCheckout = false) => {
    if (outOfStock) return;
    addItem(
      product.id,
      quantity,
      selectedColorId,
      selectedSize,
      !goToCheckout
    );
    showToast(`${loc(product.name)} — ${t.product.addedToCart}`, 'success');
    if (goToCheckout) navigate('/checkout');
  };

  const handleWishlist = () => {
    const added = toggleItem(product.id);
    showToast(
      added ? t.product.addedToWishlist : t.product.removedFromWishlist,
      'info'
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revTitle.trim() || !revComment.trim()) {
      setRevError(t.product.reviewValidation);
      return;
    }
    setRevError('');
    await addProductReview(product.id, {
      id: `rev-${Date.now()}`,
      author: revName.trim(),
      rating: revRating,
      date: new Date().toISOString().slice(0, 10),
      title: { en: revTitle.trim(), ar: revTitle.trim() },
      comment: { en: revComment.trim(), ar: revComment.trim() },
      verified: true,
    });
    setRevName('');
    setRevTitle('');
    setRevComment('');
    setRevRating(5);
    showToast(t.product.reviewSubmitted, 'success');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted"
      >
        <Link to="/" className="hover:text-ink">
          {t.nav.home}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
        <Link to="/shop" className="hover:text-ink">
          {t.nav.shop}
        </Link>
        {category && (
          <>
            <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
            <Link to={`/shop?category=${category.slug}`} className="hover:text-ink">
              {loc(category.name)}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
        <span className="font-medium text-ink">{loc(product.name)}</span>
      </nav>

      {/* Main Grid */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-sand bg-linen">
            <div className="aspect-square">
              <ProductImage
                src={product.images[activeImage] ?? product.images[0]}
                alt={loc(product.name)}
                loading="eager"
              />
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-20 w-20 overflow-hidden rounded-xl border-2 bg-linen transition ${
                    activeImage === idx
                      ? 'border-accent'
                      : 'border-sand hover:border-sand-dark'
                  }`}
                >
                  <ProductImage
                    src={img}
                    alt={`${loc(product.name)} ${idx + 1}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StockStatusBadge
                stock={product.stock}
                threshold={product.lowStockThreshold}
              />
              {discount > 0 && (
                <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                  {tf(t.product.savePercent, { percent: discount })}
                </span>
              )}
              <span className="text-xs text-muted">
                {t.product.sku}: {product.sku}
              </span>
            </div>

            <h1 className="font-editorial text-3xl font-semibold text-ink sm:text-4xl lg:text-[42px] lg:leading-tight">
              {loc(product.name)}
            </h1>

            <div className="flex items-center gap-4">
              <RatingStars
                rating={product.rating}
                count={product.reviewCount}
                size="md"
              />
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="text-xs font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
              >
                {tf(t.product.reviewsCount, { count: product.reviewCount })}
              </button>
            </div>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-2xl font-bold text-ink tabular-nums sm:text-3xl">
                {formatCurrency(product.price, language)}
              </span>
              {product.compareAtPrice &&
                product.compareAtPrice > product.price && (
                  <span className="text-base text-muted-light line-through tabular-nums">
                    {formatCurrency(product.compareAtPrice, language)}
                  </span>
                )}
            </div>

            <p className="text-sm leading-relaxed text-muted sm:text-base">
              {loc(product.shortDescription)}
            </p>
          </div>

          {/* Colors */}
          {product.colors.length > 0 && (
            <div className="space-y-2.5 border-t border-sand pt-5">
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                {t.product.color}:{' '}
                <span className="normal-case text-ink">
                  {selectedColor ? loc(selectedColor.name) : ''}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const active = color.id === selectedColorId;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setSelectedColorId(color.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                        active
                          ? 'border-ink bg-ink text-alabaster'
                          : 'border-sand-dark bg-surface text-ink hover:border-ink'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{loc(color.name)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sizes */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                {t.product.size}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sizeObj) => {
                  const active = selectedSize === sizeObj.en;
                  return (
                    <button
                      key={sizeObj.en}
                      type="button"
                      onClick={() => setSelectedSize(sizeObj.en)}
                      className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-ink bg-ink text-alabaster'
                          : 'border-sand-dark bg-surface text-ink hover:border-ink'
                      }`}
                    >
                      {loc(sizeObj)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Actions */}
          <div className="space-y-3 border-t border-sand pt-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-sand-dark bg-surface">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={outOfStock || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="p-3 text-ink transition hover:text-accent disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-9 text-center text-sm font-semibold tabular-nums">
                  {outOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, q + 1))
                  }
                  disabled={outOfStock || quantity >= product.stock}
                  aria-label="Increase quantity"
                  className="p-3 text-ink transition hover:text-accent disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => handleAddToCart(false)}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-alabaster transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {outOfStock ? t.product.outOfStock : t.product.addToCart}
                </span>
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                aria-label={
                  saved
                    ? t.product.removeFromWishlist
                    : t.product.addToWishlist
                }
                className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${
                  saved
                    ? 'border-accent bg-accent text-white'
                    : 'border-sand-dark bg-surface text-ink hover:border-accent hover:text-accent'
                }`}
              >
                <Heart className={`h-5 w-5 ${saved ? 'fill-current' : ''}`} />
              </button>
            </div>

            {!outOfStock && (
              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                className="w-full rounded-full border border-ink bg-surface px-6 py-3 text-sm font-semibold text-ink transition hover:bg-linen"
              >
                {t.product.buyNow}
              </button>
            )}
          </div>

          {/* Trust notes */}
          <div className="grid gap-3 rounded-2xl border border-sand bg-surface p-4 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 text-xs text-ink-soft">
              <Truck className="h-4 w-4 shrink-0 text-accent" />
              <span>{t.home.valuesShippingTitle}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-ink-soft">
              <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
              <span>{t.home.valuesWarrantyTitle}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-ink-soft">
              <RefreshCw className="h-4 w-4 shrink-0 text-accent" />
              <span>{t.home.valuesReturnsTitle}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-14">
        <div
          className="no-scrollbar flex gap-2 overflow-x-auto border-b border-sand"
          role="tablist"
        >
          {(
            [
              { id: 'description', label: t.product.description },
              { id: 'specs', label: t.product.specifications },
              { id: 'shipping', label: t.product.shippingReturns },
              {
                id: 'reviews',
                label: `${t.product.reviews} (${product.reviewCount})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? 'border-accent text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="py-6">
          {activeTab === 'description' && (
            <p className="max-w-3xl text-sm leading-relaxed text-ink-soft sm:text-base">
              {loc(product.description)}
            </p>
          )}

          {activeTab === 'specs' && (
            <div className="max-w-2xl overflow-hidden rounded-2xl border border-sand bg-surface">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-sand">
                  {product.specs.map((spec, i) => (
                    <tr key={i} className="hover:bg-alabaster/70">
                      <th className="w-1/3 bg-linen/60 px-5 py-3.5 text-start font-semibold text-ink">
                        {loc(spec.label)}
                      </th>
                      <td className="px-5 py-3.5 text-ink-soft">
                        {loc(spec.value)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'shipping' && (
            <ul className="max-w-2xl space-y-3 text-sm text-ink-soft">
              <li className="flex items-start gap-2.5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{t.product.shippingInfo1}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{t.product.shippingInfo2}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{t.product.shippingInfo3}</span>
              </li>
            </ul>
          )}

          {activeTab === 'reviews' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                {product.reviews.length === 0 ? (
                  <p className="rounded-2xl border border-sand bg-surface p-6 text-sm text-muted">
                    {language === 'ar'
                      ? 'كن أول من يضيف تقييماً تجريبياً لهذا المنتج.'
                      : 'Be the first to share a demo review for this piece.'}
                  </p>
                ) : (
                  product.reviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="rounded-2xl border border-sand bg-surface p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-ink">
                            {rev.author}
                          </span>
                          {rev.verified && (
                            <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-semibold text-sage">
                              {t.product.verifiedPurchase}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-muted">
                          {formatDate(rev.date, language)}
                        </span>
                      </div>
                      <div className="mt-1.5">
                        <RatingStars rating={rev.rating} />
                      </div>
                      <h4 className="mt-2.5 text-sm font-semibold text-ink">
                        {loc(rev.title)}
                      </h4>
                      <p className="mt-1 text-sm leading-relaxed text-muted">
                        {loc(rev.comment)}
                      </p>
                    </article>
                  ))
                )}
              </div>

              {/* Write Demo Review */}
              <form
                onSubmit={handleReviewSubmit}
                className="space-y-4 rounded-2xl border border-sand bg-surface p-6 lg:col-span-5"
              >
                <h3 className="text-base font-semibold text-ink">
                  {t.product.writeReview}
                </h3>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.product.reviewRating}
                  </label>
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2.5 text-sm text-ink"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.product.reviewName}
                  </label>
                  <input
                    type="text"
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2.5 text-sm text-ink"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.product.reviewTitle}
                  </label>
                  <input
                    type="text"
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2.5 text-sm text-ink"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.product.reviewComment}
                  </label>
                  <textarea
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    className="w-full rounded-xl border border-sand-dark bg-alabaster px-3.5 py-2.5 text-sm text-ink"
                  />
                </div>

                {revError && <p className="text-xs text-danger">{revError}</p>}

                <button
                  type="submit"
                  className="w-full rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-alabaster transition hover:bg-accent"
                >
                  {t.product.submitReview}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14 border-t border-sand pt-12">
          <h2 className="mb-8 font-editorial text-3xl font-semibold text-ink">
            {t.product.relatedTitle}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
