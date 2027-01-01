import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Target,
  Truck,
} from "lucide-react";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: `About Our Story — Company Mission & Values`,
  description:
    "Learn about ShopVanta, our story in Junagadh, Gujarat, our quality curation standards, transparent pricing, and customer-first values across India.",
  path: "/about",
});

const VALUES = [
  {
    icon: <Award className="h-6 w-6 text-orange-600" />,
    title: "Curated Excellence",
    desc: "Every garment, electronic device, and skincare formula passes strict quality and durability benchmarks before listing.",
  },
  {
    icon: <ShieldCheck className="h-6 w-6 text-orange-600" />,
    title: "Transparent Pricing",
    desc: "Honest direct-to-consumer pricing with zero hidden fees, clear stock counts, and authentic seasonal markdowns.",
  },
  {
    icon: <Truck className="h-6 w-6 text-orange-600" />,
    title: "Fast & Reliable Fulfillment",
    desc: "Automated inventory tracking and trusted courier partners ensure rapid doorstep delivery across India.",
  },
  {
    icon: <HeartHandshake className="h-6 w-6 text-orange-600" />,
    title: "Customer-First Care",
    desc: "14-day hassle-free returns, encrypted Razorpay payments, COD flexibility, and responsive human support.",
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-16 pb-16">
      {/* Intro Hero */}
      <section className="bg-neutral-950 text-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-400">
              <Sparkles className="h-3.5 w-3.5" />
              About ShopVanta
            </span>
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Shop Smart. <span className="text-orange-500">Live Better.</span>
            </h1>
            <p className="text-lg leading-relaxed text-neutral-300">
              ShopVanta is a modern multi-category retail destination bringing
              together thoughtfully designed apparel, precision electronics,
              clean personal care, architectural home goods, footwear, and kids
              essentials under one seamless roof.
            </p>
          </div>
        </div>
      </section>

      {/* Company Story */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
              Our Story
            </span>
            <h2 className="font-display text-3xl font-extrabold text-neutral-950">
              Built to Replace Endless Scrolling with Confident Decisions
            </h2>
            <p className="text-base leading-relaxed text-neutral-600">
              Modern shoppers are overwhelmed by cluttered marketplaces filled
              with unverified listings. We founded ShopVanta in Junagadh, Gujarat with a
              simple thesis: build one streamlined store where every product across
              apparel, electronics, personal care, and home living is carefully vetted
              for craftsmanship, fair value, and everyday utility.
            </p>
            <p className="text-base leading-relaxed text-neutral-600">
              Today, ShopVanta serves shoppers across India with live inventory
              visibility, Pan-India dispatch, and secure Razorpay and Cash on
              Delivery checkout.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="rounded-3xl bg-neutral-950 p-7 text-white">
              <p className="font-display text-3xl font-extrabold text-orange-500">
                Pan-India
              </p>
              <p className="mt-2 text-sm text-neutral-300">
                Tracked doorstep delivery across our curated departments
              </p>
            </div>
            <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-7">
              <p className="font-display text-3xl font-extrabold text-neutral-950">
                Vetted
              </p>
              <p className="mt-2 text-sm text-neutral-600">
                Quality-checked essentials with transparent pricing
              </p>
            </div>
            <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-7">
              <p className="font-display text-4xl font-extrabold text-neutral-950">
                8
              </p>
              <p className="mt-2 text-sm text-neutral-600">
                Lifestyle categories engineered for daily living
              </p>
            </div>
            <div className="rounded-3xl bg-orange-600 p-7 text-white">
              <p className="font-display text-4xl font-extrabold">14 Days</p>
              <p className="mt-2 text-sm text-orange-50">
                Easy, transparent return and replacement policy
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-neutral-50 border-y border-neutral-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 space-y-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50">
              <Target className="h-6 w-6 text-orange-600" />
            </div>
            <h2 className="font-display text-2xl font-extrabold text-neutral-950">
              Our Mission
            </h2>
            <p className="text-base leading-relaxed text-neutral-600">
              To empower everyday shoppers with thoughtfully curated, reliable
              products across fashion, technology, and home living—backed by
              honest pricing, fast delivery, and uncompromising security.
            </p>
          </div>

          <div className="rounded-3xl bg-neutral-950 text-white p-8 space-y-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/20">
              <Sparkles className="h-6 w-6 text-orange-400" />
            </div>
            <h2 className="font-display text-2xl font-extrabold">Our Vision</h2>
            <p className="text-base leading-relaxed text-neutral-300">
              To become the most trusted multi-category lifestyle platform where
              quality meets clarity—so every click saves time, elevates daily
              routines, and feels genuinely rewarding.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us & Core Values */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
            Why Choose ShopVanta
          </span>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-neutral-950">
            Our Core Values &amp; Customer Commitment
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((val) => (
            <div
              key={val.title}
              className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3"
            >
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50">
                {val.icon}
              </div>
              <h3 className="font-display text-lg font-bold text-neutral-950">
                {val.title}
              </h3>
              <p className="text-sm leading-relaxed text-neutral-600">
                {val.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
              Quality-Checked &amp; Transparent Shopping
            </div>
            <h3 className="font-display text-2xl font-extrabold text-neutral-950">
              Ready to explore our curated collections?
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/categories"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full border border-neutral-300 bg-white px-6 text-sm font-bold text-neutral-950 hover:border-orange-500 hover:text-orange-600 transition-colors"
            >
              Browse Categories
            </Link>
            <Link
              href="/shop"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-orange-600 px-7 text-sm font-bold text-white hover:bg-orange-700 transition-colors"
            >
              Shop All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
