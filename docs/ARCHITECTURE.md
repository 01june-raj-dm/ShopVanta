# ShopVanta — System Architecture & Technology Stack

**Project Name:** ShopVanta  
**Tagline:** *Shop Smart. Live Better.*  
**Architecture Style:** Full-Stack Server-Rendered Next.js App Router + Supabase PostgreSQL + Razorpay Payments

---

## 1. Technology Stack

| Layer | Technology | Purpose & Rationale |
|---|---|---|
| **Framework** | **Next.js 16 (App Router) + React 19 + TypeScript** | Server-side rendering (SSR) & dynamic metadata for Technical SEO, Core Web Vitals, App Router API routes, Server Actions, and edge-ready middleware. |
| **Styling & UI** | **Tailwind CSS v4 + Lucide Icons** | Utility-first responsive design system enforcing the **White / Black / Orange** brand identity, smooth CSS transitions, and zero runtime CSS overhead. |
| **Typography** | **Self-hosted `Plus Jakarta Sans`, `Inter`, `JetBrains Mono` via `next/font/local` + `@fontsource-variable`** | Zero-network build-time font bundling with zero Cumulative Layout Shift (CLS). |
| **Database** | **Supabase (PostgreSQL)** | Relational PostgreSQL database with atomic RPC functions (`decrement_product_stock`), triggers, views, and foreign-key integrity across 9 tables. |
| **Authentication & Security** | **Supabase Auth (`@supabase/ssr`) + Row Level Security (RLS)** | Cookie-based SSR session management, customer & admin roles (`is_admin()`), strict table & storage RLS policies, Zod input validation. |
| **Media & Image Storage** | **Supabase Storage + `next/image`** | Multi-image product & blog uploads stored in public/authenticated buckets (`product-images`, `blog-images`) with AVIF/WebP image optimization. |
| **Payments** | **Razorpay Orders API & Checkout.js + Cash on Delivery (COD)** | Real server-side Razorpay order creation, HMAC-SHA256 cryptographic signature verification, webhook verification, and COD order placement (zero simulated payments). |
| **Technical SEO & GEO** | **Next.js Metadata API, JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt`** | Unique page titles/meta/canonicals, Open Graph, Schema.org (`Organization`, `Product`, `BreadcrumbList`, `BlogPosting`), dynamic sitemap, and LLM crawler index. |
| **Analytics & Marketing** | **Google Tag Manager, GA4, Google Ads, Google Search Console** | Configurable env-driven tags tracking `view_item`, `add_to_cart`, `begin_checkout`, and verified `purchase` events. |
| **Testing & Quality** | **TypeScript, ESLint, Vitest** | Strict static type-checking, linting, and unit/integration verification of cart math, Razorpay HMAC verification, SEO schema generation, and validation schemas. |
| **Deployment Targets** | **Netlify, Render, Railway + GitHub** | Multi-target IaC configs (`netlify.toml`, `render.yaml`, `railway.json`, `Dockerfile`) and `.env.example`. |

---

## 2. Database Schema Overview (PostgreSQL + Supabase)

```
categories (1) ────────< (N) products (1) ────────< (N) product_reviews
                                │
                                └────────< (N) order_items >──────── (N) orders (N) >──── (1) customers (auth.users)

