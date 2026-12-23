# Hawaa Homewear

Web storefront and store management dashboard for **Hawaa Homewear (حواء)**, a women's homewear brand delivering across Cairo and Giza.

Built with React, TypeScript, Tailwind CSS, Express, and Supabase (Postgres + Storage), configured for deployment on Vercel.

## Features

- **Multi-page storefront**
  - `/` — Hero, category overview, seasonal favorites, and under-500 EGP edit
  - `/shop` — Filterable catalog with category sidebar, search, in-stock toggle, and sorting
  - `/collections` and `/collections/:slug` — Collection directory and dedicated category pages
  - `/product/:id` — Product detail page with image gallery, fabric info, size/color selection, and related items
  - `/checkout` — Cairo & Giza Cash-on-Delivery checkout with Egyptian mobile validation (`010` / `011` / `012` / `015`) and WhatsApp order confirmation
  - `/about` — Brand overview, fabric guide, and sizing reference
  - `/contact` — Delivery fees, free-delivery threshold, Instagram, and WhatsApp links
- **Store admin dashboard** (private route)
  - Passcode-protected login with rate limiting and HMAC-signed session tokens
  - Add, edit, duplicate, toggle stock, and delete products and categories
  - Browser-side image compression before uploading to Supabase Storage
  - Automatic cleanup of unused product/category images from Supabase Storage on deletion
  - Incoming order tracking (`new`, `confirmed`, `delivering`, `delivered`, `cancelled`)
  - Editable store settings (tagline, announcement bar, Cairo/Giza delivery fees, free-delivery threshold, WhatsApp number, passcode)

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, React Router, Tailwind CSS v4, Lucide Icons
- **Backend:** Express 5 (runs standalone locally and as a Vercel Serverless Function in production)
- **Database & Media:** Supabase Postgres + Supabase Storage (with automatic local JSON/disk fallback when Supabase env vars are absent)

## Local Development

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- API server: `http://localhost:4000`

Without `.env`, the backend automatically runs against a local JSON file (`server/data/store.json`) and local uploads folder (`server/uploads/`).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run Vite frontend and Express API together |
| `npm run build` | Build production frontend into `dist/` |
| `npm run start` | Run Express server directly (serves `dist/` if built) |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |

## Environment Variables

Copy `.env.example` to `.env` for local Supabase testing, or configure these in Vercel **Project Settings → Environment Variables**:

```env
SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_ADMIN_EMAIL=your-backend-service-user@example.com
SUPABASE_ADMIN_PASSWORD=your-strong-service-password
ADMIN_PIN=your-strong-admin-passcode
SESSION_SECRET=long-random-secret-string
```

`SUPABASE_SERVICE_ROLE_KEY` is also supported in place of `SUPABASE_KEY` + service-user credentials.

## Database Setup (Supabase)

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL Editor to create the tables (`store_settings`, `categories`, `products`, `orders`), enable Row Level Security, and create the public `product-images` bucket.
3. Initial categories, products, and default settings seed automatically on the first API request.

## Deployment (Vercel)

`vercel.json` routes `/api/*` to the Express serverless handler (`api/index.ts`) and rewrites all storefront routes to `index.html`.

1. Connect the repository in Vercel (or run `vercel --prod`).
2. Add the environment variables above in **Production** (and **Preview** if used).
3. Deploy.
