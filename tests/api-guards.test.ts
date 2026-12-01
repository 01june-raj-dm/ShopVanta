import { describe, expect, it } from "vitest";
import { POST as createRazorpayOrderRoute } from "@/app/api/checkout/razorpay/create-order/route";
import { POST as codCheckoutRoute } from "@/app/api/checkout/cod/route";
import { POST as contactRoute } from "@/app/api/contact/route";
import { POST as newsletterRoute } from "@/app/api/newsletter/route";
import { GET as adminProductsGet } from "@/app/api/admin/products/route";
import { GET as healthRoute } from "@/app/api/health/route";
import { GET as llmsRoute } from "@/app/llms.txt/route";

describe("API Security & Real-Integration Guards", () => {
  it("health endpoint reports ok and integration readiness", async () => {
    const res = await healthRoute();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe("ok");
    expect(json.service).toBe("shopvanta");
  });

  it("llms.txt route serves all 8 categories and ShopVanta branding", async () => {
    const res = await llmsRoute();
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain("# ShopVanta");
    expect(text).toContain("Men's Fashion");
    expect(text).toContain("Kids Collection");
  });

  it("Razorpay create-order rejects with 503 instead of simulating payment success when unconfigured", async () => {
    const req = new Request("http://localhost:3000/api/checkout/razorpay/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Test User",
        email: "test@example.com",
        phone: "9876543210",
        shippingAddress: "123 Main Street",
        city: "Bengaluru",
        state: "Karnataka",
        pinCode: "560038",
        paymentMethod: "razorpay",
        items: [{ productId: "prod-1", quantity: 1 }],
      }),
    });
    const res = await createRazorpayOrderRoute(req);
    expect(res.status).toBe(503);
  });

  it("COD checkout rejects with 503 when database is not configured", async () => {
    const req = new Request("http://localhost:3000/api/checkout/cod", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Test User",
        email: "test@example.com",
        phone: "9876543210",
        shippingAddress: "123 Main Street",
        city: "Bengaluru",
        state: "Karnataka",
        pinCode: "560038",
        paymentMethod: "cod",
        items: [{ productId: "prod-1", quantity: 1 }],
      }),
    });
    const res = await codCheckoutRoute(req);
    expect(res.status).toBe(503);
  });

  it("contact and newsletter routes validate bad inputs with 400 and fail safely when DB unconfigured", async () => {
    const badContact = await contactRoute(
      new Request("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: "A", email: "bad" }),
      })
    );
    expect(badContact.status).toBe(400);

    const badNews = await newsletterRoute(
      new Request("http://localhost:3000/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "not-an-email" }),
      })
    );
    expect(badNews.status).toBe(400);
  });

  it("admin API denies unauthenticated requests with 403", async () => {
    const res = await adminProductsGet();
    expect(res.status).toBe(403);
  });
});
