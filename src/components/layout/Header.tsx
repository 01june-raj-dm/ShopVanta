"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { isOptimizableImageSrc } from "@/lib/image-utils";
import {
  ChevronDown,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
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
import { useCart } from "@/context/CartContext";
import { formatPrice, getEffectivePrice } from "@/lib/pricing";
import type { Category, Product } from "@/types/database";

interface HeaderProps {
  categories: Category[];
  userEmail: string | null;
  userName: string | null;
  isAdmin: boolean;
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Categories", href: "/categories", hasDropdown: true },
  { label: "Blog", href: "/blog" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export function Header({
  categories,
  userEmail,
  userName,
  isAdmin,
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { totals, openDrawer, hydrated } = useCart();

  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [categoryMenuPath, setCategoryMenuPath] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const mobileMenuOpen = mobileMenuPath === pathname;
  const categoryMenuOpen = categoryMenuPath === pathname;

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(trimmed)}&limit=5`
        );
        if (!cancelled && res.ok) {
          const data = await res.json();
          setSearchResults(data.products ?? []);
          setSearchOpen(true);
        }
      } catch {
        // Ignore transient search error
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 240);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  function handleSearchChange(value: string) {
    setSearchQuery(value);
    if (value.trim().length < 2) {
      setSearchResults([]);
      setSearchOpen(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/shop");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur-md">
      {/* Top Announcement Bar */}
      <div className="bg-neutral-950 text-white text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <p className="font-medium tracking-wide">
            Free Express Shipping on orders above{" "}
            <span className="text-orange-400 font-semibold">₹999</span> · Easy 14-Day Returns
          </p>
          <div className="flex items-center gap-4 text-neutral-300">
            <Link href="/shop?onSale=true" className="hidden sm:inline hover:text-orange-400 transition-colors">
              Special Offers
            </Link>
            <div className="flex items-center gap-2.5 sm:border-l sm:border-neutral-800 sm:pl-4">
              <a
                href={FACEBOOK_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ShopVanta on Facebook"
                className="text-neutral-300 hover:text-orange-400 transition-colors"
              >
                <FacebookIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href={INSTAGRAM_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ShopVanta on Instagram"
                className="text-neutral-300 hover:text-orange-400 transition-colors"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat with ShopVanta on WhatsApp (${WHATSAPP_NUMBER_DISPLAY})`}
                className="text-neutral-300 hover:text-[#25D366] transition-colors"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href={GOOGLE_BUSINESS_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ShopVanta on Google Business Profile"
                title="Google Business Profile"
                className="text-neutral-300 hover:text-orange-400 transition-colors"
              >
                <GoogleBusinessIcon className="h-3.5 w-3.5" />
              </a>
            </div>
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1 font-semibold transition-colors ${
                isAdmin
                  ? "text-orange-400 hover:text-orange-300"
                  : "text-neutral-300 hover:text-orange-400"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin Panel</span>
              <span className="sm:hidden">Admin</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              setMobileMenuPath((v) => (v === pathname ? null : pathname))
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 text-neutral-900 hover:bg-neutral-100 lg:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Logo size="md" priority />
        </div>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href) ||
                  (link.href === "/categories" && pathname.startsWith("/category"));

            if (link.hasDropdown) {
              return (
                <div
                  key={link.href}
                  className="relative"
                  onMouseEnter={() => setCategoryMenuPath(pathname)}
                  onMouseLeave={() => setCategoryMenuPath(null)}
                >
                  <Link
                    href={link.href}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "text-orange-600 bg-orange-50"
                        : "text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100"
                    }`}
                  >
                    {link.label}
                    <ChevronDown className="h-4 w-4 transition-transform duration-200" />
                  </Link>

                  {categoryMenuOpen && (
                    <div className="absolute left-0 top-full pt-2 w-72 z-50">
                      <div className="rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl">
                        <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                          All 8 Categories
                        </div>
                        <div className="grid grid-cols-1 gap-0.5">
                          {categories.map((cat) => (
                            <Link
                              key={cat.id}
                              href={`/category/${cat.slug}`}
                              className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-neutral-800 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                            >
                              <span>{cat.name}</span>
                              {typeof cat.product_count === "number" && (
                                <span className="text-xs text-neutral-400">
                                  {cat.product_count}
                                </span>
                              )}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-orange-600 bg-orange-50"
                    : "text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Search Bar + Account & Cart */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div ref={searchBoxRef} className="relative hidden md:block w-64 xl:w-72">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => {
                  if (searchResults.length > 0) setSearchOpen(true);
                }}
                placeholder="Search products, brands..."
                aria-label="Search products"
                className="w-full rounded-full border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all"
              />
            </form>

            {searchOpen && (searchResults.length > 0 || searching) && (
              <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl border border-neutral-200 bg-white p-2 shadow-2xl z-50">
                {searching && (
                  <p className="px-3 py-2 text-xs text-neutral-500">Searching...</p>
                )}
                {searchResults.map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/product/${prod.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 rounded-xl p-2 hover:bg-neutral-50 transition-colors"
                  >
                    <Image
                      src={prod.images[0] || "/images/og-default.jpg"}
                      alt={prod.name}
                      width={44}
                      height={44}
                      sizes="44px"
                      unoptimized={!isOptimizableImageSrc(prod.images[0] || "/images/og-default.jpg")}
                      className="h-11 w-11 rounded-lg object-cover border border-neutral-100 bg-neutral-50"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-neutral-900">
                        {prod.name}
                      </p>
                      <p className="text-xs font-semibold text-orange-600">
                        {formatPrice(
                          getEffectivePrice(prod.regular_price, prod.discount_price)
                        )}
                      </p>
                    </div>
                  </Link>
                ))}
                <Link
                  href={`/shop?q=${encodeURIComponent(searchQuery.trim())}`}
                  onClick={() => setSearchOpen(false)}
                  className="mt-1 block rounded-xl bg-neutral-950 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-orange-600 transition-colors"
                >
                  View all results for &ldquo;{searchQuery.trim()}&rdquo;
                </Link>
              </div>
            )}
          </div>

          {/* Account Button */}
          <Link
            href={userEmail ? "/account" : "/login"}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-200 px-3 text-sm font-medium text-neutral-900 hover:border-neutral-950 hover:bg-neutral-50 transition-colors"
            aria-label={userEmail ? "My Account" : "Sign In"}
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline max-w-[100px] truncate">
              {userName || (userEmail ? "Account" : "Sign In")}
            </span>
          </Link>

          {/* Cart Button */}
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Shopping cart with ${hydrated ? totals.itemCount : 0} items`}
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-3.5 text-sm font-semibold text-white hover:bg-orange-600 transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1.5 text-[11px] font-bold text-white">
              {hydrated ? totals.itemCount : 0}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Search & Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="relative mb-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search ShopVanta..."
              aria-label="Mobile search products"
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-9 pr-4 text-sm text-neutral-900 focus:border-orange-500 focus:bg-white focus:outline-none"
            />
          </form>

          <nav aria-label="Mobile Navigation" className="space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block rounded-xl px-3 py-2.5 text-base font-medium text-neutral-800 hover:bg-orange-50 hover:text-orange-600"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin"
              className="block rounded-xl bg-orange-50 px-3 py-2.5 text-base font-semibold text-orange-600"
            >
              Admin Dashboard
            </Link>
          </nav>

          <div className="mt-4 border-t border-neutral-100 pt-4">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Shop by Category
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="rounded-lg bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-orange-50 hover:text-orange-600"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3 border-t border-neutral-100 pt-4">
            <a
              href={FACEBOOK_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ShopVanta on Facebook"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-800 hover:border-orange-500 hover:text-orange-600"
            >
              <FacebookIcon className="h-4 w-4" />
              Facebook
            </a>
            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ShopVanta on Instagram"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-800 hover:border-orange-500 hover:text-orange-600"
            >
              <InstagramIcon className="h-4 w-4" />
              Instagram
            </a>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Chat with ShopVanta on WhatsApp (${WHATSAPP_NUMBER_DISPLAY})`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-800 hover:border-[#25D366] hover:text-[#16a34a]"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
              WhatsApp
            </a>
            <a
              href={GOOGLE_BUSINESS_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ShopVanta on Google Business Profile"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-800 hover:border-orange-500 hover:text-orange-600"
            >
              <GoogleBusinessIcon className="h-4 w-4" />
              Google
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
