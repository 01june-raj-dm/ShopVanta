import { describe, expect, it } from "vitest";
import {
  GOOGLE_BUSINESS_PROFILE_URL,
  WHATSAPP_DEFAULT_MESSAGE,
  WHATSAPP_E164,
  WHATSAPP_NUMBER_DISPLAY,
  buildWhatsAppUrl,
} from "@/components/brand/SocialIcons";
import {
  buildLocalBusinessJsonLd,
  buildOrganizationJsonLd,
} from "@/lib/seo";

describe("ShopVanta WhatsApp & Google Business Profile Integration", () => {
  it("exposes the official +91 7202011313 WhatsApp and GMB constants", () => {
    expect(WHATSAPP_NUMBER_DISPLAY).toBe("+91 7202011313");
    expect(WHATSAPP_E164).toBe("917202011313");
    expect(GOOGLE_BUSINESS_PROFILE_URL).toBe(
      "https://share.google/HxGW1BwMgitnkKbUF"
    );
  });

  it("builds valid wa.me click-to-chat URLs with default and custom messages", () => {
    const defaultUrl = buildWhatsAppUrl();
    expect(defaultUrl).toBe(
      `https://wa.me/917202011313?text=${encodeURIComponent(WHATSAPP_DEFAULT_MESSAGE)}`
    );

    const blankUrl = buildWhatsAppUrl("   ");
    expect(blankUrl).toBe("https://wa.me/917202011313");

    const customUrl = buildWhatsAppUrl('Order "VantaApex" — Qty: 2');
    expect(customUrl).toContain("https://wa.me/917202011313?text=");
    expect(customUrl).toContain("VantaApex");
    expect(customUrl).toContain("Qty%3A%202");
  });

  it("includes WhatsApp, Google Business Profile, and address in Organization & Store JSON-LD", () => {
    const org = buildOrganizationJsonLd();
    expect(org.sameAs).toContain("https://wa.me/917202011313");
    expect(org.sameAs).toContain("https://share.google/HxGW1BwMgitnkKbUF");
    expect(org.hasMap).toBe("https://share.google/HxGW1BwMgitnkKbUF");
    expect(org.contactPoint.telephone).toBe("+91-7202011313");

    const store = buildLocalBusinessJsonLd();
    expect(store["@type"]).toBe("Store");
    expect(store.hasMap).toBe("https://share.google/HxGW1BwMgitnkKbUF");
    expect(store.address.postalCode).toBe("362255");
    expect(store.address.addressLocality).toBe("Junagadh");
  });
});
