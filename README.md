# SANA (سَنَا) — Bilingual E-Commerce Storefront & Demo Admin

A modern, responsive, bilingual (**English LTR / Arabic RTL**) e-commerce storefront and demo admin console built with **React 19**, **Vite**, **TypeScript**, **Tailwind CSS v4**, **React Router v7**, and **Recharts**.

> **Stage 1 Status:** Frontend only. All products, categories, orders, checkout flows, reviews, and admin mutations run locally in the browser using mock data persisted in `localStorage`. **No real payments are processed and no real database is connected yet.**

---

## Project Architecture Roadmap

| Stage | Scope | Hosting / Stack | Status |
| :--- | :--- | :--- | :--- |
| **Stage 1** | Complete frontend storefront + demo admin dashboard | React, Vite, TypeScript, Tailwind CSS on **Netlify** | **Active (This Repo)** |
| **Stage 2** | Independent REST API backend (no Netlify Functions) | Separate backend service (Node/Express/Fastify/etc.) | Planned |
| **Stage 3** | Persistent cloud database connected through the backend | **Firebase / Cloud Firestore** | Planned |

### Clean Service Abstraction (`src/services/`)
UI components never access `fetch`, Firebase, or `localStorage` directly:
- `src/services/config.ts` — Reads `VITE_DATA_MODE` (`mock` | `api`) and `VITE_API_BASE_URL`
- `src/services/httpClient.ts` — Typed `fetch` wrapper with timeout and auth token hook for Stage 2
- `src/services/mockDatabase.ts` — In-browser mock store seeded from `src/data/` and persisted via `localStorage`
- `src/services/api.ts` — Unified API interface (`productsApi`, `categoriesApi`, `ordersApi`, `customersApi`, `dashboardApi`, `promosApi`, `newsletterApi`)

To switch to the Stage 2 independent backend later, set `VITE_DATA_MODE=api` and `VITE_API_BASE_URL=https://your-api.example.com/v1` in your environment without rewriting UI components.

---

## Features Included

### Storefront
- **Editorial Homepage:** Hero showcase, curated categories, signature featured collection, material story section, tabbed highlights (Best Sellers / New / On Sale), trust values, testimonials, and validated newsletter signup.
- **Full Catalog (`/shop`):** Live debounced search (English, Arabic, SKU), category rail & sidebar filters, price range, availability/featured/sale/new toggles, sorting, mobile filter drawer, and empty state recovery.
- **Product Details (`/products/:slug`):** Multi-image gallery, variant selectors (colors & sizes), stock status, quantity stepper, Add to Cart, Buy Now, Wishlist toggle, expandable specs/shipping/reviews tabs, demo review submission, and related products.
- **Slide-Over Cart Drawer & Full Cart (`/cart`):** Quantity controls, remove items, free shipping progress bar, promo code validation, VAT (15%), subtotal, discount, and total calculation.
- **Wishlist (`/wishlist`):** Save/remove items, move individual or all available items to cart.
- **Simulated Checkout (`/checkout`):** 4-step flow (Shipping → Delivery → Payment Simulation → Review) with validation, card formatting, Cash on Delivery / Apple Pay demo options, and instant order confirmation saved locally.
- **Order History (`/orders`) & Account (`/account`):** Editable demo profile, saved addresses CRUD, language/notification preferences, order search/status filter, and order receipt modal.
- **Arabic & English (`RTL / LTR`):** Instant language switching with automatic `dir="rtl"` / `dir="ltr"`, Arabic typography (`IBM Plex Sans Arabic`), CSS logical properties, and persistent preference.

