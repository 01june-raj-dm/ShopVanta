import Link from "next/link";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { ObfuscatedEmailLink } from "@/components/brand/ObfuscatedEmailLink";
import {
  FACEBOOK_PROFILE_URL,
  GOOGLE_BUSINESS_PROFILE_URL,
  GoogleBusinessIcon,
  FacebookIcon,
  INSTAGRAM_PROFILE_URL,
  InstagramIcon,
  WHATSAPP_NUMBER_DISPLAY,
  WhatsAppIcon,
  buildWhatsAppUrl,
} from "@/components/brand/SocialIcons";
import { Logo } from "@/components/brand/Logo";
import type { Category } from "@/types/database";

export function Footer({ categories }: { categories: Category[] }) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Logo variant="light" size="md" showTagline />
            <p className="text-sm leading-relaxed text-neutral-400">
              ShopVanta online shopping for curated fashion, electronics, beauty,
              footwear, home living, and kids essentials.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={FACEBOOK_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ShopVanta on Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500 hover:bg-orange-600 hover:text-white transition-colors"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a
                href={INSTAGRAM_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ShopVanta on Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500 hover:bg-orange-600 hover:text-white transition-colors"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat with ShopVanta on WhatsApp (${WHATSAPP_NUMBER_DISPLAY})`}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-[#25D366] hover:bg-[#25D366] hover:text-white transition-colors"
              >
                <WhatsAppIcon className="h-4 w-4" />
              </a>
              <a
                href={GOOGLE_BUSINESS_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ShopVanta Google Business Profile"
                title="Google Business Profile"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500 hover:bg-orange-600 hover:text-white transition-colors"
              >
                <GoogleBusinessIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Categories
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm">
              {categories.slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="text-neutral-400 hover:text-orange-400 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Quick Links */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="text-neutral-400 hover:text-orange-400 transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/shop?onSale=true" className="text-neutral-400 hover:text-orange-400 transition-colors">
                  Special Offers
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-neutral-400 hover:text-orange-400 transition-colors">
                  Editorial Blog
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-neutral-400 hover:text-orange-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-neutral-400 hover:text-orange-400 transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/account" className="text-neutral-400 hover:text-orange-400 transition-colors">
                  My Account & Orders
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-neutral-400 hover:text-orange-400 transition-colors">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Trust */}
          <div className="space-y-4">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Customer Support
            </h3>
            <ul className="space-y-3 text-sm text-neutral-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                <address className="not-italic leading-relaxed">
                  ShopVanta Retail HQ, Khorasa Gir, Maliya Hatina, Junagadh, Gujarat 362255, India
                </address>
              </li>
              <li className="flex items-center gap-2.5">
                <GoogleBusinessIcon className="h-4 w-4 shrink-0 text-orange-500" />
                <a
                  href={GOOGLE_BUSINESS_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Google Business Profile
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-orange-500" />
                <a href="tel:+917202011313" className="hover:text-white">
                  +91 7202011313
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp: {WHATSAPP_NUMBER_DISPLAY}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-orange-500" />
                <ObfuscatedEmailLink className="hover:text-white" />
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-orange-500" />
                <span>Mon – Sun: 9:00 AM – 8:00 PM IST</span>
              </li>
            </ul>
            <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-3 text-xs text-neutral-400">
              <div className="flex items-center gap-2 font-semibold text-white mb-1">
                <ShieldCheck className="h-4 w-4 text-orange-500" />
                100% Secure Checkout
              </div>
              <p>Razorpay Encrypted Payments (UPI, Cards, NetBanking) &amp; Cash on Delivery.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-neutral-800 pt-8 text-xs text-neutral-500 sm:flex-row">
          <p>&copy; {year} ShopVanta Retail Pvt. Ltd. All rights reserved. Shop Smart. Live Better.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-neutral-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-neutral-300">
              Terms
            </Link>
            <Link href="/shipping-policy" className="hover:text-neutral-300">
              Shipping Policy
            </Link>
            <Link href="/returns-policy" className="hover:text-neutral-300">
              Returns Policy
            </Link>
            <a href="/store-sitemap.xml" className="hover:text-neutral-300">
              Sitemap
            </a>
            <a href="/robots.txt" className="hover:text-neutral-300">
              Robots
            </a>
            <a href="/llms.txt" className="hover:text-neutral-300">
              LLMs.txt
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
