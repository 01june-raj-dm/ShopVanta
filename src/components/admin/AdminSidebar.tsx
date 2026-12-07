"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  ExternalLink,
  FileText,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes },
  { label: "Blog Posts", href: "/admin/blogs", icon: FileText },
  { label: "Messages", href: "/admin/messages", icon: MessageSquare },
];

export function AdminSidebar({ adminEmail }: { adminEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createBrowserSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    await fetch("/api/auth/local-admin/logout", { method: "POST" }).catch(() => null);
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="flex w-full flex-col justify-between bg-neutral-950 text-neutral-300 lg:w-64 lg:shrink-0 lg:min-h-screen border-b lg:border-b-0 lg:border-r border-neutral-800">
      <div className="p-5 space-y-6">
        <div className="flex items-center justify-between">
          <Logo variant="light" size="sm" href="/admin" />
          <span className="rounded-full bg-orange-600/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-400">
            Admin
          </span>
        </div>

        <nav aria-label="Admin Navigation" className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-orange-600 text-white font-semibold"
                    : "text-neutral-400 hover:bg-neutral-900 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-neutral-800 p-4 space-y-3 text-xs">
        <p className="truncate text-neutral-400 px-2">{adminEmail}</p>
        <div className="flex flex-col gap-1.5">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Storefront
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-neutral-400 hover:bg-neutral-900 hover:text-orange-400 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}
