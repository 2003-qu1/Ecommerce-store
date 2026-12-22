import { APP_CONFIG } from './config';
import { httpRequest } from './httpClient';
import { mockDb } from './mockDatabase';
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

const isApiMode = APP_CONFIG.dataMode === 'api';

/**
 * Centralized API Service Layer.
 *
 * Stage 1 (default): Uses mockDb backed by localStorage.
 * Stage 2 (later):   Set VITE_DATA_MODE=api and VITE_API_BASE_URL to connect
 *                    to the independently hosted backend API without rewriting UI.
 * Stage 3 (later):   Backend connects to Firebase / Cloud Firestore independently.
 */
export const productsApi = {
  list(): Promise<Product[]> {
    return isApiMode ? httpRequest<Product[]>('/products') : mockDb.listProducts();
  },
  getBySlug(slug: string): Promise<Product | null> {
    return isApiMode
      ? httpRequest<Product | null>(`/products/${encodeURIComponent(slug)}`)
      : mockDb.getProductBySlug(slug);
  },
  save(product: Product): Promise<Product> {
    return isApiMode
      ? httpRequest<Product>(`/products/${encodeURIComponent(product.id)}`, {
          method: 'PUT',
          body: product,
        })
      : mockDb.upsertProduct(product);
  },
  remove(id: string): Promise<void> {
    return isApiMode
      ? httpRequest<void>(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' })
      : mockDb.deleteProduct(id);
  },
  updateStock(productId: string, stock: number): Promise<Product> {
    return isApiMode
      ? httpRequest<Product>(`/products/${encodeURIComponent(productId)}/stock`, {
          method: 'PATCH',
          body: { stock },
        })
      : mockDb.updateStock(productId, stock);
  },
  addReview(productId: string, review: ProductReview): Promise<Product> {
    return isApiMode
      ? httpRequest<Product>(`/products/${encodeURIComponent(productId)}/reviews`, {
          method: 'POST',
          body: review,
        })
      : mockDb.addReview(productId, review);
  },
};

export const categoriesApi = {
  list(): Promise<Category[]> {
    return isApiMode
      ? httpRequest<Category[]>('/categories')
      : mockDb.listCategories();
  },
  save(category: Category): Promise<Category> {
    return isApiMode
      ? httpRequest<Category>(`/categories/${encodeURIComponent(category.id)}`, {
          method: 'PUT',
          body: category,
        })
      : mockDb.upsertCategory(category);
  },
  remove(id: string): Promise<void> {
    return isApiMode
      ? httpRequest<void>(`/categories/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        })
      : mockDb.deleteCategory(id);
  },
};

export const ordersApi = {
  list(): Promise<Order[]> {
    return isApiMode ? httpRequest<Order[]>('/orders') : mockDb.listOrders();
  },
  create(order: Order): Promise<Order> {
    return isApiMode
      ? httpRequest<Order>('/orders', { method: 'POST', body: order })
      : mockDb.createOrder(order);
  },
  updateStatus(orderId: string, status: OrderStatus): Promise<Order> {
    return isApiMode
      ? httpRequest<Order>(`/orders/${encodeURIComponent(orderId)}/status`, {
          method: 'PATCH',
          body: { status },
        })
      : mockDb.updateOrderStatus(orderId, status);
  },
};

export const customersApi = {
  list(): Promise<Customer[]> {
    return isApiMode
      ? httpRequest<Customer[]>('/customers')
      : mockDb.listCustomers();
  },
};

export const dashboardApi = {
  getMetrics(): DashboardMetrics {
    return mockDb.getMetrics();
  },
  getRevenueTrend(range: '7d' | '30d' | '12m'): RevenuePoint[] {
    return mockDb.getRevenueTrend(range);
  },
};

export const promosApi = {
  validate(code: string) {
    return mockDb.validatePromo(code);
  },
};

export const newsletterApi = {
  subscribe(email: string) {
    return isApiMode
      ? httpRequest<{ ok: true }>('/newsletter', {
          method: 'POST',
          body: { email },
        })
      : mockDb.subscribeNewsletter(email);
  },
};

export const demoAdminApi = {
  resetAll() {
    return mockDb.resetAll();
  },
};
