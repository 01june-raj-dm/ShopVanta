import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import {
  FACEBOOK_PROFILE_URL,
  GOOGLE_BUSINESS_PROFILE_URL,
  GoogleBusinessIcon,
  FacebookIcon,
  INSTAGRAM_PROFILE_URL,
  InstagramIcon,
  WHATSAPP_NUMBER_DISPLAY,
  WhatsAppIcon,
  buildWhatsAppUrl,
} from "@/components/brand/SocialIcons";
import { buildMetadata } from "@/lib/seo";
import { ObfuscatedEmailLink } from "@/components/brand/ObfuscatedEmailLink";
import { ContactFormClient } from "@/components/storefront/ContactFormClient";

export const metadata = buildMetadata({
  title: "Contact Us — Customer Care & Store Support",
  description:
    "Reach out to ShopVanta support via our contact form, phone, WhatsApp (+91 7202011313), email, Facebook, Instagram, or visit our Junagadh, Gujarat office.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
          Get In Touch
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
          Contact ShopVanta
        </h1>
        <p className="mt-3 text-base text-neutral-600">
          We are here 7 days a week for product advice, shipping updates, returns, and partnership inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactFormClient />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-neutral-950 p-7 text-white space-y-5">
            <h2 className="font-display text-xl font-extrabold">
              Business Contact Details
            </h2>
            <ul className="space-y-4 text-sm text-neutral-300">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-orange-500 mt-0.5" />
                <span>
                  ShopVanta Retail Pvt. Ltd.
                  <br />
                  Khorasa Gir, Ta. Madiya Hatina, Junagadh Gujarat, 362255
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-orange-500" />
                <a href="tel:+917202011313" className="hover:text-white">
                  +91 7202011313
                </a>
              </li>
              <li className="flex items-center gap-3">
                <WhatsAppIcon className="h-5 w-5 shrink-0 text-[#25D366]" />
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp: {WHATSAPP_NUMBER_DISPLAY}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-orange-500" />
                <ObfuscatedEmailLink
                  className="hover:text-white"
                  fallbackLabel="Use Contact Form"
                />
              </li>
              <li className="flex items-center gap-3">
                <Clock className="h-5 w-5 shrink-0 text-orange-500" />
                <span>Mon – Sun: 9:00 AM – 8:00 PM IST</span>
              </li>
            </ul>

            <div className="border-t border-neutral-800 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">
                Follow Us
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={FACEBOOK_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-4 py-2 text-xs font-semibold text-white hover:border-orange-500 hover:bg-orange-600 transition-colors"
                >
                  <FacebookIcon className="h-4 w-4" />
                  Facebook
                </a>
                <a
                  href={INSTAGRAM_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-4 py-2 text-xs font-semibold text-white hover:border-orange-500 hover:bg-orange-600 transition-colors"
                >
                  <InstagramIcon className="h-4 w-4" />
                  Instagram
                </a>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-4 py-2 text-xs font-semibold text-white hover:border-[#25D366] hover:bg-[#25D366] transition-colors"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  WhatsApp
                </a>
                <a
                  href={GOOGLE_BUSINESS_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-4 py-2 text-xs font-semibold text-white hover:border-orange-500 hover:bg-orange-600 transition-colors"
                >
                  <GoogleBusinessIcon className="h-4 w-4" />
                  Google Profile
                </a>
              </div>
            </div>
          </div>

          {/* Embedded Google Maps + GMB Profile Link */}
          <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white">
            <div className="h-64 bg-neutral-100">
              <iframe
                title="ShopVanta Office Location"
                src="https://www.google.com/maps?q=Khorasa%20Gir%2C%20Ta.%20Madiya%20Hatina%2C%20Junagadh%2C%20Gujarat%20362255&output=embed"
                width="100%"
                height="100%"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="border-0 w-full h-full"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 px-5 py-3.5 text-xs">
              <span className="font-semibold text-neutral-700">
                ShopVanta on Google Business Profile
              </span>
              <a
                href={GOOGLE_BUSINESS_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-orange-600 hover:text-orange-700"
              >
                <GoogleBusinessIcon className="h-3.5 w-3.5" />
                Open Listing &amp; Reviews
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
