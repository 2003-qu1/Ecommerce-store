import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { APP_CONFIG } from '../services/config';
import { promosApi } from '../services/api';
import { readStorage, writeStorage } from '../services/storage';
import type { CartItem, Product, PromoCode } from '../types';
import { useStoreData } from './StoreDataContext';

interface DetailedCartItem extends CartItem {
  product: Product;
  lineTotal: number;
}

interface CartContextValue {
  items: CartItem[];
  detailedItems: DetailedCartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  promo: PromoCode | null;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (
    productId: string,
    quantity?: number,
    selectedColorId?: string,
    selectedSize?: string,
    openBag?: boolean
  ) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    selectedColorId?: string,
    selectedSize?: string
  ) => void;
  removeItem: (
    productId: string,
    selectedColorId?: string,
    selectedSize?: string
  ) => void;
  clearCart: () => void;
  applyPromoCode: (
    code: string
  ) => { ok: boolean; reason?: 'invalid' | 'min_subtotal'; promo?: PromoCode };
  removePromoCode: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function sameLine(
  a: CartItem,
  productId: string,
  colorId?: string,
  size?: string
) {
  return (
    a.productId === productId &&
    (a.selectedColorId || '') === (colorId || '') &&
    (a.selectedSize || '') === (size || '')
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useStoreData();
  const [items, setItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>('cart', [
      {
        productId: 'prod-aura-lamp',
        quantity: 1,
        selectedColorId: 'chalk',
        selectedSize: 'Medium (38 cm)',
      },
    ])
  );
  const [promoCodeStr, setPromoCodeStr] = useState<string | null>(() =>
    readStorage<string | null>('promo', null)
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    writeStorage('cart', items);
  }, [items]);

  useEffect(() => {
    writeStorage('promo', promoCodeStr);
  }, [promoCodeStr]);

  const detailedItems = useMemo<DetailedCartItem[]>(() => {
    return items
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          ...item,
          product,
          lineTotal: Math.round(product.price * item.quantity * 100) / 100,
        };
      })
      .filter((x): x is DetailedCartItem => x !== null);
  }, [items, products]);

  const itemCount = useMemo(
    () => detailedItems.reduce((sum, item) => sum + item.quantity, 0),
    [detailedItems]
  );

  const subtotal = useMemo(
    () =>
      Math.round(
        detailedItems.reduce((sum, item) => sum + item.lineTotal, 0) * 100
      ) / 100,
    [detailedItems]
  );

  const promo = useMemo(() => {
    if (!promoCodeStr) return null;
    const found = promosApi.validate(promoCodeStr);
    if (!found || subtotal < found.minSubtotal) return null;
    return found;
  }, [promoCodeStr, subtotal]);

  const discount = useMemo(() => {
    if (!promo) return 0;
    return Math.round(((subtotal * promo.discountPercent) / 100) * 100) / 100;
  }, [promo, subtotal]);

  const shipping = useMemo(() => {
    if (subtotal === 0) return 0;
    return subtotal - discount >= APP_CONFIG.freeShippingThreshold
      ? 0
      : APP_CONFIG.shippingRates.standard;
  }, [subtotal, discount]);

  const tax = useMemo(() => {
    if (subtotal === 0) return 0;
    const taxable = Math.max(0, subtotal - discount);
    return Math.round(taxable * APP_CONFIG.vatRate * 100) / 100;
  }, [subtotal, discount]);

  const total = useMemo(
    () => Math.round((subtotal - discount + shipping + tax) * 100) / 100,
    [subtotal, discount, shipping, tax]
  );

  const addItem = useCallback(
    (
      productId: string,
      quantity = 1,
      selectedColorId?: string,
      selectedSize?: string,
      openBag = true
    ) => {
      const product = products.find((p) => p.id === productId);
      if (!product || product.stock <= 0) return;
      const defaultColor = selectedColorId ?? product.colors[0]?.id;
      const defaultSize = selectedSize ?? product.sizes?.[0]?.en;

      setItems((prev) => {
        const idx = prev.findIndex((i) =>
          sameLine(i, productId, defaultColor, defaultSize)
        );
        if (idx >= 0) {
          return prev.map((i, index) =>
            index === idx
              ? { ...i, quantity: Math.min(product.stock, i.quantity + quantity) }
              : i
          );
        }
        return [
          ...prev,
          {
            productId,
            quantity: Math.min(product.stock, Math.max(1, quantity)),
            selectedColorId: defaultColor,
            selectedSize: defaultSize,
          },
        ];
      });
      if (openBag) setIsDrawerOpen(true);
    },
    [products]
  );

  const updateQuantity = useCallback(
    (
      productId: string,
      quantity: number,
      selectedColorId?: string,
      selectedSize?: string
    ) => {
      const product = products.find((p) => p.id === productId);
      const maxStock = product ? product.stock : 99;
      if (quantity <= 0) {
        setItems((prev) =>
          prev.filter((i) => !sameLine(i, productId, selectedColorId, selectedSize))
        );
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          sameLine(i, productId, selectedColorId, selectedSize)
            ? { ...i, quantity: Math.min(maxStock, quantity) }
            : i
        )
      );
    },
    [products]
  );

  const removeItem = useCallback(
    (productId: string, selectedColorId?: string, selectedSize?: string) => {
      setItems((prev) =>
        prev.filter((i) => !sameLine(i, productId, selectedColorId, selectedSize))
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCodeStr(null);
  }, []);

  const applyPromoCode = useCallback(
    (code: string) => {
      const found = promosApi.validate(code);
      if (!found) return { ok: false, reason: 'invalid' as const };
      if (subtotal < found.minSubtotal) {
        return { ok: false, reason: 'min_subtotal' as const, promo: found };
      }
      setPromoCodeStr(found.code);
      return { ok: true, promo: found };
    },
    [subtotal]
  );

  const removePromoCode = useCallback(() => {
    setPromoCodeStr(null);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      detailedItems,
      itemCount,
      subtotal,
      discount,
      shipping,
      tax,
      total,
      promo,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyPromoCode,
      removePromoCode,
    }),
    [
      items,
      detailedItems,
      itemCount,
      subtotal,
      discount,
      shipping,
      tax,
      total,
      promo,
      isDrawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyPromoCode,
      removePromoCode,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
