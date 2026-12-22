export type Language = 'en' | 'ar';

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface ProductColor {
  id: string;
  name: LocalizedText;
  hex: string;
}

export interface ProductSpec {
  label: LocalizedText;
  value: LocalizedText;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: LocalizedText;
  comment: LocalizedText;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  description: LocalizedText;
  categoryId: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  lowStockThreshold: number;
  images: string[];
  colors: ProductColor[];
  sizes?: LocalizedText[];
  badges: ('new' | 'bestseller' | 'sale' | 'limited')[];
  featured: boolean;
  active: boolean;
  specs: ProductSpec[];
  reviews: ProductReview[];
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  image: string;
  featured: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedColorId?: string;
  selectedSize?: string;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  name: LocalizedText;
  image: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  colorName?: LocalizedText;
  size?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    street: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
  };
  deliveryMethod: 'standard' | 'express' | 'pickup';
  paymentMethod: 'card_demo' | 'cod_demo' | 'applepay_demo';
  items: OrderItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  notes?: string;
}

export type CustomerSegment = 'vip' | 'repeat' | 'new';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  segment: CustomerSegment;
  joinedAt: string;
  avatarInitials: string;
  rewardPoints: number;
  ordersCount: number;
  totalSpent: number;
  active: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  rewardPoints: number;
  addresses: Address[];
  notifications: {
    orders: boolean;
    promotions: boolean;
    restocks: boolean;
  };
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

export interface PromoCode {
  code: string;
  discountPercent: number;
  minSubtotal: number;
  label: LocalizedText;
}

export interface RevenuePoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface DashboardMetrics {
  totalRevenue: number;
  revenueChange: number;
  totalOrders: number;
  ordersChange: number;
  activeProducts: number;
  totalCustomers: number;
  customersChange: number;
  avgOrderValue: number;
  lowStockCount: number;
  outOfStockCount: number;
}
