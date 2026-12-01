import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center space-y-5">
      <span className="rounded-full bg-orange-50 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-orange-600">
        404 — Page Not Found
      </span>
      <h1 className="font-display text-4xl font-extrabold text-neutral-950">
        We couldn&apos;t find that page
      </h1>
      <p className="text-sm text-neutral-600">
        The product or article you requested may have moved. Browse our curated categories or search the full ShopVanta store.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-bold text-white hover:bg-orange-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/shop"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-neutral-300 px-6 text-sm font-bold text-neutral-900 hover:border-neutral-950 transition-colors"
        >
          <Search className="h-4 w-4" />
          Browse Shop
        </Link>
      </div>
    </div>
  );
}
