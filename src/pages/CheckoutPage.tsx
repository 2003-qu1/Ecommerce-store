import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  MapPin,
  ShoppingBag,
  Smartphone,
  Truck,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ProductImage } from '../components/common/ProductImage';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useStoreData } from '../context/StoreDataContext';
import { useToast } from '../context/ToastContext';
import { useProfile } from '../hooks/useProfile';
import { APP_CONFIG } from '../services/config';
import type { Order } from '../types';
import { formatCurrency } from '../utils/format';

type Step = 1 | 2 | 3 | 4;

export function CheckoutPage() {
  const { language, t, loc } = useLanguage();
  const {
    detailedItems,
    subtotal,
    discount,
    promo,
    clearCart,
  } = useCart();
  const { createOrder } = useStoreData();
  const { profile } = useProfile();
  const { showToast } = useToast();

  const defaultAddr =
    profile.addresses.find((a) => a.isDefault) ?? profile.addresses[0];

  const [step, setStep] = useState<Step>(1);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form state
  const [fullName, setFullName] = useState(defaultAddr?.fullName || profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(defaultAddr?.phone || profile.phone);
  const [street, setStreet] = useState(defaultAddr?.street || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [region, setRegion] = useState(defaultAddr?.region || '');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '');
  const [country, setCountry] = useState(defaultAddr?.country || 'Saudi Arabia');
  const [notes, setNotes] = useState('');

  const [deliveryMethod, setDeliveryMethod] = useState<
    'standard' | 'express' | 'pickup'
  >('standard');
  const [paymentMethod, setPaymentMethod] = useState<
    'card_demo' | 'cod_demo' | 'applepay_demo'
  >('card_demo');

  const [cardName, setCardName] = useState(profile.name);
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvc, setCardCvc] = useState('123');

  const computedShipping =
    deliveryMethod === 'pickup'
      ? 0
      : deliveryMethod === 'express'
        ? subtotal - discount >= APP_CONFIG.freeShippingThreshold
          ? 25
          : APP_CONFIG.shippingRates.express
        : subtotal - discount >= APP_CONFIG.freeShippingThreshold
          ? 0
          : APP_CONFIG.shippingRates.standard;

  const computedTax =
    Math.round(Math.max(0, subtotal - discount) * APP_CONFIG.vatRate * 100) /
    100;
  const computedTotal =
    Math.round((subtotal - discount + computedShipping + computedTax) * 100) /
    100;

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="rounded-3xl border border-sand bg-surface p-8 text-center shadow-[var(--shadow-card)] sm:p-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft text-sage">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            {t.checkout.successEyebrow}
          </p>
          <h1 className="mt-2 font-editorial text-3xl font-semibold text-ink sm:text-4xl">
            {t.checkout.successTitle}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            {t.checkout.successBody}
          </p>

          <div className="mx-auto mt-6 inline-flex flex-col rounded-2xl border border-sand bg-alabaster px-6 py-4">
            <span className="text-xs text-muted">
              {t.checkout.orderNumberLabel}
            </span>
            <span className="mt-1 text-xl font-bold tracking-wider text-ink tabular-nums">
              {confirmedOrder.orderNumber}
            </span>
            <span className="mt-1 text-xs font-semibold text-sage tabular-nums">
              {formatCurrency(confirmedOrder.total, language)}
            </span>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/orders"
              className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-alabaster transition hover:bg-accent"
            >
              {t.checkout.viewOrders}
            </Link>
            <Link
              to="/admin/orders"
              className="rounded-full border border-sand-dark bg-surface px-6 py-3 text-sm font-semibold text-ink transition hover:border-ink"
            >
              {t.checkout.viewAdminOrders}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (detailedItems.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title={t.cart.emptyTitle}
          body={t.cart.emptyBody}
          actionLabel={t.cart.continueShopping}
          actionTo="/shop"
        />
      </div>
    );
  }

  const validateStep1 = () => {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = t.checkout.validationRequired;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = t.checkout.validationEmail;
    if (phone.replace(/\D/g, '').length < 7)
      next.phone = t.checkout.validationPhone;
    if (!street.trim()) next.street = t.checkout.validationRequired;
    if (!city.trim()) next.city = t.checkout.validationRequired;
    if (!country.trim()) next.country = t.checkout.validationRequired;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateStep3 = () => {
    if (paymentMethod !== 'card_demo') {
      setErrors({});
      return true;
    }
    const next: Record<string, string> = {};
    if (!cardName.trim()) next.cardName = t.checkout.validationRequired;
    if (cardNumber.replace(/\D/g, '').length < 16)
      next.cardNumber = t.checkout.validationCard;
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim()))
      next.cardExpiry = t.checkout.validationExpiry;
    if (!/^\d{3,4}$/.test(cardCvc.trim()))
      next.cardCvc = t.checkout.validationCvc;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 3 && !validateStep3()) return;
    setErrors({});
    setStep((s) => Math.min(4, s + 1) as Step);
  };

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    const orderNum = `SN-2026-${Math.floor(1050 + Math.random() * 8900)}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      customerId: profile.id,
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      shippingAddress: {
        street: street.trim(),
        city: city.trim(),
        region: region.trim() || city.trim(),
        postalCode: postalCode.trim() || '00000',
        country: country.trim(),
      },
      deliveryMethod,
      paymentMethod,
      items: detailedItems.map((item) => {
        const color = item.product.colors.find(
          (c) => c.id === item.selectedColorId
        );
        return {
          productId: item.productId,
          name: item.product.name,
          image: item.product.images[0],
          sku: item.product.sku,
          unitPrice: item.product.price,
          quantity: item.quantity,
          colorName: color?.name,
          size: item.selectedSize,
        };
      }),
      subtotal,
      discount,
      promoCode: promo?.code,
      shipping: computedShipping,
      tax: computedTax,
      total: computedTotal,
      status: 'pending',
      createdAt: new Date().toISOString(),
      notes: notes.trim() || undefined,
    };

    try {
      const created = await createOrder(newOrder);
      clearCart();
      setConfirmedOrder(created);
      showToast(t.checkout.successTitle, 'success');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const steps = [
    { id: 1 as Step, label: t.checkout.stepShipping },
    { id: 2 as Step, label: t.checkout.stepDelivery },
    { id: 3 as Step, label: t.checkout.stepPayment },
    { id: 4 as Step, label: t.checkout.stepReview },
  ];

  const inputClass = (field: string) =>
    `w-full rounded-xl border bg-alabaster px-4 py-2.5 text-sm text-ink placeholder:text-muted-light focus:bg-surface focus:outline-none ${
      errors[field]
        ? 'border-danger focus:border-danger'
        : 'border-sand-dark focus:border-accent'
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Demo Warning */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber/30 bg-amber-soft p-4 text-amber">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="text-xs leading-relaxed sm:text-sm">
          <strong className="font-semibold">
            {t.demo.checkoutBannerTitle}:{' '}
          </strong>
          {t.demo.checkoutBannerBody}
        </div>
      </div>

      <h1 className="mb-6 font-editorial text-4xl font-semibold text-ink sm:text-5xl">
        {t.checkout.title}
      </h1>

      {/* Stepper */}
      <ol className="mb-8 grid grid-cols-4 gap-2 sm:gap-4">
        {steps.map((s) => {
          const done = step > s.id;
          const active = step === s.id;
          return (
            <li
              key={s.id}
              className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-semibold sm:px-4 sm:text-sm ${
                active
                  ? 'border-ink bg-ink text-alabaster'
                  : done
                    ? 'border-sage/30 bg-sage-soft text-sage'
                    : 'border-sand bg-surface text-muted'
              }`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px]">
                {done ? <Check className="h-3 w-3" /> : s.id}
              </span>
              <span className="truncate">{s.label}</span>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Form Area */}
        <div className="rounded-3xl border border-sand bg-surface p-6 sm:p-8 lg:col-span-8">
          {step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center gap-2 text-lg font-semibold text-ink">
                <MapPin className="h-5 w-5 text-accent" />
                <h2>{t.checkout.stepShipping}</h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.checkout.fullName} *
                  </label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={inputClass('fullName')}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-danger">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.checkout.email} *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass('email')}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-danger">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.checkout.phone} *
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass('phone')}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-danger">{errors.phone}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.checkout.street} *
                  </label>
                  <input
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className={inputClass('street')}
                  />
                  {errors.street && (
                    <p className="mt-1 text-xs text-danger">{errors.street}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.checkout.city} *
                  </label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={inputClass('city')}
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-danger">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.checkout.region}
                  </label>
                  <input
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className={inputClass('region')}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.checkout.postalCode}
                  </label>
                  <input
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className={inputClass('postalCode')}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.checkout.country} *
                  </label>
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className={inputClass('country')}
                  />
                  {errors.country && (
                    <p className="mt-1 text-xs text-danger">{errors.country}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.checkout.notes}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className={inputClass('notes')}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-lg font-semibold text-ink">
                <Truck className="h-5 w-5 text-accent" />
                <h2>{t.checkout.stepDelivery}</h2>
              </div>

              {[
                {
                  id: 'standard' as const,
                  label: t.checkout.deliveryStandard,
                  price:
                    subtotal - discount >= APP_CONFIG.freeShippingThreshold
                      ? t.cart.freeShipping
                      : formatCurrency(APP_CONFIG.shippingRates.standard, language),
                },
                {
                  id: 'express' as const,
                  label: t.checkout.deliveryExpress,
                  price:
                    subtotal - discount >= APP_CONFIG.freeShippingThreshold
                      ? formatCurrency(25, language)
                      : formatCurrency(APP_CONFIG.shippingRates.express, language),
                },
                {
                  id: 'pickup' as const,
                  label: t.checkout.deliveryPickup,
                  price: t.cart.freeShipping,
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition ${
                    deliveryMethod === opt.id
                      ? 'border-ink bg-linen'
                      : 'border-sand hover:border-sand-dark'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliveryMethod === opt.id}
                      onChange={() => setDeliveryMethod(opt.id)}
                      className="h-4 w-4 accent-accent"
                    />
                    <span className="text-sm font-medium text-ink">
                      {opt.label}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-ink tabular-nums">
                    {opt.price}
                  </span>
                </label>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center gap-2 text-lg font-semibold text-ink">
                <CreditCard className="h-5 w-5 text-accent" />
                <h2>{t.checkout.stepPayment}</h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    id: 'card_demo' as const,
                    label: t.checkout.paymentCard,
                    icon: CreditCard,
                  },
                  {
                    id: 'applepay_demo' as const,
                    label: t.checkout.paymentApplePay,
                    icon: Smartphone,
                  },
                  {
                    id: 'cod_demo' as const,
                    label: t.checkout.paymentCod,
                    icon: Wallet,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`flex flex-col items-start gap-2 rounded-2xl border p-4 text-start transition ${
                        paymentMethod === opt.id
                          ? 'border-ink bg-ink text-alabaster'
                          : 'border-sand bg-surface text-ink hover:border-sand-dark'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-xs font-semibold">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'card_demo' && (
                <div className="space-y-4 rounded-2xl border border-sand bg-alabaster/70 p-5">
                  <p className="text-xs text-muted">
                    {t.checkout.paymentCardNote}
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold text-muted">
                        {t.checkout.cardName}
                      </label>
                      <input
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        className={inputClass('cardName')}
                      />
                      {errors.cardName && (
                        <p className="mt-1 text-xs text-danger">
                          {errors.cardName}
                        </p>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold text-muted">
                        {t.checkout.cardNumber}
                      </label>
                      <input
                        dir="ltr"
                        value={cardNumber}
                        onChange={(e) =>
                          setCardNumber(formatCardInput(e.target.value))
                        }
                        placeholder="4242 4242 4242 4242"
                        className={inputClass('cardNumber')}
                      />
                      {errors.cardNumber && (
                        <p className="mt-1 text-xs text-danger">
                          {errors.cardNumber}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-muted">
                        {t.checkout.cardExpiry}
                      </label>
                      <input
                        dir="ltr"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        maxLength={5}
                        className={inputClass('cardExpiry')}
                      />
                      {errors.cardExpiry && (
                        <p className="mt-1 text-xs text-danger">
                          {errors.cardExpiry}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-muted">
                        {t.checkout.cardCvc}
                      </label>
                      <input
                        dir="ltr"
                        value={cardCvc}
                        onChange={(e) =>
                          setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))
                        }
                        placeholder="123"
                        className={inputClass('cardCvc')}
                      />
                      {errors.cardCvc && (
                        <p className="mt-1 text-xs text-danger">
                          {errors.cardCvc}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-lg font-semibold text-ink">
                {t.checkout.stepReview}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-sand bg-alabaster p-4 text-sm">
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">
                    {t.orders.shippingTo}
                  </div>
                  <div className="font-semibold text-ink">{fullName}</div>
                  <div className="text-muted">{street}</div>
                  <div className="text-muted">
                    {city}, {country} {postalCode}
                  </div>
                  <div className="mt-1 text-xs text-muted">{phone}</div>
                </div>
                <div className="rounded-2xl border border-sand bg-alabaster p-4 text-sm">
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">
                    {t.orders.paymentMethod}
                  </div>
                  <div className="font-semibold text-ink">
                    {paymentMethod === 'card_demo'
                      ? `${t.checkout.paymentCard} •••• ${cardNumber.slice(-4)}`
                      : paymentMethod === 'applepay_demo'
                        ? t.checkout.paymentApplePay
                        : t.checkout.paymentCod}
                  </div>
                  <div className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted">
                    {t.orders.deliveryMethod}
                  </div>
                  <div className="font-medium text-ink">
                    {deliveryMethod === 'standard'
                      ? t.checkout.deliveryStandard
                      : deliveryMethod === 'express'
                        ? t.checkout.deliveryExpress
                        : t.checkout.deliveryPickup}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-sand pt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as Step)}
                className="inline-flex items-center gap-2 rounded-full border border-sand-dark px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-ink"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                <span>{t.checkout.back}</span>
              </button>
            ) : (
              <Link
                to="/cart"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                <span>{t.cart.title}</span>
              </Link>
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3 text-sm font-semibold text-alabaster transition hover:bg-accent"
              >
                <span>{t.checkout.continue}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handlePlaceOrder}
                className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-60"
              >
                <span>
                  {submitting ? t.checkout.processing : t.checkout.placeOrder}
                </span>
                <Check className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-4 rounded-3xl border border-sand bg-surface p-6">
            <h2 className="text-base font-semibold text-ink">
              {t.checkout.summaryTitle}
            </h2>
            <ul className="max-h-72 divide-y divide-sand overflow-y-auto">
              {detailedItems.map((item) => (
                <li
                  key={`${item.productId}-${item.selectedColorId}-${item.selectedSize}`}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-linen">
                    <ProductImage
                      src={item.product.images[0]}
                      alt={loc(item.product.name)}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-ink">
                      {loc(item.product.name)}
                    </div>
                    <div className="text-[11px] text-muted">
                      × {item.quantity}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-ink tabular-nums">
                    {formatCurrency(item.lineTotal, language)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="space-y-2 border-t border-sand pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <dt>{t.cart.subtotal}</dt>
                <dd className="tabular-nums">{formatCurrency(subtotal, language)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sage">
                  <dt>
                    {t.cart.discount} {promo ? `(${promo.code})` : ''}
                  </dt>
                  <dd className="tabular-nums">-{formatCurrency(discount, language)}</dd>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <dt>{t.cart.shipping}</dt>
                <dd className="tabular-nums">
                  {computedShipping === 0
                    ? t.cart.freeShipping
                    : formatCurrency(computedShipping, language)}
                </dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>{t.cart.tax}</dt>
                <dd className="tabular-nums">
                  {formatCurrency(computedTax, language)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-sand pt-3 text-base font-bold text-ink">
                <dt>{t.cart.total}</dt>
                <dd className="tabular-nums">
                  {formatCurrency(computedTotal, language)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
