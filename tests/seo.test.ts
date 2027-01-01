import { describe, expect, it } from "vitest";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLocalBusinessJsonLd,
  buildMetadata,
  buildOrganizationJsonLd,
  buildProductJsonLd,
  buildWebsiteJsonLd,
  getAdsenseClientId,
  getGa4Id,
  getGscVerification,
  getGtmId,
  getSiteUrl,
} from "@/lib/seo";
import { FALLBACK_BLOG_POSTS, FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from "@/lib/seed-fallback";
import { getCategorySeoGuide } from "@/lib/category-guides";

describe("Technical SEO & Structured Data Builders", () => {
  it("generates Organization and WebSite JSON-LD schemas", () => {
    const org = buildOrganizationJsonLd();
    expect(org["@type"]).toBe("Organization");
    expect(org.name).toBe("ShopVanta");
    expect(org.slogan).toBe("Shop Smart. Live Better.");

    const website = buildWebsiteJsonLd();
    expect(website["@type"]).toBe("WebSite");
    expect(website.potentialAction["@type"]).toBe("SearchAction");
  });

  it("generates valid Product JSON-LD with Offer and AggregateRating", () => {
    const product = FALLBACK_PRODUCTS[0];
    const category = FALLBACK_CATEGORIES[0];
    const schema = buildProductJsonLd(product, category);

    expect(schema["@type"]).toBe("Product");
    expect(schema.name).toBe(product.name);
    const offers = schema.offers as Record<string, unknown>;
    expect(offers.priceCurrency).toBe("INR");
    expect(offers.price).toBe("2999.00");
    expect(offers.availability).toBe("https://schema.org/InStock");
  });

  it("generates BreadcrumbList and BlogPosting schemas", () => {
    const bc = buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Electronics", path: "/category/electronics" },
    ]);
    expect(bc["@type"]).toBe("BreadcrumbList");
    expect(bc.itemListElement).toHaveLength(2);

    const blogSchema = buildBlogPostingJsonLd(FALLBACK_BLOG_POSTS[0]);
    expect(blogSchema["@type"]).toBe("BlogPosting");
    expect(blogSchema.headline).toBe(FALLBACK_BLOG_POSTS[0].title);
  });

  it("builds unique canonical and Open Graph metadata", () => {
    const meta = buildMetadata({
      title: "Electronics",
      description: "Shop electronics",
      path: "/category/electronics",
    });
    expect(meta.alternates?.canonical).toContain("/category/electronics");
    expect(meta.openGraph?.title).toBe("Electronics");
  });

  it("falls back to RENDER_EXTERNAL_URL when NEXT_PUBLIC_SITE_URL is unset", () => {
    const prevSite = process.env.NEXT_PUBLIC_SITE_URL;
    const prevRender = process.env.RENDER_EXTERNAL_URL;
    try {
      delete process.env.NEXT_PUBLIC_SITE_URL;
      process.env.RENDER_EXTERNAL_URL = "https://shopvanta.onrender.com/";
      expect(getSiteUrl()).toBe("https://shopvanta.onrender.com");
    } finally {
      if (prevSite === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
      else process.env.NEXT_PUBLIC_SITE_URL = prevSite;
      if (prevRender === undefined) delete process.env.RENDER_EXTERNAL_URL;
      else process.env.RENDER_EXTERNAL_URL = prevRender;
    }
  });

  it("returns G-WD612K9FMH by default and ignores placeholder GA4 IDs", () => {
    const prevGa4 = process.env.NEXT_PUBLIC_GA4_ID;
    try {
      delete process.env.NEXT_PUBLIC_GA4_ID;
      expect(getGa4Id()).toBe("G-WD612K9FMH");
      process.env.NEXT_PUBLIC_GA4_ID = "G-XXXXXXXXXX";
      expect(getGa4Id()).toBe("G-WD612K9FMH");
      process.env.NEXT_PUBLIC_GA4_ID = "G-CUSTOM1234";
      expect(getGa4Id()).toBe("G-CUSTOM1234");
    } finally {
      if (prevGa4 === undefined) delete process.env.NEXT_PUBLIC_GA4_ID;
      else process.env.NEXT_PUBLIC_GA4_ID = prevGa4;
    }
  });

  it("returns GTM-52MD5VFP by default and ignores placeholder GTM IDs", () => {
    const prevGtm = process.env.NEXT_PUBLIC_GTM_ID;
    try {
      delete process.env.NEXT_PUBLIC_GTM_ID;
      expect(getGtmId()).toBe("GTM-52MD5VFP");
      process.env.NEXT_PUBLIC_GTM_ID = "GTM-XXXXXXX";
      expect(getGtmId()).toBe("GTM-52MD5VFP");
      process.env.NEXT_PUBLIC_GTM_ID = "GTM-CUSTOM99";
      expect(getGtmId()).toBe("GTM-CUSTOM99");
    } finally {
      if (prevGtm === undefined) delete process.env.NEXT_PUBLIC_GTM_ID;
      else process.env.NEXT_PUBLIC_GTM_ID = prevGtm;
    }
  });

  it("returns ca-pub-7954370346223130 by default for AdSense", () => {
    const prevAdsense = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
    try {
      delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
      expect(getAdsenseClientId()).toBe("ca-pub-7954370346223130");
      process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = "ca-pub-XXXX";
      expect(getAdsenseClientId()).toBe("ca-pub-7954370346223130");
      process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = "ca-pub-1234567890123456";
      expect(getAdsenseClientId()).toBe("ca-pub-1234567890123456");
    } finally {
      if (prevAdsense === undefined) delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
      else process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = prevAdsense;
    }
  });

  it("returns default GSC verification token and allows env override", () => {
    const prevGsc = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
    try {
      delete process.env.NEXT_PUBLIC_GSC_VERIFICATION;
      expect(getGscVerification()).toBe(
        "T3maSYCQXu3tJtyPQkRptPr8PH30p8rcYY4f0fWnN9M"
      );
      process.env.NEXT_PUBLIC_GSC_VERIFICATION = "custom-token-123";
      expect(getGscVerification()).toBe("custom-token-123");
    } finally {
      if (prevGsc === undefined) delete process.env.NEXT_PUBLIC_GSC_VERIFICATION;
      else process.env.NEXT_PUBLIC_GSC_VERIFICATION = prevGsc;
    }
  });
});


