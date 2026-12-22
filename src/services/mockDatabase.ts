import { SEED_CATEGORIES } from '../data/categories';
import { SEED_CUSTOMERS } from '../data/customers';
import { SEED_ORDERS } from '../data/orders';
import { SEED_PRODUCTS } from '../data/products';
import { PROMO_CODES } from '../data/promos';
import type {
  Category,
  Customer,
  DashboardMetrics,
  Order,
  OrderStatus,
  Product,
  ProductReview,
  RevenuePoint,
} from '../types';
import { readStorage, writeStorage } from './storage';

const KEYS = {
  products: 'db_products',
  categories: 'db_categories',
  orders: 'db_orders',
  customers: 'db_customers',
  newsletter: 'db_newsletter',
} as const;

export interface MockStoreSnapshot {
  products: Product[];
  categories: Category[];
  orders: Order[];
  customers: Customer[];
}

function getProducts(): Product[] {
  return readStorage<Product[]>(KEYS.products, SEED_PRODUCTS);
}

function saveProducts(items: Product[]): void {
  writeStorage(KEYS.products, items);
}

function getCategories(): Category[] {
  return readStorage<Category[]>(KEYS.categories, SEED_CATEGORIES);
}

function saveCategories(items: Category[]): void {
  writeStorage(KEYS.categories, items);
}

function getOrders(): Order[] {
  return readStorage<Order[]>(KEYS.orders, SEED_ORDERS);
}

function saveOrders(items: Order[]): void {
  writeStorage(KEYS.orders, items);
}

function getCustomers(): Customer[] {
  return readStorage<Customer[]>(KEYS.customers, SEED_CUSTOMERS);
}

function saveCustomers(items: Customer[]): void {
  writeStorage(KEYS.customers, items);
}

function delay<T>(value: T, ms = 120): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(value), ms);
  });
}

