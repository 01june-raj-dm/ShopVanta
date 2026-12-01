# ShopVanta — Shop Smart. Live Better.

Full-stack multi-category e-commerce platform built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Supabase (PostgreSQL + Auth + Storage + RLS)**, and **Razorpay + Cash on Delivery** checkout.

## Features
- **8 Product Categories:** Men's Fashion, Women's Fashion, Electronics, Beauty & Personal Care, Home & Living, Shoes & Footwear, Accessories, and Kids Collection with dedicated category pages and query-synced filters.
- **Storefront & Product Experience:** Hero showcase, Featured, Trending, Best Sellers, New Arrivals, Special Offers, instant search, multi-image product gallery, stock counters, verified reviews, related products, and persistent shopping cart drawer & page.
- **Checkout & Payments:** Authoritative server-side order pricing and atomic stock decrement (`decrement_product_stock` RPC), Cash on Delivery (COD), and real Razorpay Orders API + HMAC-SHA256 verification (no simulated payment success).
- **Blogging System:** Filterable blog index, SEO-friendly `/blog/[slug]` articles with `BlogPosting` JSON-LD, and full admin Create/Edit/Delete CMS.
- **Secure Admin Dashboard (`/admin`):** Role-protected KPI overview, multi-image upload to Supabase Storage, Product CRUD, Category CRUD, Order fulfillment management, Customer directory, Inventory control, Blog CMS, and Contact message inbox.
- **Technical SEO & Analytics:** Unique metadata, canonical tags, Open Graph, `Organization`, `WebSite`, `BreadcrumbList`, `Product`, and `BlogPosting` JSON-LD, dynamic `/sitemap.xml`, `/robots.txt`, `/llms.txt`, and GA4 / GTM / Google Ads / Search Console integration.

## Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) and Razorpay keys.
3. Run the SQL migrations in Supabase SQL Editor:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/seed.sql`
4. Start the local development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Quality Checks
```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Documentation & Deployment
- **Live Website (Render):** https://shopvanta.onrender.com
- **GitHub Repository:** https://github.com/01june-raj-dm/ShopVanta
- **Deploy to Render (Blueprint):** https://render.com/deploy?repo=https://github.com/01june-raj-dm/ShopVanta
- [System Architecture & Tech Stack](docs/ARCHITECTURE.md)
- [Supabase, Razorpay & Deployment Guide (Netlify / Render / Railway)](docs/DEPLOYMENT.md)
