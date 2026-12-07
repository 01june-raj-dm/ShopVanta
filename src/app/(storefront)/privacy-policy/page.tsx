import { PolicyPageLayout } from "@/components/storefront/PolicyPageLayout";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Privacy Policy — Data Protection & Cookies",
  description:
    "Read how ShopVanta collects, protects, and uses customer order data, Razorpay payment security, cookies, and analytics preferences.",
  path: "/privacy-policy",
});

const SECTIONS = [
  {
    heading: "1. Information We Collect",
    paragraphs: [
      "When you browse ShopVanta, create an account, subscribe to our newsletter, or place an order, we collect only the details needed to fulfill your purchase and provide customer support—including your name, shipping address, phone number, email address, and order history.",
      "Online card, UPI, and NetBanking payments are processed directly through Razorpay's PCI-DSS compliant 256-bit SSL gateway. ShopVanta never stores raw card numbers, CVV codes, or UPI PINs on our servers.",
    ],
  },
  {
    heading: "2. How We Use Your Data",
    paragraphs: [
      "Your details are used strictly to process orders, calculate shipping and GST-compliant invoices, send delivery notifications, resolve returns, and respond to customer support inquiries.",
      "We do not sell or rent personal customer information to third-party data brokers.",
    ],
  },
  {
    heading: "3. Cookies, Analytics & Advertising",
    paragraphs: [
      "ShopVanta uses essential session cookies to keep your shopping bag and account sign-in active, along with Google Tag Manager / Google Analytics to measure site performance and improve product discovery.",
      "Third-party vendors, including Google, may use cookies to serve relevant ads based on your visits to this website or other sites. You can manage cookie preferences anytime in your browser settings or via Google Ads Settings.",
    ],
  },
  {
    heading: "4. Your Rights & Data Requests",
    paragraphs: [
      "You may request access to, correction of, or deletion of your ShopVanta account and order contact data by contacting our support team in Junagadh, Gujarat through our Contact Us page.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageLayout
      eyebrow="Legal & Privacy"
      title="Privacy Policy"
      summary="How ShopVanta Retail Pvt. Ltd. collects, secures, and handles personal information, cookies, and payment data."
      path="/privacy-policy"
      sections={SECTIONS}
    />
  );
}
