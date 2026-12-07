import { PolicyPageLayout } from "@/components/storefront/PolicyPageLayout";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Shipping Policy — Pan-India Express Delivery",
  description:
    "Learn about ShopVanta shipping rates, free delivery on orders ₹999+, 24-hour dispatch benchmarks, and estimated Pan-India transit times.",
  path: "/shipping-policy",
});

const SECTIONS = [
  {
    heading: "1. Dispatch & Processing Times",
    paragraphs: [
      "99.2% of in-stock ShopVanta orders are packed and dispatched within 24 business hours (Monday through Saturday) with quality verification and tamper-evident packaging.",
    ],
  },
  {
    heading: "2. Shipping Charges & Free Delivery",
    paragraphs: [
      "Orders totaling ₹999 or more qualify automatically for FREE Express Pan-India Shipping. Orders below ₹999 carry a flat ₹79 shipping fee shown transparently in your cart and checkout summary.",
    ],
  },
  {
    heading: "3. Estimated Delivery Windows",
    paragraphs: [
      "Metro cities typically receive deliveries within 2–3 business days after dispatch. Tier-2, Tier-3, and remote PIN codes are delivered within 3–5 business days depending on courier coverage.",
    ],
  },
  {
    heading: "4. Order Tracking",
    paragraphs: [
      "Signed-in shoppers can monitor live fulfillment status anytime from the My Account & Orders dashboard or contact our support desk with their order number.",
    ],
  },
];

export default function ShippingPolicyPage() {
  return (
    <PolicyPageLayout
      eyebrow="Delivery & Logistics"
      title="Shipping Policy"
      summary="Fast, trackable Pan-India shipping with free express delivery on orders ₹999 and above."
      path="/shipping-policy"
      sections={SECTIONS}
    />
  );
}
