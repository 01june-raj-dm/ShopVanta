import { NextResponse } from "next/server";
import { getCategories, getProducts } from "@/lib/db/catalog";
import { getBlogPosts } from "@/lib/db/blog";
import { getSiteUrl, SITE_NAME, SITE_TAGLINE } from "@/lib/seo";
import { formatPrice, getEffectivePrice } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = getSiteUrl();
  const [categories, products, posts] = await Promise.all([
    getCategories(),
    getProducts({ limit: 20 }),
    getBlogPosts(),
  ]);

  const lines: string[] = [
    `# ${SITE_NAME}`,
    `> ${SITE_TAGLINE}`,
    "",
    `${SITE_NAME} is a modern multi-category e-commerce storefront featuring curated Men's Fashion, Women's Fashion, Electronics, Beauty & Personal Care, Home & Living, Shoes & Footwear, Accessories, and Kids Collection.`,
    "",
    "## Core Pages",
    `- [Home](${baseUrl}/): Storefront showcase with featured, trending, best-selling, and discounted products.`,
    `- [Shop Catalog](${baseUrl}/shop): Full searchable and filterable multi-category catalog.`,
    `- [All Categories](${baseUrl}/categories): Directory of all 8 product categories.`,
    `- [Editorial Blog](${baseUrl}/blog): Product buying guides, fashion tips, skincare routines, and home living ideas.`,
    `- [About Us](${baseUrl}/about): Company story, mission, vision, and quality standards.`,
    `- [Contact Us](${baseUrl}/contact): Customer support form, office details, and social channels.`,
    `- [Shipping Policy](${baseUrl}/shipping-policy): Free delivery on orders ₹999+ and 24-hour dispatch benchmarks.`,
    `- [Returns & Refund Policy](${baseUrl}/returns-policy): 14-day hassle-free returns and refund timelines.`,
    `- [Privacy Policy](${baseUrl}/privacy-policy): Customer data protection, Razorpay security, and cookie preferences.`,
    `- [Terms & Conditions](${baseUrl}/terms): Storefront usage, pricing, and governing terms.`,
    "",
    "## Product Categories",
    ...categories.map(
      (cat) => `- [${cat.name}](${baseUrl}/category/${cat.slug}): ${cat.description}`
    ),
    "",
    "## Featured & Popular Products",
    ...products.map((prod) => {
      const price = formatPrice(
        getEffectivePrice(prod.regular_price, prod.discount_price)
      );
      return `- [${prod.name}](${baseUrl}/product/${prod.slug}) (${price}): ${prod.short_description}`;
    }),
    "",
    "## Latest Editorial Articles",
    ...posts.slice(0, 10).map(
      (post) => `- [${post.title}](${baseUrl}/blog/${post.slug}): ${post.excerpt}`
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
