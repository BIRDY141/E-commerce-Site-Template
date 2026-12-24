# Customizable E-Commerce Store Template

A reusable, multi-page e-commerce storefront and admin dashboard template built with React, TypeScript, Tailwind CSS, Express, and Supabase (Postgres + Storage), ready for zero-cost deployment on Vercel.

Customize the store name, logo/icon, full color palette, banner imagery, currency, delivery fees, categories, products, and seasonal event themes directly from the built-in admin panel — no code edits required per store.

## Features

- **Full Brand Customization (via Admin → Theme & Events)**
  - Change store name, subtitle/niche, Arabic/secondary name, currency, and social links
  - Upload a custom logo image or pick from 6 built-in emblem styles (`Arabic Crest`, `Monogram`, `Shopping Bag`, `Heart`, `Star`, `Minimal`)
  - Choose from 6 curated color palette presets or pick custom hex colors for every theme token
  - Swap hero, promo banner, and about page photos + edit brand story copy
- **Seasonal & Holiday Theme Toggles**
  - **Ramadan (رمضان كريم):** Hanging fanoos lanterns, golden crescent badge, warm gold accents, and greeting banner
  - **Eid al-Fitr (عيد الفطر):** Crescent & lanterns, champagne-gold & emerald confetti, and Eid greeting banner
  - **Eid al-Adha (عيد الأضحى):** Festive lanterns, desert-gold & olive accents, and Eid greeting banner
  - **Christmas:** Santa hat on the store logo, gentle snowfall overlay, and pine/crimson holiday accents
  - **Halloween:** Witch hat on the store logo, floating bats, and autumn-plum accents
- **Multi-page Storefront**
  - `/` — Editorial hero, category showcase, featured favorites, and promo banner
  - `/shop` — Filterable catalog with category sidebar, search, in-stock filter, and sorting
  - `/collections` and `/collections/:slug` — Collections directory and individual category pages
  - `/product/:id` — Product detail page with photo gallery, variants, sizing, and related items
  - `/checkout` — Cash-on-Delivery checkout with Egyptian mobile validation (`010`/`011`/`012`/`015`) and mandatory WhatsApp order confirmation
  - `/about` and `/contact` — Brand story, sizing/fabric guide, and live delivery info
- **Store Admin Dashboard** (`/admin1672410` — configurable in `src/App.tsx`)
  - Passcode-protected login with rate limiting and HMAC-signed session tokens
  - Full CRUD for products, categories, orders, and store settings
  - Client-side image compression before uploading to Supabase Storage + automatic unused image cleanup on delete

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, React Router, Tailwind CSS v4, Lucide Icons
- **Backend:** Express 5 (standalone Node server locally, Vercel Serverless Function in production)
- **Database & Storage:** Supabase Postgres + Supabase Storage (with automatic local JSON/disk fallback for local development)

## Quick Start (Use as Template)

1. Click **Use this template** on GitHub (or clone this repo).
2. Install dependencies and run locally:

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- API server: `http://localhost:4000`

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run Vite frontend and Express API together |
| `npm run build` | Build production frontend into `dist/` |
| `npm run start` | Run Express server directly (serves `dist/` if built) |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |

## Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Run `supabase/schema.sql` in the Supabase SQL Editor to create `store_settings`, `categories`, `products`, and `orders`, enable Row Level Security, and create the `product-images` bucket.
3. Initial demo catalog and settings seed automatically on the first request.

## Environment Variables

Copy `.env.example` to `.env` locally or add these in Vercel **Project Settings → Environment Variables**:

```env
SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_ADMIN_EMAIL=your-backend-service-user@example.com
SUPABASE_ADMIN_PASSWORD=your-strong-service-password
ADMIN_PIN=your-strong-admin-passcode
SESSION_SECRET=long-random-secret-string
```

`SUPABASE_SERVICE_ROLE_KEY` is also supported in place of `SUPABASE_KEY` + service-user credentials.

## Deployment (Vercel)

`vercel.json` routes `/api/*` to `api/index.ts` and rewrites all storefront routes to `index.html`.

1. Import your repo in Vercel (or run `npx vercel --prod`).
2. Add the environment variables above.
3. Open `/admin1672410` (or your chosen route in `src/App.tsx`), customize the store name, logo, colors, and products under **Theme & Events**, and go live.
