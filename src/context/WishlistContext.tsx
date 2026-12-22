import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { readStorage, writeStorage } from '../services/storage';

interface WishlistContextValue {
  ids: string[];
  hasItem: (productId: string) => boolean;
  toggleItem: (productId: string) => boolean;
  removeItem: (productId: string) => void;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(() =>
    readStorage<string[]>('wishlist', ['prod-velum-headphones', 'prod-candle'])
  );

  useEffect(() => {
    writeStorage('wishlist', ids);
  }, [ids]);

  const hasItem = useCallback((productId: string) => ids.includes(productId), [ids]);

  const toggleItem = useCallback(
    (productId: string) => {
      let added = false;
      setIds((prev) => {
        if (prev.includes(productId)) {
          added = false;
          return prev.filter((id) => id !== productId);
        }
        added = true;
        return [productId, ...prev];
      });
      return added;
    },
    []
  );

  const removeItem = useCallback((productId: string) => {
    setIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const clearWishlist = useCallback(() => setIds([]), []);

  const value = useMemo<WishlistContextValue>(
    () => ({ ids, hasItem, toggleItem, removeItem, clearWishlist }),
    [ids, hasItem, toggleItem, removeItem, clearWishlist]
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
