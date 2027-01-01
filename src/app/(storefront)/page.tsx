import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Flame,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  TrendingUp,
  Truck,
} from "lucide-react";
import { getCategories, getProducts } from "@/lib/db/catalog";
import { buildFaqJsonLd, buildMetadata, SITE_NAME, SITE_TAGLINE } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  GOOGLE_BUSINESS_PROFILE_URL,
  GoogleBusinessIcon,
} from "@/components/brand/SocialIcons";
import { CategoryCard } from "@/components/storefront/CategoryCard";
import { ProductCard } from "@/components/storefront/ProductCard";
import { LazyNewsletterSection } from "@/components/storefront/LazyNewsletterSection";
import { selectHomepageSections } from "@/lib/home-sections";
import type { Product } from "@/types/database";

export const revalidate = 300;

export const metadata = buildMetadata({
  title: `${SITE_NAME} Online Shopping — Shop Fashion & Electronics`,
  description:
    "ShopVanta online shopping: shop smart for Men's & Women's Fashion, Electronics, Beauty, Home & Living, Shoes, Accessories, and Kids Collection.",
  path: "/",
  absoluteTitle: true,
});

const TESTIMONIALS = [
  {
    name: "Ananya Deshmukh",
    location: "Mumbai",
    product: "Electronics · Studio ANC Headphones",
    quote:
      "The build quality rivals double the price tag, delivery reached me in 36 hours, and online shopping checkout with Razorpay UPI was effortless.",
    rating: 5,
  },
  {
    name: "Karthik Subramanian",
    location: "Bengaluru",
    product: "Shoes & Footwear · Running Sneakers",
    quote:
      "Clean design, accurate sizing guide, and genuinely responsive cushioning. ShopVanta has become my default online store for essentials.",
    rating: 5,
  },
  {
    name: "Neha Malhotra",
    location: "New Delhi",
    product: "Women's Fashion · Summer Linen Dress",
    quote:
      "The summer linen dress feels airy and breathable even in peak heat. Packaging was eco-friendly and customer support answered within minutes.",
    rating: 5,
  },
];

const HOME_FAQS = [
  {
    question: "How fast does ShopVanta ship orders across India?",
    answer:
      "ShopVanta dispatches in-stock orders promptly from our fulfillment network. Express Pan-India delivery takes 2–5 business days, and shipping is free on all orders above ₹999.",
  },
  {
    question: "What payment methods are accepted on ShopVanta?",
    answer:
      "You can pay securely via Razorpay using UPI, Visa/Mastercard/RuPay cards, NetBanking, and popular wallets over 256-bit SSL encryption, or choose Cash on Delivery (COD) across eligible PIN codes.",
  },
  {
    question: "What is ShopVanta's return and replacement policy?",
    answer:
      "Every ShopVanta order is covered by a 14-day hassle-free return and replacement policy for unused items in original packaging with tags intact.",
  },
  {
    question: "Are products on ShopVanta 100% authentic and quality-checked?",
    answer:
      "Yes. Every item across Men's Fashion, Women's Fashion, Electronics, Beauty & Personal Care, Home & Living, Footwear, Accessories, and Kids Collection undergoes quality verification and comes with a GST-compliant invoice.",
  },
  {
    question: "How can I contact ShopVanta customer support?",
    answer:
      "Our customer care team is available Monday through Sunday from 9:00 AM to 8:00 PM IST via phone or WhatsApp at +91 7202011313, or through our Contact Us form at ShopVanta Retail HQ in Junagadh, Gujarat.",
  },
];