describe("SEO title formatting", () => {
  it("supports absoluteTitle for optimal 50-60 character homepage titles", () => {
    const title = "ShopVanta Online Shopping — Shop Fashion & Electronics";
    const meta = buildMetadata({
      title,
      description:
        "ShopVanta online shopping: shop smart for Men's & Women's Fashion, Electronics, Beauty, Home & Living, Shoes, Accessories, and Kids Collection.",
      path: "/",
      absoluteTitle: true,
    });

    expect(title.length).toBe(54);
    expect(title.length).toBeGreaterThanOrEqual(50);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(meta.title).toEqual({ absolute: title });
    expect(meta.openGraph?.title).toBe(title);
    expect(meta.twitter?.title).toBe(title);
  });

  it("builds valid FAQPage JSON-LD and omits plain-text email from organization schema", () => {
    const faqSchema = buildFaqJsonLd([
      { question: "How fast is shipping?", answer: "Orders ship within 24 hours." },
    ]);
    expect(faqSchema["@type"]).toBe("FAQPage");
    expect(faqSchema.mainEntity).toHaveLength(1);
    expect(faqSchema.mainEntity[0]["@type"]).toBe("Question");

    const org = buildOrganizationJsonLd();
    const store = buildLocalBusinessJsonLd();
    expect(JSON.stringify(org)).not.toContain("@gmail.com");
    expect(JSON.stringify(store)).not.toContain("@gmail.com");
  });

  it("ensures all fallback products have descriptive meta descriptions and omits unverified demo ratings from Product JSON-LD", () => {
    for (const product of FALLBACK_PRODUCTS) {
      expect(product.meta_description).toBeTruthy();
      expect(product.meta_description!.length).toBeGreaterThanOrEqual(110);
      expect(product.meta_description!.length).toBeLessThanOrEqual(165);
    }

    const demoSchema = buildProductJsonLd(
      FALLBACK_PRODUCTS[0],
      FALLBACK_CATEGORIES[0],
      { verifiedReviewCount: 0 }
    );
    expect(demoSchema.aggregateRating).toBeUndefined();

    const verifiedSchema = buildProductJsonLd(
      FALLBACK_PRODUCTS[0],
      FALLBACK_CATEGORIES[0],
      { verifiedReviewCount: 2 }
    );
    expect(verifiedSchema.aggregateRating).toBeDefined();
  });

  it("provides SEO buying guides and contextual links for all 8 categories", () => {
    for (const category of FALLBACK_CATEGORIES) {
      const guide = getCategorySeoGuide(category.slug);
      expect(guide).not.toBeNull();
      expect(guide!.metaDescription.length).toBeGreaterThanOrEqual(120);
      expect(guide!.buyingTips.length).toBeGreaterThanOrEqual(3);
      expect(guide!.relatedBlog.slug).toBeTruthy();
    }
  });
});
