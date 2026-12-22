export type DataMode = 'mock' | 'api';

const rawMode = (import.meta.env.VITE_DATA_MODE || 'mock').toLowerCase();

export const APP_CONFIG = {
  /**
   * "mock" (Stage 1 default) uses local in-browser mock persistence.
   * "api"  (Stage 2) delegates calls to the independently hosted backend API.
   */
  dataMode: (rawMode === 'api' ? 'api' : 'mock') as DataMode,
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || 'https://api.example.com/v1').replace(
    /\/+$/,
    ''
  ),
  apiTimeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS) || 10000,
  currency: import.meta.env.VITE_STORE_CURRENCY || 'SAR',
  freeShippingThreshold: 500,
  vatRate: 0.15,
  shippingRates: {
    standard: 35,
    express: 65,
    pickup: 0,
  },
} as const;
