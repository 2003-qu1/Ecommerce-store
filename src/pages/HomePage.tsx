import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/product/ProductCard';
import { ProductImage } from '../components/common/ProductImage';
import { RatingStars } from '../components/common/RatingStars';
import { useLanguage } from '../context/LanguageContext';
import { useStoreData } from '../context/StoreDataContext';
import { useToast } from '../context/ToastContext';
import { newsletterApi } from '../services/api';
import { formatCurrency } from '../utils/format';

export function HomePage() {
  const { language, t, tf, loc } = useLanguage();
  const { products, categories } = useStoreData();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'bestsellers' | 'new' | 'sale'>(
    'bestsellers'
  );
  const [email, setEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const activeProducts = useMemo(
    () => products.filter((p) => p.active),
    [products]
  );

  const featuredProducts = useMemo(
    () => activeProducts.filter((p) => p.featured).slice(0, 4),
    [activeProducts]
  );

  const tabProducts = useMemo(() => {
    if (activeTab === 'new') {
      return activeProducts.filter((p) => p.badges.includes('new')).slice(0, 4);
    }
    if (activeTab === 'sale') {
      return activeProducts
        .filter((p) => p.compareAtPrice && p.compareAtPrice > p.price)
        .slice(0, 4);
    }
    return activeProducts
      .filter((p) => p.badges.includes('bestseller'))
      .slice(0, 4);
  }, [activeProducts, activeTab]);

  const heroPick =
    activeProducts.find((p) => p.id === 'prod-aura-lamp') ?? activeProducts[0];

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNewsletterMsg({ type: 'error', text: t.home.newsletterError });
      return;
    }
    setSubmitting(true);
    await newsletterApi.subscribe(cleaned);
    setSubmitting(false);
    setEmail('');
    setNewsletterMsg({ type: 'success', text: t.home.newsletterSuccess });
    showToast(t.home.newsletterSuccess, 'success');
  };

  const testimonials = [
    {
      author: language === 'ar' ? 'لينا المنصور' : 'Lina Al-Mansoor',
      city: language === 'ar' ? 'الرياض' : 'Riyadh',
      quote:
        language === 'ar'
          ? 'مصباح أورا ومزهريات تيرا غيّروا إحساس غرفة المعيشة بالكامل. خامات دافئة وتشطيب متقن يستحق كل ريال.'
          : 'The Aura Lamp and Terra vases transformed our entire living room. Tactile finishes and thoughtful warmth in every detail.',
    },
    {
      author: language === 'ar' ? 'عمر حداد' : 'Omar Haddad',
      city: language === 'ar' ? 'دبي' : 'Dubai',
      quote:
        language === 'ar'
          ? 'سماعات فيلوم مريحة جداً في السفر وصوتها متوازن بشكل مذهل، وتصميمها يبدو كقطعة فنية على المكتب.'
          : 'Velum headphones are remarkably balanced on flights and genuinely look like an architectural object resting on my desk.',
    },
    {
      author: language === 'ar' ? 'نورة القحطاني' : 'Noura Al-Qahtani',
      city: language === 'ar' ? 'جدة' : 'Jeddah',
      quote:
        language === 'ar'
          ? 'طقم تقطير القهوة أتيليه أصبح جزءاً أساسياً من صباحي. تجربة التغليف والاهتمام بالتفاصيل راقية للغاية.'
          : 'The Atelier pour-over set turned my morning coffee into a ritual. Unboxing felt quiet, considered, and luxurious.',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-sand bg-linen">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          {/* Editorial Copy */}
          <div className="space-y-6 lg:col-span-6 animate-slide-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-sand-dark bg-surface px-3.5 py-1.5 text-xs font-semibold text-accent shadow-xs">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.home.heroEyebrow}</span>
            </span>

            <h1 className="font-editorial text-5xl leading-[1.06] font-semibold tracking-tight text-ink sm:text-6xl lg:text-[68px]">
              {t.home.heroTitle}{' '}
              <span className="italic text-accent font-medium">
                {t.home.heroTitleItalic}
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {t.home.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-alabaster transition hover:bg-accent"
              >
                <span>{t.home.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <a
                href="#categories"
                className="inline-flex items-center gap-2 rounded-full border border-sand-dark bg-surface px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-ink"
              >
                <span>{t.home.heroSecondaryCta}</span>
              </a>
            </div>

            <dl className="grid max-w-md grid-cols-3 gap-6 border-t border-sand-dark/70 pt-6">
              <div>
                <dt className="text-xs text-muted">{t.home.heroStat1Label}</dt>
                <dd className="mt-1 font-editorial text-2xl font-semibold text-ink tabular-nums sm:text-3xl">
                  {t.home.heroStat1Value}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t.home.heroStat2Label}</dt>
                <dd className="mt-1 font-editorial text-2xl font-semibold text-ink tabular-nums sm:text-3xl">
                  {t.home.heroStat2Value}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t.home.heroStat3Label}</dt>
                <dd className="mt-1 font-editorial text-2xl font-semibold text-ink tabular-nums sm:text-3xl">
                  {t.home.heroStat3Value}
                </dd>
              </div>
            </dl>
          </div>

          {/* Hero Visual Composition */}
          <div className="relative lg:col-span-6">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-8 overflow-hidden rounded-3xl border border-sand bg-surface shadow-[var(--shadow-card)]">
                <div className="aspect-[4/5]">
                  <ProductImage
                    src="/images/lamp.jpg"
                    alt={t.home.heroCardTitle}
                    loading="eager"
                  />
                </div>
              </div>
              <div className="col-span-4 flex flex-col gap-4">
                <div className="flex-1 overflow-hidden rounded-2xl border border-sand bg-surface shadow-xs">
                  <ProductImage
                    src="/images/vase.jpg"
                    alt="Terra Ceramic Vase Duo"
                    loading="eager"
                  />
                </div>
                <div className="flex-1 overflow-hidden rounded-2xl border border-sand bg-surface shadow-xs">
                  <ProductImage
                    src="/images/headphones.jpg"
                    alt="Velum ANC Headphones"
                    loading="eager"
                  />
                </div>
              </div>
            </div>

            {/* Floating Editor Pick Card */}
            {heroPick && (
              <Link
                to={`/products/${heroPick.slug}`}
                className="absolute -bottom-5 start-4 flex items-center gap-3 rounded-2xl border border-sand bg-surface/95 p-3 shadow-[var(--shadow-card)] backdrop-blur-sm transition hover:-translate-y-0.5 sm:start-6"
              >
                <div className="h-12 w-12 overflow-hidden rounded-xl bg-linen">
                  <ProductImage
                    src={heroPick.images[0]}
                    alt={loc(heroPick.name)}
                    loading="eager"
                  />
                </div>
                <div className="pe-2">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                    {t.home.heroCardTag}
                  </div>
                  <div className="text-sm font-semibold text-ink">
                    {loc(heroPick.name)}
                  </div>
                  <div className="text-xs font-medium text-muted tabular-nums">
                    {formatCurrency(heroPick.price, language)}
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section
        id="categories"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {t.home.categoriesEyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-ink sm:text-4xl">
              {t.home.categoriesTitle}
            </h2>
            <p className="mt-2 max-w-lg text-sm text-muted">
              {t.home.categoriesSubtitle}
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink transition hover:text-accent"
          >
            <span>{t.home.viewAll}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => {
            const count = activeProducts.filter(
              (p) => p.categoryId === cat.id
            ).length;
            return (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-sand bg-surface transition hover:-translate-y-1 hover:border-sand-dark hover:shadow-[var(--shadow-card)]"
              >
                <div className="aspect-[4/5] overflow-hidden bg-linen">
                  <ProductImage
                    src={cat.image}
                    alt={loc(cat.name)}
                    className="transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3.5 text-center">
                  <h3 className="text-sm font-semibold text-ink transition group-hover:text-accent">
                    {loc(cat.name)}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">
                    {tf(t.home.itemsCount, { count })}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Collection */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {t.home.featuredEyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-ink sm:text-4xl">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-2 max-w-lg text-sm text-muted">
              {t.home.featuredSubtitle}
            </p>
          </div>
          <Link
            to="/shop?featured=true"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink transition hover:text-accent"
          >
            <span>{t.home.viewAll}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Material Story Split Banner */}
      <section className="border-y border-sand bg-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-20">
          <div className="overflow-hidden rounded-3xl border border-sand bg-linen shadow-[var(--shadow-card)]">
            <div className="aspect-[4/3]">
              <ProductImage
                src="/images/craftsmanship.jpg"
                alt={t.home.storyTitle}
              />
            </div>
          </div>

          <div className="space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {t.home.storyEyebrow}
            </p>
            <h2 className="font-editorial text-3xl leading-tight font-semibold text-ink sm:text-4xl lg:text-5xl">
              {t.home.storyTitle}
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              {t.home.storyBody}
            </p>

            <div className="space-y-4 pt-2">
              {[
                { title: t.home.storyPoint1Title, body: t.home.storyPoint1Body },
                { title: t.home.storyPoint2Title, body: t.home.storyPoint2Body },
                { title: t.home.storyPoint3Title, body: t.home.storyPoint3Body },
              ].map((pt) => (
                <div key={pt.title} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sage" />
                  <div>
                    <h3 className="text-sm font-semibold text-ink">{pt.title}</h3>
                    <p className="text-xs leading-relaxed text-muted">{pt.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-obsidian px-6 py-3 text-sm font-semibold text-alabaster transition hover:bg-accent"
            >
              <span>{t.home.storyCta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>

      {/* Tabbed Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="font-editorial text-3xl font-semibold text-ink sm:text-4xl">
            {t.home.tabsTitle}
          </h2>

          <div
            className="inline-flex rounded-full border border-sand bg-surface p-1"
            role="tablist"
          >
            {(
              [
                { id: 'bestsellers', label: t.home.tabBestsellers },
                { id: 'new', label: t.home.tabNew },
                { id: 'sale', label: t.home.tabSale },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  activeTab === tab.id
                    ? 'bg-ink text-alabaster'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {tabProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Values Strip */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Truck,
              title: t.home.valuesShippingTitle,
              body: t.home.valuesShippingBody,
            },
            {
              icon: ShieldCheck,
              title: t.home.valuesWarrantyTitle,
              body: t.home.valuesWarrantyBody,
            },
            {
              icon: RefreshCw,
              title: t.home.valuesReturnsTitle,
              body: t.home.valuesReturnsBody,
            },
            {
              icon: Layers,
              title: t.home.valuesDemoTitle,
              body: t.home.valuesDemoBody,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-sand bg-surface p-5"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-sand bg-linen/70 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {t.home.testimonialsEyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-ink sm:text-4xl">
              {t.home.testimonialsTitle}
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.map((item) => (
              <blockquote
                key={item.author}
                className="flex flex-col rounded-2xl border border-sand bg-surface p-6 shadow-xs"
              >
                <RatingStars rating={5} />
                <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-soft">
                  “{item.quote}”
                </p>
                <footer className="mt-5 border-t border-sand pt-4 text-xs">
                  <div className="font-semibold text-ink">{item.author}</div>
                  <div className="text-muted">{item.city}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-sand bg-surface p-8 text-center shadow-[var(--shadow-card)] sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            {t.home.newsletterEyebrow}
          </p>
          <h2 className="mt-2 font-editorial text-3xl font-semibold text-ink sm:text-4xl">
            {t.home.newsletterTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
            {t.home.newsletterSubtitle}
          </p>

          <form
            onSubmit={handleNewsletter}
            noValidate
            className="mx-auto mt-7 flex max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (newsletterMsg) setNewsletterMsg(null);
              }}
              placeholder={t.home.newsletterPlaceholder}
              aria-label={t.home.newsletterPlaceholder}
              className="flex-1 rounded-full border border-sand-dark bg-alabaster px-5 py-3 text-sm text-ink placeholder:text-muted-light focus:border-accent focus:bg-surface focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-ink px-7 py-3 text-sm font-semibold text-alabaster transition hover:bg-accent disabled:opacity-60"
            >
              {t.home.newsletterCta}
            </button>
          </form>

          {newsletterMsg && (
            <p
              className={`mt-3 text-xs font-medium ${
                newsletterMsg.type === 'error' ? 'text-danger' : 'text-sage'
              }`}
            >
              {newsletterMsg.text}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
