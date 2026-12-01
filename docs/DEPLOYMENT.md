# ShopVanta — Deployment & Operations Guide

## 1. Supabase PostgreSQL Setup
1. Create a free or Pro project at [Supabase](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard.
3. Run [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql) to create all 9 tables, triggers, atomic stock decrement RPC, RLS security policies, and storage buckets (`product-images`, `blog-images`).
4. Run [`supabase/seed.sql`](../supabase/seed.sql) to seed the 8 categories, 17 multi-category products, initial product reviews, and 4 editorial blog posts.
5. **Create Your First Admin User:**
   - Sign up via `/register` on your running site (or create a user under **Authentication → Users** in Supabase).
   - Promote that user to administrator in Supabase SQL Editor:
     ```sql
     update public.customers
     set role = 'admin'
     where email = 'your-admin-email@example.com';
     ```
   - Log in at `/login` and access `/admin`.

---

## 2. Razorpay Live/Test Payment Setup
1. Sign in to [Razorpay Dashboard](https://dashboard.razorpay.com).
2. Under **Settings → API Keys**, generate your `Key ID` and `Key Secret`.
3. Set `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET` in your environment.
4. *(Recommended)* Configure a webhook under **Settings → Webhooks** pointing to:
   `https://your-domain.com/api/webhooks/razorpay`
   listening for `payment.captured` and `payment.failed`, and set `RAZORPAY_WEBHOOK_SECRET`.

> **Important:** ShopVanta performs cryptographic HMAC-SHA256 verification and never simulates payment success. If Razorpay keys are absent, online checkout safely rejects payment initialization while Cash on Delivery remains available.

---

## 3. Google SEO & Analytics Setup
- **Google Search Console:** Add your domain in Search Console, copy the HTML verification token, set `NEXT_PUBLIC_GSC_VERIFICATION`, and submit `https://your-domain.com/sitemap.xml`.
- **Google Analytics 4:** Set `NEXT_PUBLIC_GA4_ID` (e.g. `G-ABC123456`). Events `view_item`, `add_to_cart`, `begin_checkout`, and `purchase` are fired automatically.
- **Google Tag Manager:** Set `NEXT_PUBLIC_GTM_ID` (e.g. `GTM-XXXXXXX`).
- **Google Ads:** Set `NEXT_PUBLIC_GOOGLE_ADS_ID` and `NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL`.

---

## 4. Deploy via GitHub to Netlify, Render, or Railway

### Push to GitHub
```bash
git init
git add .
git commit -m "Initial ShopVanta production release"
git branch -M main
git remote add origin https://github.com/01june-raj-dm/ShopVanta.git
git push -u origin main
```

### Option A: Deploy on Netlify (`netlify.toml`)
1. Connect your GitHub repository in **Netlify → Add new site → Import an existing project**.
2. Netlify reads [`netlify.toml`](../netlify.toml) (`npm run build` + `@netlify/plugin-nextjs`).
3. Add all variables from `.env.example` in **Site configuration → Environment variables**.
4. Set `NEXT_PUBLIC_SITE_URL` to your `https://...` Netlify domain and deploy.

### Option B: Deploy on Render (`render.yaml`)
1. Push your ShopVanta project root to `https://github.com/01june-raj-dm/ShopVanta`.
2. Open the direct Blueprint link (`https://render.com/deploy?repo=https://github.com/01june-raj-dm/ShopVanta`), or in [Render Dashboard](https://dashboard.render.com), click **New → Blueprint** (or **New → Web Service**) and connect `01june-raj-dm/ShopVanta`.
3. Render automatically reads [`render.yaml`](../render.yaml):
   - **Runtime:** Node (`NODE_VERSION=22.15.0`, `plan: free` — switch to `starter` for always-on production)
   - **Build Command:** `npm ci --include=dev && npm run build`
   - **Start Command:** `npm run start`
   - **Health Check Path:** `/api/health`
4. Populate environment variables in Render (`NEXT_PUBLIC_SITE_URL` once assigned, Supabase keys, Razorpay keys, Google tags). Even before setting `NEXT_PUBLIC_SITE_URL`, `getSiteUrl()` reads Render's automatic `RENDER_EXTERNAL_URL`.
5. After deploy finishes (`https://shopvanta.onrender.com`):
   - In **Supabase → Authentication → URL Configuration**, add `https://shopvanta.onrender.com/**` to **Redirect URLs** and set Site URL to `https://shopvanta.onrender.com`.
   - In **Razorpay Dashboard → Webhooks** *(if online payments are enabled)*, set `https://shopvanta.onrender.com/api/webhooks/razorpay`.
   - In **Google Business Profile → Edit profile → Contact → Website**, add `https://shopvanta.onrender.com`.

### Option C: Deploy on Railway (`railway.json`)
1. In Railway Dashboard, click **New Project → Deploy from GitHub repo**.
2. Railway automatically picks up [`railway.json`](../railway.json) (`NIXPACKS` build, healthcheck `/api/health`).
3. Configure the environment variables from `.env.example` under the **Variables** tab and generate a public domain.
