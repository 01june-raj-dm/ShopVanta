import { PolicyPageLayout } from "@/components/storefront/PolicyPageLayout";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Returns & Refund Policy — 14-Day Guarantee",
  description:
    "Shop with confidence: read ShopVanta's 14-day hassle-free return, replacement, and refund timelines for prepaid and COD orders.",
  path: "/returns-policy",
});

const SECTIONS = [
  {
    heading: "1. 14-Day Return & Replacement Window",
    paragraphs: [
      "ShopVanta offers a 14-day hassle-free return and replacement policy from the date of delivery for unused, unwashed items returned in their original packaging with tags and accessories intact.",
    ],
  },
  {
    heading: "2. Damaged or Wrong Items",
    paragraphs: [
      "If an order arrives damaged, defective, or incomplete, reach out within 48 hours of delivery via WhatsApp (+91 7202011313) or our Contact Us page with your order ID and photos for an instant priority replacement.",
    ],
  },
  {
    heading: "3. Refund Processing Timelines",
    paragraphs: [
      "Once the returned item passes inspection at our facility, prepaid Razorpay orders are refunded to the original payment method within 3–5 business days. Cash on Delivery (COD) refunds are transferred via UPI or NEFT bank transfer within 3–5 business days.",
    ],
  },
];

export default function ReturnsPolicyPage() {
  return (
    <PolicyPageLayout
      eyebrow="Buyer Protection"
      title="Returns & Refund Policy"
      summary="Transparent 14-day returns, rapid replacements, and fast refund processing for every ShopVanta purchase."
      path="/returns-policy"
      sections={SECTIONS}
    />
  );
}
