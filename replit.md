# Vura — Global E-commerce Platform

## Overview

Vura is a mobile-first global marketplace similar to Temu and AliExpress. Built with React + Vite frontend, Express backend, and PostgreSQL database.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS v4 (artifacts/vura, preview at `/`)
- **API framework**: Express 5 (artifacts/api-server, at `/api`)
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: Clerk (Google OAuth, email/password) via `@clerk/react` + `@clerk/express`
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle for API server)

## Key Features

- Google OAuth + email authentication via Clerk
- Mobile-first bottom navigation (Home, Search, Cart, Account)
- Product catalog with categories, search, filters, ratings
- Shopping cart with quantity management
- Order management and history
- User profile with currency switcher (USD, EUR, SAR, DZD, GBP, AUD, CAD)
- i18n: English (LTR), Arabic (RTL), French — auto-detected from system
- Shipping estimator for 14+ countries
- Product cards showing price, original price, rating, review count, shipping info

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Architecture

### Frontend (artifacts/vura)
- Routes: `/`, `/home`, `/search`, `/product/:id`, `/cart`, `/orders`, `/orders/:id`, `/account`, `/sign-in`, `/sign-up`
- State: React Query for server data, PreferencesProvider for language/currency
- Auth: Clerk with branded sign-in/sign-up pages

### API (artifacts/api-server)
- `/api/products` — product list with filters
- `/api/products/featured` — featured products
- `/api/products/trending` — top-rated/sold products
- `/api/products/:id` — product detail
- `/api/categories` — category list with counts
- `/api/cart` — cart CRUD (requires auth)
- `/api/orders` — order management (requires auth)
- `/api/profile` — user profile CRUD (requires auth)
- `/api/shipping/estimate` — shipping cost calculator

### Database (lib/db)
Tables: `categories`, `products`, `users`, `cart_items`, `orders`, `order_items`

### Shared Libraries
- `lib/api-spec` — OpenAPI spec + Orval config
- `lib/api-client-react` — Generated React Query hooks
- `lib/api-zod` — Generated Zod validation schemas

## Color Palette
- Primary: #FFD700 (Vibrant Yellow)
- Secondary: #FFFFFF (White)
- Text: #1A1A1A (Deep Charcoal)

## Admin Dashboard (`artifacts/admin`, at `/admin/`)

A secure, separate admin-only React+Vite application.

### Access Control
- URL: `/admin/`
- Only `bellaoerhassan008@gmail.com` can access the dashboard
- After Clerk sign-in, email is verified against the allowed admin email
- Non-matching emails see an "Access Denied" screen immediately

### Admin Dashboard Sections
- **Overview** — Stats cards: Total Sales, Total Orders, New Customers (30d), Total Products, Pending Orders. Real-time polling every 10s.
- **Order Management** — Full orders table with status dropdown (pending/confirmed/shipped/delivered/cancelled), tracking number input, customer details, and product expansion rows
- **Product Manager** — Add new products with EN/AR/FR multilingual support, price, image, category, stock, shipping, featured toggle. Delete and toggle featured inline.
- **Shipping Hub** — All orders with carrier selector (DHL, FedEx, Aramex, AliExpress, Algérie Poste, etc.), tracking number input, one-click "Ship" and "Delivered" actions, status stats cards
- **Admin Profile** — Owner account info, store summary stats, password management via Clerk portal

### Admin API Routes (all require Clerk JWT)
- `GET /api/admin/stats` — Aggregated totals
- `GET /api/admin/orders` — All orders with customer info and items
- `PATCH /api/admin/orders/:id` — Update status and/or tracking number
- `GET /api/admin/products` — All products with category names
- `POST /api/admin/products` — Create product
- `PATCH /api/admin/products/:id` — Update product fields
- `DELETE /api/admin/products/:id` — Delete product
- `GET /api/admin/customers` — All registered customers

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
