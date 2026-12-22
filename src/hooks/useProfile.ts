import { useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../services/storage';
import type { Address, UserProfile } from '../types';

const DEFAULT_PROFILE: UserProfile = {
  id: 'cust-1',
  name: 'Lina Al-Mansoor',
  email: 'lina.mansoor@example.com',
  phone: '+966 55 214 8830',
  rewardPoints: 1840,
  addresses: [
    {
      id: 'addr-1',
      label: 'Home',
      fullName: 'Lina Al-Mansoor',
      phone: '+966 55 214 8830',
      street: 'Olaya District, King Fahd Rd 48, Villa 12',
      city: 'Riyadh',
      region: 'Riyadh Province',
      postalCode: '12214',
      country: 'Saudi Arabia',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Studio Office',
      fullName: 'Lina Al-Mansoor',
      phone: '+966 55 214 8830',
      street: 'KAFD Tower 4, Floor 9',
      city: 'Riyadh',
      region: 'Riyadh Province',
      postalCode: '13519',
      country: 'Saudi Arabia',
      isDefault: false,
    },
  ],
  notifications: {
    orders: true,
    promotions: true,
    restocks: false,
  },
};

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile>(() =>
    readStorage<UserProfile>('profile', DEFAULT_PROFILE)
  );

  useEffect(() => {
    writeStorage('profile', profile);
  }, [profile]);

  const updateProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const addAddress = (address: Omit<Address, 'id'>) => {
    const newAddress: Address = {
      ...address,
      id: `addr-${Date.now()}`,
    };
    setProfile((prev) => {
      const addresses = address.isDefault
        ? prev.addresses.map((a) => ({ ...a, isDefault: false }))
        : [...prev.addresses];
      return { ...prev, addresses: [newAddress, ...addresses] };
    });
  };

  const removeAddress = (id: string) => {
    setProfile((prev) => {
      const filtered = prev.addresses.filter((a) => a.id !== id);
      if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      return { ...prev, addresses: filtered };
    });
  };

  const setDefaultAddress = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    }));
  };

  return {
    profile,
    updateProfile,
    addAddress,
    removeAddress,
    setDefaultAddress,
  };
}
