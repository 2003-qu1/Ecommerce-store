import { useState } from 'react';
import {
  Globe,
  Heart,
  MapPin,
  Package,
  Plus,
  Settings,
  Trash2,
  User,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStoreData } from '../context/StoreDataContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { useProfile } from '../hooks/useProfile';
import { OrdersPage } from './OrdersPage';

type Tab = 'profile' | 'orders' | 'addresses' | 'preferences';

export function AccountPage() {
  const { language, setLanguage, t } = useLanguage();
  const { orders } = useStoreData();
  const { ids: wishlistIds } = useWishlist();
  const { profile, updateProfile, addAddress, removeAddress, setDefaultAddress } =
    useProfile();
  const { showToast } = useToast();

  const [tab, setTab] = useState<Tab>('profile');

  // Profile form state
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);

  // Add address form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrCountry, setAddrCountry] = useState('Saudi Arabia');
  const [addrPostal, setAddrPostal] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || profile.name,
      email: email.trim() || profile.email,
      phone: phone.trim() || profile.phone,
    });
    showToast(t.account.profileSaved, 'success');
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrStreet.trim() || !addrCity.trim()) return;
    addAddress({
      label: addrLabel.trim(),
      fullName: profile.name,
      phone: profile.phone,
      street: addrStreet.trim(),
      city: addrCity.trim(),
      region: addrCity.trim(),
      postalCode: addrPostal.trim() || '00000',
      country: addrCountry.trim() || 'Saudi Arabia',
      isDefault: profile.addresses.length === 0,
    });
    setAddrLabel('');
    setAddrStreet('');
    setAddrCity('');
    setAddrPostal('');
    setShowAddrForm(false);
    showToast(t.account.addressAdded, 'success');
  };

  const tabs = [
    { id: 'profile' as Tab, label: t.account.tabProfile, icon: User },
    { id: 'orders' as Tab, label: t.account.tabOrders, icon: Package },
    { id: 'addresses' as Tab, label: t.account.tabAddresses, icon: MapPin },
    { id: 'preferences' as Tab, label: t.account.tabPreferences, icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-sand pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
            {t.account.demoMember}
          </span>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-ink sm:text-5xl">
            {profile.name}
          </h1>
          <p className="mt-1 text-sm text-muted">{t.account.subtitle}</p>
        </div>
      </div>

      {/* Quick KPIs */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: t.account.ordersCount, value: orders.length, icon: Package },
          {
            label: t.account.wishlistCount,
            value: wishlistIds.length,
            icon: Heart,
          },
          {
            label: t.account.addressesCount,
            value: profile.addresses.length,
            icon: MapPin,
          },
          {
            label: t.account.pointsLabel,
            value: profile.rewardPoints,
            icon: User,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center justify-between rounded-2xl border border-sand bg-surface p-5"
            >
              <div>
                <div className="text-xs text-muted">{stat.label}</div>
                <div className="mt-1 text-2xl font-bold text-ink tabular-nums">
                  {stat.value}
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linen text-accent">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto border-b border-sand">
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                tab === item.id
                  ? 'border-accent text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-2xl space-y-5 rounded-2xl border border-sand bg-surface p-6"
        >
          <h2 className="text-lg font-semibold text-ink">
            {t.account.profileHeading}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-muted">
                {t.checkout.fullName}
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-muted">
                {t.checkout.email}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-muted">
                {t.checkout.phone}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-sand-dark bg-alabaster px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-alabaster transition hover:bg-accent"
          >
            {t.account.saveChanges}
          </button>
        </form>
      )}

      {tab === 'orders' && <OrdersPage embedded />}

      {tab === 'addresses' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">
              {t.account.addressesHeading}
            </h2>
            <button
              type="button"
              onClick={() => setShowAddrForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-alabaster transition hover:bg-accent"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.account.addAddress}</span>
            </button>
          </div>

          {showAddrForm && (
            <form
              onSubmit={handleAddAddress}
              className="grid gap-4 rounded-2xl border border-sand bg-surface p-5 sm:grid-cols-2"
            >
              <input
                required
                placeholder={t.account.addressLabel}
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                className="rounded-xl border border-sand-dark bg-alabaster px-4 py-2.5 text-sm"
              />
              <input
                required
                placeholder={t.checkout.city}
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                className="rounded-xl border border-sand-dark bg-alabaster px-4 py-2.5 text-sm"
              />
              <input
                required
                placeholder={t.checkout.street}
                value={addrStreet}
                onChange={(e) => setAddrStreet(e.target.value)}
                className="rounded-xl border border-sand-dark bg-alabaster px-4 py-2.5 text-sm sm:col-span-2"
              />
              <input
                placeholder={t.checkout.country}
                value={addrCountry}
                onChange={(e) => setAddrCountry(e.target.value)}
                className="rounded-xl border border-sand-dark bg-alabaster px-4 py-2.5 text-sm"
              />
              <input
                placeholder={t.checkout.postalCode}
                value={addrPostal}
                onChange={(e) => setAddrPostal(e.target.value)}
                className="rounded-xl border border-sand-dark bg-alabaster px-4 py-2.5 text-sm"
              />
              <div className="sm:col-span-2 flex gap-2">
                <button
                  type="submit"
                  className="rounded-full bg-ink px-5 py-2 text-xs font-semibold text-alabaster hover:bg-accent"
                >
                  {t.admin.save}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddrForm(false)}
                  className="rounded-full border border-sand-dark px-5 py-2 text-xs font-semibold text-ink"
                >
                  {t.admin.cancel}
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {profile.addresses.map((addr) => (
              <div
                key={addr.id}
                className={`rounded-2xl border bg-surface p-5 ${
                  addr.isDefault ? 'border-accent' : 'border-sand'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-semibold text-accent">
                        {t.account.defaultBadge}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAddress(addr.id)}
                    aria-label={t.account.deleteAddress}
                    className="p-1 text-muted-light hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm text-ink-soft">{addr.street}</p>
                <p className="text-xs text-muted">
                  {addr.city}, {addr.country} {addr.postalCode}
                </p>
                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefaultAddress(addr.id)}
                    className="mt-3 text-xs font-semibold text-accent hover:underline"
                  >
                    {t.account.setDefault}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'preferences' && (
        <div className="max-w-2xl space-y-6 rounded-2xl border border-sand bg-surface p-6">
          <h2 className="text-lg font-semibold text-ink">
            {t.account.preferencesHeading}
          </h2>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Globe className="h-4 w-4 text-accent" />
              <span>{t.account.languageLabel}</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-full border px-5 py-2 text-xs font-semibold transition ${
                  language === 'en'
                    ? 'border-ink bg-ink text-alabaster'
                    : 'border-sand-dark bg-alabaster text-ink'
                }`}
              >
                English (LTR)
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ar')}
                className={`rounded-full border px-5 py-2 text-xs font-semibold transition ${
                  language === 'ar'
                    ? 'border-ink bg-ink text-alabaster'
                    : 'border-sand-dark bg-alabaster text-ink'
                }`}
              >
                العربية (RTL)
              </button>
            </div>
            <p className="text-xs text-muted">{t.account.currencyNote}</p>
          </div>

          <div className="space-y-3 border-t border-sand pt-5">
            {(
              [
                { key: 'orders', label: t.account.notifyOrders },
                { key: 'promotions', label: t.account.notifyPromos },
                { key: 'restocks', label: t.account.notifyRestocks },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-sand bg-alabaster px-4 py-3 text-sm"
              >
                <span className="text-ink-soft">{item.label}</span>
                <input
                  type="checkbox"
                  checked={profile.notifications[item.key]}
                  onChange={(e) => {
                    updateProfile({
                      notifications: {
                        ...profile.notifications,
                        [item.key]: e.target.checked,
                      },
                    });
                    showToast(t.account.preferencesSaved, 'success');
                  }}
                  className="h-4 w-4 accent-accent"
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
