"use client";

import dynamic from "next/dynamic";

const NewsletterSection = dynamic(
  () => import("./NewsletterSection").then((mod) => mod.NewsletterSection),
  {
    ssr: false,
    loading: () => (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-[316px] rounded-3xl bg-neutral-950" />
      </section>
    ),
  }
);

export function LazyNewsletterSection() {
  return <NewsletterSection />;
}
