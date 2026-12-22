import type { PromoCode } from '../types';

export const PROMO_CODES: PromoCode[] = [
  {
    code: 'SANA10',
    discountPercent: 10,
    minSubtotal: 200,
    label: { en: '10% Studio Welcome', ar: 'خصم 10% ترحيبي' },
  },
  {
    code: 'WELCOME',
    discountPercent: 15,
    minSubtotal: 400,
    label: { en: '15% First Order', ar: 'خصم 15% للطلب الأول' },
  },
  {
    code: 'WINTER20',
    discountPercent: 20,
    minSubtotal: 1000,
    label: { en: '20% Seasonal Edit', ar: 'خصم 20% للمجموعة الشتوية' },
  },
];