### Demo Admin Dashboard (`/admin`)
- **Overview (`/admin`):** KPI cards, interactive revenue/orders trend chart (`7D / 30D / 12M`), category stock value chart, recent orders table, and low-stock alerts.
- **Products (`/admin/products`):** Full local CRUD (create/edit bilingual products, SKU, pricing, stock, featured/active status, delete confirmation).
- **Categories (`/admin/categories`):** Add/edit/delete bilingual departments with product assignment guard.
- **Orders (`/admin/orders`):** Search, status filtering, receipt viewer, and live order status updates synced with Customer Order History.
- **Inventory (`/admin/inventory`):** Stock health KPIs, inline `+ / -` stock adjustments, health filters, and CSV export.
- **Customers (`/admin/customers`):** Search, segment filters (`VIP / Repeat / New`), and customer detail modal with linked order history.
- **Reset Demo Data:** One-click reset button in the Admin sidebar to restore initial seed data.

---

## Demo Promo Codes
Use any of these codes in the Shopping Cart to test discount logic:
- `SANA10` — 10% off (minimum subtotal: SAR 200)
- `WELCOME` — 15% off (minimum subtotal: SAR 400)
- `WINTER20` — 20% off (minimum subtotal: SAR 1,000)

---

## Folder Structure

```text
Ecommerce-store/
├── public/
│   ├── _redirects           # Netlify SPA fallback rule
│   ├── favicon.svg
│   └── images/              # Bundled studio product & editorial images
├── src/
│   ├── components/
│   │   ├── cart/            # CartDrawer
│   │   ├── common/          # Modal, ProductImage, RatingStars, StatusBadge, EmptyState
│   │   ├── layout/          # Navbar, Footer
│   │   └── product/         # ProductCard
│   ├── context/             # Language, Toast, StoreData, Cart, Wishlist
│   ├── data/                # Seed categories, products, customers, orders, promos
│   ├── hooks/               # useDebounce, useProfile
│   ├── i18n/                # en.ts, ar.ts, interpolation helpers
│   ├── layouts/             # StorefrontLayout, AdminLayout
│   ├── pages/               # Home, Shop, ProductDetail, Cart, Wishlist, Checkout, Account, Orders, NotFound
│   │   └── admin/           # Overview, Products, Categories, Orders, Inventory, Customers
│   ├── services/            # config, storage, httpClient, mockDatabase, api
│   ├── styles/              # Tailwind v4 theme tokens & global styles
│   ├── types/               # Shared TypeScript interfaces
│   ├── utils/               # Currency, date, discount, CSV export helpers
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── .gitignore
├── index.html
├── netlify.toml             # Netlify build & SPA redirect configuration
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started Locally (VS Code)

### Prerequisites
- Node.js **20+** (recommended LTS)
- npm **10+**

### Installation & Run
```bash
npm install
npm run dev
```
Open the URL printed by Vite (typically `http://localhost:5173`).

> **Note (Windows PowerShell):** If PowerShell blocks `npm.ps1` due to execution policies, run `npm.cmd install` and `npm.cmd run dev` instead.

### Environment Variables (Optional)
Copy `.env.example` to `.env.local` if you want to customize currency or test future API configuration:
```bash
cp .env.example .env.local
```
Never commit `.env.local` or private credentials to Git.

---

## Production Build

```bash
npm run build
npm run preview
```
The production bundle is output to `dist/`.

---

## Deploying to Netlify

This repository is pre-configured for Netlify via `netlify.toml` and `public/_redirects`:
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **SPA Routing:** All paths (`/*`) rewrite to `/index.html` with status `200`, so refreshing routes like `/shop`, `/products/...`, `/checkout`, or `/admin/orders` works cleanly.
- **No Netlify Functions** are configured or used.

### Steps
1. Push this repository to GitHub (after reviewing your code).
2. In Netlify, click **Add new site → Import an existing project**.
3. Select your GitHub repository.
4. Confirm build settings (`npm run build` / `dist`) — Netlify detects `netlify.toml` automatically.
5. Click **Deploy site**.

---

## License / Usage Notice
This project is created as a Stage 1 frontend storefront & demo admin architecture. Sample customer names, orders, and payments are fictional mock data.