blog_posts (standalone editorial CMS)
contact_messages (contact form submissions)
newsletter_subscribers (email opt-ins)
```

### Core Tables & Policies
1. **`categories`**: `id`, `name`, `slug`, `description`, `image_url`, `display_order`, `created_at`, `updated_at`
2. **`products`**: `id`, `name`, `slug`, `sku`, `short_description`, `description`, `regular_price`, `discount_price`, `category_id`, `images` (`text[]`), `stock_quantity`, `is_featured`, `is_trending`, `is_bestseller`, `is_new_arrival`, `is_active`, `rating_avg`, `rating_count`, `meta_title`, `meta_description`, `created_at`, `updated_at`
3. **`customers`**: `id` (`auth.users.id`), `full_name`, `email`, `phone`, `address`, `city`, `state`, `pin_code`, `role` (`customer` | `admin`), `created_at`, `updated_at`
4. **`orders`**: `id`, `order_number`, `customer_id`, `customer_name`, `customer_email`, `customer_phone`, `shipping_address`, `city`, `state`, `pin_code`, `subtotal`, `discount_total`, `shipping_cost`, `total_amount`, `payment_method` (`razorpay` | `cod`), `payment_status` (`pending` | `paid` | `failed` | `refunded`), `order_status`, `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`, `notes`, `created_at`, `updated_at`
5. **`order_items`**: `id`, `order_id`, `product_id`, `product_name`, `product_slug`, `product_image`, `unit_price`, `quantity`, `line_total`, `created_at`
6. **`product_reviews`**: `id`, `product_id`, `customer_id`, `author_name`, `rating`, `title`, `comment`, `is_verified_purchase`, `created_at`
7. **`blog_posts`**: `id`, `title`, `slug`, `excerpt`, `content`, `featured_image`, `image_alt`, `category`, `author_name`, `is_published`, `published_at`, `meta_title`, `meta_description`, `created_at`, `updated_at`
8. **`contact_messages`**: `id`, `full_name`, `email`, `phone`, `subject`, `message`, `status`, `created_at`
9. **`newsletter_subscribers`**: `id`, `email`, `created_at`

---

## 3. Application Directory Architecture

```text
src/
├── app/
│   ├── (storefront)/                 # Storefront routes with shared Header & Footer
│   │   ├── page.tsx                  # Homepage (Hero, Categories, Featured, Trending, Best Sellers, New Arrivals, Offers, Testimonials, Newsletter)
│   │   ├── shop/page.tsx             # Full catalog with search, category, price, discount & stock filters
│   │   ├── categories/page.tsx       # All 8 categories showcase
│   │   ├── category/[slug]/page.tsx  # Dedicated category pages with filters & SEO metadata
│   │   ├── product/[slug]/page.tsx   # Product gallery, stock, reviews, Add to Cart, Buy Now, related products, Product JSON-LD
│   │   ├── cart/page.tsx             # Full shopping cart view & summary
│   │   ├── checkout/page.tsx         # Validated checkout (Razorpay + COD)
│   │   ├── checkout/success/page.tsx # Verified order confirmation page
│   │   ├── blog/page.tsx             # Blog listing & category filter
│   │   ├── blog/[slug]/page.tsx      # Individual blog article + BlogPosting JSON-LD + related posts
│   │   ├── about/page.tsx            # About Us page
│   │   ├── contact/page.tsx          # Contact Us form + Google Maps + social links
│   │   ├── login/page.tsx            # Customer & Admin sign-in
│   │   ├── register/page.tsx         # Customer registration
│   │   └── account/page.tsx          # Customer profile & order history
│   ├── admin/                        # Protected Admin Dashboard (role === 'admin')
│   │   ├── layout.tsx                # Admin shell & server-side admin role verification
│   │   ├── page.tsx                  # KPI overview, revenue metrics, low stock & recent orders
│   │   ├── products/                 # List, New, Edit product CRUD + multi-image upload
│   │   ├── categories/page.tsx       # Category CRUD
│   │   ├── orders/page.tsx           # Order management & status updates
│   │   ├── customers/page.tsx        # Customer directory & spend metrics
│   │   ├── inventory/page.tsx        # Stock & inventory management
│   │   ├── blogs/                    # Blog post CRUD (create, edit, delete)
│   │   └── messages/page.tsx         # Contact message inbox
│   ├── api/
│   │   ├── health/route.ts           # Healthcheck for Render/Railway/Netlify
│   │   ├── products/route.ts         # Search & filtered products API
│   │   ├── reviews/route.ts          # Product review submission
│   │   ├── contact/route.ts          # Contact form submission
│   │   ├── newsletter/route.ts       # Newsletter subscription
│   │   ├── checkout/cod/route.ts     # Cash on Delivery order placement
│   │   ├── checkout/razorpay/
│   │   │   ├── create-order/route.ts # Real Razorpay order creation
│   │   │   └── verify/route.ts       # HMAC-SHA256 payment verification & stock decrement
│   │   ├── webhooks/razorpay/route.ts# Razorpay webhook handler
│   │   └── admin/...                 # Admin CRUD & Supabase Storage upload endpoints
│   ├── sitemap.ts                    # Dynamic XML sitemap
│   ├── robots.ts                     # Dynamic robots.txt
│   └── llms.txt/route.ts             # Dynamic llms.txt for AI crawlers
├── components/
│   ├── brand/Logo.tsx                # ShopVanta custom SVG logo
│   ├── layout/                       # Header, SearchBar, CartDrawer, Footer
│   ├── storefront/                   # HeroBanner, ProductCard, ProductGrid, CategoryCard, Gallery, Reviews, Testimonials, Newsletter
│   ├── checkout/                     # CheckoutClient, Razorpay loader
│   ├── admin/                        # AdminSidebar, ProductForm, ImageUploader, StatsCards, etc.
│   ├── seo/                          # JsonLd helper components
│   └── analytics/                    # GoogleIntegrations (GTM, GA4, Ads, GSC) + trackEvent
├── context/CartContext.tsx           # Persistent cart state with automatic subtotal, discount & shipping math
├── lib/
│   ├── supabase/                     # client.ts, server.ts, admin.ts, middleware.ts
│   ├── db/                           # Typed data-access layer (catalog, orders, blog, admin)
│   ├── pricing.ts                    # Shared authoritative cart/shipping/discount calculations
│   ├── razorpay.ts                   # Razorpay API client & HMAC-SHA256 verifier
│   ├── validators.ts                 # Zod schemas for checkout, contact, products, blogs, reviews
│   └── seo.ts                        # Metadata & JSON-LD builders
└── types/database.ts                 # Strict TypeScript domain models
supabase/
├── migrations/001_initial_schema.sql # Complete PostgreSQL schema, functions, triggers, RLS, storage policies
└── seed.sql                          # 8 categories, rich multi-category products, blog posts, sample reviews
```
