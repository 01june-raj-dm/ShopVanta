import { describe, expect, it } from "vitest";
import {
  blogPostInputSchema,
  checkoutSchema,
  contactSchema,
  mapAuthErrorMessage,
  productInputSchema,
  registerSchema,
  slugify,
} from "@/lib/validators";

describe("ShopVanta Input Validators", () => {
  it("validates checkout form fields and rejects invalid PIN code", () => {
    const valid = checkoutSchema.safeParse({
      customerName: "Aarav Mehta",
      email: "aarav@example.com",
      phone: "+91 9876543210",
      shippingAddress: "42 Indiranagar 100 Feet Road",
      city: "Bengaluru",
      state: "Karnataka",
      pinCode: "560038",
      paymentMethod: "cod",
      items: [{ productId: "prod-1", quantity: 2 }],
    });
    expect(valid.success).toBe(true);

    const invalidPin = checkoutSchema.safeParse({
      customerName: "Aarav Mehta",
      email: "aarav@example.com",
      phone: "9876543210",
      shippingAddress: "42 Indiranagar 100 Feet Road",
      city: "Bengaluru",
      state: "Karnataka",
      pinCode: "5600",
      paymentMethod: "razorpay",
      items: [{ productId: "prod-1", quantity: 1 }],
    });
    expect(invalidPin.success).toBe(false);
  });

  it("validates contact messages properly", () => {
    expect(
      contactSchema.safeParse({
        fullName: "Priya Nair",
        email: "priya@example.com",
        phone: "9876543210",
        subject: "Shipping",
        message: "When will my order ship to Mumbai?",
      }).success
    ).toBe(true);

    expect(
      contactSchema.safeParse({
        fullName: "Priya Nair",
        email: "invalid-email",
        phone: "9876543210",
        subject: "Shipping",
        message: "Too short",
      }).success
    ).toBe(false);
  });

  it("rejects discount_price greater than regular_price in productInputSchema", () => {
    const result = productInputSchema.safeParse({
      name: "Test Sneaker",
      slug: "test-sneaker",
      short_description: "Lightweight daily sneaker",
      description: "Detailed sneaker description exceeding ten characters.",
      regular_price: 2000,
      discount_price: 2500,
      category_id: "cat-1",
      images: ["/images/products/shoes-runners-1.jpg"],
      stock_quantity: 10,
    });
    expect(result.success).toBe(false);
  });

  it("validates blog post input and slugify helper", () => {
    expect(slugify("Men's Fashion & Style Guide 2026!")).toBe(
      "mens-fashion-style-guide-2026"
    );

    const blogRes = blogPostInputSchema.safeParse({
      title: "Smart Skincare Routine",
      slug: "smart-skincare-routine",
      excerpt: "A complete morning and night skincare guide.",
      content: "## Morning\nApply Vitamin C serum before sunscreen.",
      category: "Beauty",
      author_name: "Dr. Kavya Iyer",
      is_published: true,
    });
    expect(blogRes.success).toBe(true);
  });

  it("validates customer registration inputs and sanitizes technical auth errors", () => {
    const valid = registerSchema.safeParse({
      fullName: "Priya Sharma",
      phone: "+91 9811122334",
      email: "priya@shopvanta.in",
      password: "securePassword1",
    });
    expect(valid.success).toBe(true);

    const shortPassword = registerSchema.safeParse({
      fullName: "Priya Sharma",
      phone: "9811122334",
      email: "priya@shopvanta.in",
      password: "123",
    });
    expect(shortPassword.success).toBe(false);

    const invalidPhone = registerSchema.safeParse({
      fullName: "Priya Sharma",
      phone: "123",
      email: "priya@shopvanta.in",
      password: "securePassword1",
    });
    expect(invalidPhone.success).toBe(false);

    const maskedEnvErr = mapAuthErrorMessage(
      "Supabase authentication is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL.",
      "register"
    );
    expect(maskedEnvErr).not.toMatch(/supabase|next_public_|env/i);

    const duplicateErr = mapAuthErrorMessage("User already registered", "register");
    expect(duplicateErr).toContain("already exists");
  });
});