export const mockDb = {
  getSnapshot(): MockStoreSnapshot {
    return {
      products: getProducts(),
      categories: getCategories(),
      orders: getOrders(),
      customers: getCustomers(),
    };
  },

  async resetAll(): Promise<MockStoreSnapshot> {
    saveProducts(SEED_PRODUCTS);
    saveCategories(SEED_CATEGORIES);
    saveOrders(SEED_ORDERS);
    saveCustomers(SEED_CUSTOMERS);
    return delay({
      products: SEED_PRODUCTS,
      categories: SEED_CATEGORIES,
      orders: SEED_ORDERS,
      customers: SEED_CUSTOMERS,
    });
  },

  // Products
  async listProducts(): Promise<Product[]> {
    return delay(getProducts());
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const found = getProducts().find((p) => p.slug === slug);
    return delay(found ?? null);
  },

  async upsertProduct(product: Product): Promise<Product> {
    const list = getProducts();
    const index = list.findIndex((p) => p.id === product.id);
    const updated =
      index >= 0
        ? list.map((p) => (p.id === product.id ? product : p))
        : [product, ...list];
    saveProducts(updated);
    return delay(product);
  },

  async deleteProduct(id: string): Promise<void> {
    saveProducts(getProducts().filter((p) => p.id !== id));
    return delay(undefined);
  },

  async updateStock(productId: string, stock: number): Promise<Product> {
    const list = getProducts();
    const safeStock = Math.max(0, Math.floor(stock));
    let target: Product | undefined;
    const updated = list.map((p) => {
      if (p.id === productId) {
        target = { ...p, stock: safeStock };
        return target;
      }
      return p;
    });
    if (!target) throw new Error('Product not found');
    saveProducts(updated);
    return delay(target);
  },

  async addReview(productId: string, review: ProductReview): Promise<Product> {
    const list = getProducts();
    let target: Product | undefined;
    const updated = list.map((p) => {
      if (p.id === productId) {
        const reviews = [review, ...p.reviews];
        const totalRating =
          reviews.reduce((sum, r) => sum + r.rating, 0) +
          p.rating * Math.max(0, p.reviewCount - p.reviews.length);
        const newCount = p.reviewCount + 1;
        target = {
          ...p,
          reviews,
          reviewCount: newCount,
          rating: Math.round((totalRating / newCount) * 10) / 10,
        };
        return target;
      }
      return p;
    });
    if (!target) throw new Error('Product not found');
    saveProducts(updated);
    return delay(target);
  },

  // Categories
  async listCategories(): Promise<Category[]> {
    return delay(getCategories());
  },

  async upsertCategory(category: Category): Promise<Category> {
    const list = getCategories();
    const index = list.findIndex((c) => c.id === category.id);
    const updated =
      index >= 0
        ? list.map((c) => (c.id === category.id ? category : c))
        : [...list, category];
    saveCategories(updated);
    return delay(category);
  },

  async deleteCategory(id: string): Promise<void> {
    const hasProducts = getProducts().some((p) => p.categoryId === id);
    if (hasProducts) {
      throw new Error('CATEGORY_HAS_PRODUCTS');
    }
    saveCategories(getCategories().filter((c) => c.id !== id));
    return delay(undefined);
  },

  // Orders
  async listOrders(): Promise<Order[]> {
    const orders = [...getOrders()].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return delay(orders);
  },

  async createOrder(order: Order): Promise<Order> {
    const orders = [order, ...getOrders()];
    saveOrders(orders);

    // Decrement stock in mock catalog so inventory reflects the demo checkout
    const products = getProducts().map((product) => {
      const line = order.items.find((i) => i.productId === product.id);
      if (!line) return product;
      return { ...product, stock: Math.max(0, product.stock - line.quantity) };
    });
    saveProducts(products);

    // Update or add customer summary
    const customers = getCustomers();
    const existing = customers.find(
      (c) => c.email.toLowerCase() === order.customerEmail.toLowerCase()
    );
    if (existing) {
      saveCustomers(
        customers.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                ordersCount: c.ordersCount + 1,
                totalSpent: Math.round((c.totalSpent + order.total) * 100) / 100,
                rewardPoints: c.rewardPoints + Math.round(order.total * 0.2),
                segment:
                  c.totalSpent + order.total >= 3000
                    ? 'vip'
                    : c.ordersCount + 1 >= 2
                      ? 'repeat'
                      : c.segment,
              }
            : c
        )
      );
    } else {
      const initials = order.customerName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() ?? '')
        .join('');
      const newCust: Customer = {
        id: order.customerId,
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
        city: order.shippingAddress.city,
        country: order.shippingAddress.country,
        segment: 'new',
        joinedAt: order.createdAt.slice(0, 10),
        avatarInitials: initials || 'CU',
        rewardPoints: Math.round(order.total * 0.2),
        ordersCount: 1,
        totalSpent: order.total,
        active: true,
      };
      saveCustomers([newCust, ...customers]);
    }

    return delay(order, 350);
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    const orders = getOrders();
    let target: Order | undefined;
    const updated = orders.map((o) => {
      if (o.id === orderId) {
        target = { ...o, status };
        return target;
      }
      return o;
    });
    if (!target) throw new Error('Order not found');
    saveOrders(updated);
    return delay(target);
  },

  // Customers
  async listCustomers(): Promise<Customer[]> {
    return delay(getCustomers());
  },

  // Dashboard
  getMetrics(): DashboardMetrics {
    const products = getProducts();
    const orders = getOrders();
    const customers = getCustomers();
    const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = nonCancelled.reduce((sum, o) => sum + o.total, 0);
    const avgOrderValue =
      nonCancelled.length > 0 ? totalRevenue / nonCancelled.length : 0;
    const lowStockCount = products.filter(
      (p) => p.stock > 0 && p.stock <= p.lowStockThreshold
    ).length;
    const outOfStockCount = products.filter((p) => p.stock === 0).length;

    return {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      revenueChange: 18.4,
      totalOrders: orders.length,
      ordersChange: 12.1,
      activeProducts: products.filter((p) => p.active).length,
      totalCustomers: customers.length,
      customersChange: 9.6,
      avgOrderValue: Math.round(avgOrderValue * 100) / 100,
      lowStockCount,
      outOfStockCount,
    };
  },

  getRevenueTrend(range: '7d' | '30d' | '12m'): RevenuePoint[] {
    if (range === '7d') {
      return [
        { label: 'Mon', revenue: 1420, orders: 2 },
        { label: 'Tue', revenue: 2180, orders: 3 },
        { label: 'Wed', revenue: 1690, orders: 2 },
        { label: 'Thu', revenue: 3250, orders: 4 },
        { label: 'Fri', revenue: 4110, orders: 5 },
        { label: 'Sat', revenue: 3840, orders: 4 },
        { label: 'Sun', revenue: 2890, orders: 3 },
      ];
    }
    if (range === '30d') {
      return [
        { label: 'W1', revenue: 11200, orders: 12 },
        { label: 'W2', revenue: 14850, orders: 16 },
        { label: 'W3', revenue: 13400, orders: 14 },
        { label: 'W4', revenue: 18920, orders: 21 },
      ];
    }
    return [
      { label: 'Jan', revenue: 28400, orders: 29 },
      { label: 'Feb', revenue: 31200, orders: 33 },
      { label: 'Mar', revenue: 36900, orders: 38 },
      { label: 'Apr', revenue: 34100, orders: 35 },
      { label: 'May', revenue: 42800, orders: 44 },
      { label: 'Jun', revenue: 45200, orders: 48 },
      { label: 'Jul', revenue: 41900, orders: 41 },
      { label: 'Aug', revenue: 47600, orders: 49 },
      { label: 'Sep', revenue: 51400, orders: 53 },
      { label: 'Oct', revenue: 55800, orders: 58 },
      { label: 'Nov', revenue: 64200, orders: 67 },
      { label: 'Dec', revenue: 69500, orders: 72 },
    ];
  },

  // Promo validation
  validatePromo(code: string) {
    const normalized = code.trim().toUpperCase();
    return PROMO_CODES.find((p) => p.code === normalized) ?? null;
  },

  // Newsletter demo signup
  async subscribeNewsletter(email: string): Promise<{ ok: true }> {
    const existing = readStorage<string[]>(KEYS.newsletter, []);
    if (!existing.includes(email.toLowerCase())) {
      writeStorage(KEYS.newsletter, [...existing, email.toLowerCase()]);
    }
    return delay({ ok: true as const }, 250);
  },
};
