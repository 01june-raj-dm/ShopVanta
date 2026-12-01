import { getCurrentCustomerSession } from "@/lib/db/orders";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { buildMetadata } from "@/lib/seo";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Secure Checkout",
  description: "Complete your ShopVanta order securely with Razorpay or Cash on Delivery.",
  path: "/checkout",
  noIndex: true,
});

export default async function CheckoutPage() {
  const session = await getCurrentCustomerSession();
  const razorpayReady = isRazorpayConfigured();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-neutral-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
          Encrypted Checkout
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-neutral-950">
          Shipping &amp; Payment
        </h1>
      </div>

      <CheckoutClient profile={session.profile} razorpayReady={razorpayReady} />
    </div>
  );
}