function ProductSection({
  id,
  eyebrow,
  title,
  icon,
  products,
  viewAllHref,
  bgClass = "bg-white",
}: {
  id: string;
  eyebrow: string;
  title: string;
  icon: React.ReactNode;
  products: Product[];
  viewAllHref: string;
  bgClass?: string;
}) {
  if (products.length === 0) return null;

  return (
    <section id={id} className={`${bgClass} py-14 sm:py-16`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-600">
              {icon}
              {eyebrow}
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
              {title}
            </h2>
          </div>
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-950 hover:border-orange-500 hover:text-orange-600 transition-colors"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  const {
    featuredProducts,
    trendingProducts,
    specialOffers,
    bestSellers,
    newArrivals,
  } = selectHomepageSections(allProducts);

  return (
    <div>
      {/* 1. HERO BANNER */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-orange-600/20 blur-3xl" />
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-20">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="pt-2 font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:pt-6 lg:text-6xl">
              {SITE_NAME} Online Shopping:{" "}
              <span className="text-orange-500">{SITE_TAGLINE}</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-neutral-300 sm:text-lg">
              Enjoy curated online shopping on ShopVanta across Men&apos;s Fashion, Women&apos;s Fashion,
              Electronics, Beauty, Home &amp; Living, footwear, and kids essentials—backed by
              fast shipping and secure Razorpay &amp; COD checkout.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/shop"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-orange-600 px-7 text-sm font-bold text-white shadow-lg shadow-orange-600/25 hover:bg-orange-500 transition-all"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-neutral-700 bg-neutral-900 px-7 text-sm font-semibold text-white hover:border-white transition-colors"
              >
                Explore 8 Categories
              </Link>
            </div>

            {/* Trust metrics */}
            <div className="grid grid-cols-3 gap-4 border-t border-neutral-800 pt-6 text-xs sm:text-sm">
              <div>
                <p className="font-display text-lg font-extrabold text-white sm:text-xl">
                  Free Shipping
                </p>
                <p className="text-neutral-400">Orders ₹999+</p>
              </div>
              <div>
                <p className="font-display text-lg font-extrabold text-orange-400 sm:text-xl">
                  100% Authentic
                </p>
                <p className="text-neutral-400">Curated quality</p>
              </div>
              <div>
                <p className="font-display text-lg font-extrabold text-white sm:text-xl">
                  Razorpay &amp; COD
                </p>
                <p className="text-neutral-400">Secure checkout</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900 shadow-2xl">
              <Image
                src="/images/hero-showcase.jpg"
                alt="ShopVanta curated headphones, smartwatch, and running shoes showcase"
                width={1200}
                height={670}
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                fetchPriority="high"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Value Strip */}
      <section className="border-b border-neutral-200 bg-neutral-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:px-8 text-xs sm:text-sm">
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 shrink-0 text-orange-600" />
            <span className="font-semibold text-neutral-900">Express Pan-India Delivery</span>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-orange-600" />
            <span className="font-semibold text-neutral-900">Encrypted Razorpay Payments</span>
          </div>
          <div className="flex items-center gap-3">
            <Award className="h-5 w-5 shrink-0 text-orange-600" />
            <span className="font-semibold text-neutral-900">14-Day Hassle-Free Returns</span>
          </div>
          <div className="flex items-center gap-3">
            <Tag className="h-5 w-5 shrink-0 text-orange-600" />
            <span className="font-semibold text-neutral-900">Direct Member Savings</span>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY CATEGORY */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                8 Curated Worlds
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
                Shop by Category — Fashion, Electronics &amp; Living
              </h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-neutral-950 hover:text-orange-600 transition-colors"
            >
              All Categories
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS */}
      <ProductSection
        id="featured"
        eyebrow="Editor's Pick"
        title="Featured Fashion & Electronics"
        icon={<Sparkles className="h-3.5 w-3.5" />}
        products={featuredProducts}
        viewAllHref="/shop?sort=featured"
        bgClass="bg-neutral-50 border-y border-neutral-200"
      />

      {/* 4. TRENDING PRODUCTS */}
      <ProductSection
        id="trending"
        eyebrow="Most Viewed This Week"
        title="Trending Online Shopping Picks"
        icon={<TrendingUp className="h-3.5 w-3.5" />}
        products={trendingProducts}
        viewAllHref="/shop?sort=rating"
        bgClass="bg-white"
      />

      {/* 5. SPECIAL OFFERS BANNER + DEALS */}
      <section id="special-offers" className="bg-neutral-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-6 rounded-3xl border border-orange-500/30 bg-gradient-to-r from-orange-600 to-orange-500 p-8 sm:flex-row sm:items-center">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-950/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                <Flame className="h-3.5 w-3.5" />
                Limited-Time Markdowns
              </span>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                Special Offers: Save Up to 31% Today
              </h2>
              <p className="text-sm text-orange-50">
                Handpicked wireless headphones, tailored linen fashion, and daily skincare for ShopVanta online shopping.
              </p>
            </div>
            <Link
              href="/shop?onSale=true"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-neutral-950 px-7 text-sm font-bold text-white hover:bg-neutral-800 transition-colors"
            >
              Shop All Deals
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {specialOffers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. BEST SELLERS */}
      <ProductSection
        id="bestsellers"
        eyebrow="Customer Favorites"
        title="Best Sellers"
        icon={<Award className="h-3.5 w-3.5" />}
        products={bestSellers}
        viewAllHref="/shop?sort=rating"
        bgClass="bg-white"
      />

      {/* 7. NEW ARRIVALS */}
      <ProductSection
        id="new-arrivals"
        eyebrow="Fresh In Stock"
        title={bestSellers.length > 0 ? "New Arrivals" : "New Arrivals & Best Sellers"}
        icon={<Sparkles className="h-3.5 w-3.5" />}
        products={newArrivals}
        viewAllHref="/shop?sort=newest"
        bgClass="bg-neutral-50 border-y border-neutral-200"
      />

      {/* 8. EDITORIAL GUIDES & INTERNAL LINKS */}
      <section className="border-t border-neutral-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                ShopVanta Journal
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
                Buying Guides &amp; Smart Living Tips
              </h2>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-neutral-950 hover:text-orange-600 transition-colors"
            >
              Read All Guides
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/blog/anc-headphones-vs-earbuds-buying-guide"
              className="group rounded-2xl border border-neutral-200 bg-neutral-50 p-5 hover:border-orange-500 transition-colors"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                Electronics &amp; Audio
              </span>
              <h3 className="mt-1.5 font-display text-base font-bold text-neutral-950 group-hover:text-orange-600">
                ANC Headphones vs Earbuds Buying Guide
              </h3>
              <p className="mt-2 text-xs text-neutral-600">
                Compare active noise cancellation, driver size, and USB-C audio before choosing your next headset.
              </p>
            </Link>

            <Link
              href="/blog/build-versatile-capsule-wardrobe-work-weekends"
              className="group rounded-2xl border border-neutral-200 bg-neutral-50 p-5 hover:border-orange-500 transition-colors"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                Fashion Essentials
              </span>
              <h3 className="mt-1.5 font-display text-base font-bold text-neutral-950 group-hover:text-orange-600">
                Build a Versatile Capsule Wardrobe
              </h3>
              <p className="mt-2 text-xs text-neutral-600">
                Pair merino overshirts, stretch chinos, and European flax linen dresses for work and weekends.
              </p>
            </Link>

            <Link
              href="/blog/smart-skincare-layering-morning-evening-routine"
              className="group rounded-2xl border border-neutral-200 bg-neutral-50 p-5 hover:border-orange-500 transition-colors"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                Beauty &amp; Skincare
              </span>
              <h3 className="mt-1.5 font-display text-base font-bold text-neutral-950 group-hover:text-orange-600">
                Morning vs Evening Skincare Layering
              </h3>
              <p className="mt-2 text-xs text-neutral-600">
                Learn how to pair stabilized Vitamin C serum with bio-identical ceramide barrier cream.
              </p>
            </Link>

            <Link
              href="/blog/minimalist-home-living-upgrades-transform-room"
              className="group rounded-2xl border border-neutral-200 bg-neutral-50 p-5 hover:border-orange-500 transition-colors"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                Home &amp; Living
              </span>
              <h3 className="mt-1.5 font-display text-base font-bold text-neutral-950 group-hover:text-orange-600">
                5 Minimalist Home &amp; Living Upgrades
              </h3>
              <p className="mt-2 text-xs text-neutral-600">
                Explore CRI 95+ architectural lighting and kiln-fired stoneware for calm everyday spaces.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* 9. CUSTOMER TESTIMONIALS */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
              Trusted by Online Shoppers
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
              ShopVanta Customer Reviews
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Real online shopping stories from customers across India who shop with ShopVanta.
            </p>
            <div className="mt-4">
              <a
                href={GOOGLE_BUSINESS_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-900 hover:border-orange-500 hover:text-orange-600 transition-colors"
              >
                <GoogleBusinessIcon className="h-3.5 w-3.5 text-orange-600" />
                View &amp; Review Us on Google
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-neutral-50 p-6 transition-shadow hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="h-4 w-4 fill-orange-500 text-orange-500"
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-neutral-700">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <footer className="mt-6 border-t border-neutral-200 pt-4">
                  <p className="font-display text-sm font-bold text-neutral-950">
                    {t.name}{" "}
                    <span className="font-normal text-neutral-500">· {t.location}</span>
                  </p>
                  <p className="text-xs font-medium text-orange-600">{t.product}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="border-t border-neutral-200 bg-neutral-50 py-16">
        <JsonLd data={buildFaqJsonLd(HOME_FAQS)} />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-600">
              <HelpCircle className="h-3.5 w-3.5" />
              Helpful Answers
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
              Frequently Asked Questions About ShopVanta
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Everything you need to know about shipping, Razorpay &amp; COD payments, quality guarantees, and 14-day returns.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            {HOME_FAQS.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-neutral-200 bg-white p-6"
              >
                <h3 className="font-display text-base font-bold text-neutral-950">
                  {faq.question}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. NEWSLETTER SUBSCRIPTION */}
      <LazyNewsletterSection />
    </div>
  );
}
