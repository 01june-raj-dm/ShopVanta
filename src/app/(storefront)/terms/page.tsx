import { PolicyPageLayout } from "@/components/storefront/PolicyPageLayout";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Terms & Conditions — Storefront Usage Policy",
  description:
    "Review ShopVanta's terms and conditions covering product pricing, order acceptance, Razorpay & COD checkout, returns, and governing law.",
  path: "/terms",
});

const SECTIONS = [
  {
    heading: "1. Acceptance of Terms",
    paragraphs: [
      "By accessing or placing an order on ShopVanta, you agree to these Terms & Conditions. ShopVanta Retail Pvt. Ltd. reserves the right to update product listings, seasonal pricing, and policies to keep storefront information accurate.",
    ],
  },
  {
    heading: "2. Pricing, Stock & Order Confirmation",
    paragraphs: [
      "All product prices are listed in Indian Rupees (INR) and verified server-side at checkout before payment capture or Cash on Delivery confirmation.",
      "Orders are subject to real-time inventory availability. If an item becomes unavailable after placement, our support desk notifies you promptly for an immediate refund or replacement.",
    ],
  },
  {
    heading: "3. Payments & Security",
    paragraphs: [
      "We accept prepaid orders via Razorpay (UPI, credit/debit cards, NetBanking, and wallets) as well as Cash on Delivery (COD) on eligible PIN codes across India.",
    ],
  },
  {
    heading: "4. Governing Law",
    paragraphs: [
      "These terms are governed by the laws of India, with jurisdiction in Junagadh, Gujarat.",
    ],
  },
];

export default function TermsPage() {
  return (
    <PolicyPageLayout
      eyebrow="Store Terms"
      title="Terms & Conditions"
      summary="Standard terms governing shopping, order pricing, payments, and customer service on ShopVanta."
      path="/terms"
      sections={SECTIONS}
    />
  );
}
