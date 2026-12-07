import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { ObfuscatedEmailLink } from "@/components/brand/ObfuscatedEmailLink";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export interface PolicySection {
  heading: string;
  paragraphs: string[];
}

export function PolicyPageLayout({
  eyebrow,
  title,
  summary,
  path,
  lastUpdated = "December 2026",
  sections,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  path: string;
  lastUpdated?: string;
  sections: PolicySection[];
}) {
  const breadcrumbData = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: title, path },
  ]);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <JsonLd data={breadcrumbData} />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500"
      >
        <Link href="/" className="hover:text-orange-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-neutral-950">{title}</span>
      </nav>

      <header className="space-y-3 border-b border-neutral-200 pb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-600">
          <ShieldCheck className="h-3.5 w-3.5" />
          {eyebrow}
        </span>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
          {title}
        </h1>
        <p className="text-base leading-relaxed text-neutral-600">{summary}</p>
        <p className="text-xs font-medium text-neutral-500">
          Last updated: {lastUpdated} · ShopVanta Retail Pvt. Ltd., Junagadh, Gujarat, India
        </p>
      </header>

      <div className="space-y-8">
        {sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="font-display text-xl font-extrabold text-neutral-950">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-sm sm:text-base leading-relaxed text-neutral-700"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>

      <aside className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-sm text-neutral-700 space-y-2">
        <h2 className="font-display text-base font-bold text-neutral-950">
          Questions About This Policy?
        </h2>
        <p>
          Reach ShopVanta Customer Support Monday–Sunday, 9:00 AM – 8:00 PM IST at{" "}
          <a href="tel:+917202011313" className="font-semibold text-orange-600 hover:underline">
            +91 7202011313
          </a>
          , via{" "}
          <ObfuscatedEmailLink
            className="font-semibold text-orange-600 hover:underline"
            fallbackLabel="our Contact Form"
          />
          , or on our{" "}
          <Link href="/contact" className="font-semibold text-orange-600 hover:underline">
            Contact Us
          </Link>{" "}
          page.
        </p>
      </aside>
    </article>
  );
}
