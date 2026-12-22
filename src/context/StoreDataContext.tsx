import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  categoriesApi,
  customersApi,
  demoAdminApi,
  ordersApi,
  productsApi,
} from '../services/api';
import { mockDb } from '../services/mockDatabase';
import type {
  Category,
  Customer,
  Order,
  OrderStatus,
  Product,
  ProductReview,
} from '../types';

interface StoreDataContextValue {
  products: Product[];
  categories: Category[];
  orders: Order[];
  customers: Customer[];
  refreshAll: () => Promise<void>;
  saveProduct: (product: Product) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  updateStock: (productId: string, stock: number) => Promise<Product>;
  addProductReview: (productId: string, review: ProductReview) => Promise<Product>;
  saveCategory: (category: Category) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  createOrder: (order: Order) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<Order>;
  resetDemoData: () => Promise<void>;
}

const StoreDataContext = createContext<StoreDataContextValue | null>(null);

export function StoreDataProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => mockDb.getSnapshot(), []);
  const [products, setProducts] = useState<Product[]>(initial.products);
  const [categories, setCategories] = useState<Category[]>(initial.categories);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [customers, setCustomers] = useState<Customer[]>(initial.customers);

  const refreshAll = useCallback(async () => {
    const [nextProducts, nextCategories, nextOrders, nextCustomers] =
      await Promise.all([
        productsApi.list(),
        categoriesApi.list(),
        ordersApi.list(),
        customersApi.list(),
      ]);
    setProducts(nextProducts);
    setCategories(nextCategories);
    setOrders(nextOrders);
    setCustomers(nextCustomers);
  }, []);

  const saveProduct = useCallback(async (product: Product) => {
    const saved = await productsApi.save(product);
    setProducts(await productsApi.list());
    return saved;
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    await productsApi.remove(id);
    setProducts(await productsApi.list());
  }, []);

  const updateStock = useCallback(async (productId: string, stock: number) => {
    const updated = await productsApi.updateStock(productId, stock);
    setProducts(await productsApi.list());
    return updated;
  }, []);

  const addProductReview = useCallback(
    async (productId: string, review: ProductReview) => {
      const updated = await productsApi.addReview(productId, review);
      setProducts(await productsApi.list());
      return updated;
    },
    []
  );

  const saveCategory = useCallback(async (category: Category) => {
    const saved = await categoriesApi.save(category);
    setCategories(await categoriesApi.list());
    return saved;
  }, []);

  const deleteCategory = useCallback(async (id: string) => {
    await categoriesApi.remove(id);
    setCategories(await categoriesApi.list());
  }, []);

  const createOrder = useCallback(async (order: Order) => {
    const created = await ordersApi.create(order);
    const [nextOrders, nextProducts, nextCustomers] = await Promise.all([
      ordersApi.list(),
      productsApi.list(),
      customersApi.list(),
    ]);
    setOrders(nextOrders);
    setProducts(nextProducts);
    setCustomers(nextCustomers);
    return created;
  }, []);

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      const updated = await ordersApi.updateStatus(orderId, status);
      setOrders(await ordersApi.list());
      return updated;
    },
    []
  );

  const resetDemoData = useCallback(async () => {
    const snap = await demoAdminApi.resetAll();
    setProducts(snap.products);
    setCategories(snap.categories);
    setOrders(snap.orders);
    setCustomers(snap.customers);
  }, []);

  const value = useMemo<StoreDataContextValue>(
    () => ({
      products,
      categories,
      orders,
      customers,
      refreshAll,
      saveProduct,
      deleteProduct,
      updateStock,
      addProductReview,
      saveCategory,
      deleteCategory,
      createOrder,
      updateOrderStatus,
      resetDemoData,
    }),
    [
      products,
      categories,
      orders,
      customers,
      refreshAll,
      saveProduct,
      deleteProduct,
      updateStock,
      addProductReview,
      saveCategory,
      deleteCategory,
      createOrder,
      updateOrderStatus,
      resetDemoData,
    ]
  );

  return (
    <StoreDataContext.Provider value={value}>
      {children}
    </StoreDataContext.Provider>
  );
}

export function useStoreData(): StoreDataContextValue {
  const ctx = useContext(StoreDataContext);
  if (!ctx) {
    throw new Error('useStoreData must be used within StoreDataProvider');
  }
  return ctx;
}
