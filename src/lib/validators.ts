import { z } from "zod";

export const checkoutItemSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(99),
});

export const checkoutSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(120, "Name is too long"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{10,16}$/, "Please enter a valid 10-digit phone number"),
  shippingAddress: z
    .string()
    .trim()
    .min(8, "Please enter your complete street address")
    .max(300, "Address is too long"),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pinCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter a valid 6-digit PIN code"),
  paymentMethod: z.enum(["razorpay", "cod"]),
  notes: z.string().trim().max(500).optional().default(""),
  items: z
    .array(checkoutItemSchema)
    .min(1, "Your cart must contain at least one item"),
});

export const razorpayVerifySchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  razorpayOrderId: z.string().min(1, "Razorpay order ID is required"),
  razorpayPaymentId: z.string().min(1, "Razorpay payment ID is required"),
  razorpaySignature: z.string().min(1, "Razorpay signature is required"),
});

export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(120),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{10,16}$/, "Please enter a valid phone number"),
  subject: z
    .string()
    .trim()
    .min(2, "Subject is required")
    .max(150)
    .default("General Inquiry"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(3000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const reviewSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  authorName: z.string().trim().min(2, "Your name is required").max(80),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2, "Review title is required").max(120),
  comment: z
    .string()
    .trim()
    .min(10, "Review must be at least 10 characters")
    .max(1500),
});

export const productInputSchema = z
  .object({
    name: z.string().trim().min(2, "Product name is required").max(180),
    slug: z
      .string()
      .trim()
      .min(2, "Slug is required")
      .max(200)
      .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
    sku: z.string().trim().max(64).optional().nullable(),
    short_description: z
      .string()
      .trim()
      .min(5, "Short description is required")
      .max(300),
    description: z
      .string()
      .trim()
      .min(10, "Detailed description is required")
      .max(10000),
    regular_price: z.number().min(1, "Regular price must be greater than 0"),
    discount_price: z.number().min(0).nullable().optional(),
    category_id: z.string().min(1, "Please select a category"),
    images: z
      .array(z.string().trim().min(1))
      .min(1, "At least one product image is required"),
    stock_quantity: z.number().int().min(0, "Stock cannot be negative"),
    is_featured: z.boolean().default(false),
    is_trending: z.boolean().default(false),
    is_bestseller: z.boolean().default(false),
    is_new_arrival: z.boolean().default(false),
    is_active: z.boolean().default(true),
    meta_title: z.string().trim().max(160).nullable().optional(),
    meta_description: z.string().trim().max(320).nullable().optional(),
  })
  .refine(
    (data) =>
      data.discount_price === null ||
      data.discount_price === undefined ||
      data.discount_price <= data.regular_price,
    {
      message: "Discount price cannot exceed regular price",
      path: ["discount_price"],
    }
  );

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(100),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  description: z.string().trim().max(1000).default(""),
  image_url: z.string().trim().nullable().optional(),
  display_order: z.number().int().min(0).default(0),
});

export const blogPostInputSchema = z.object({
  title: z.string().trim().min(4, "Title is required").max(200),
  slug: z
    .string()
    .trim()
    .min(3, "Slug is required")
    .max(220)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  excerpt: z.string().trim().min(10, "Excerpt is required").max(500),
  content: z.string().trim().min(20, "Article content is required"),
  featured_image: z.string().trim().nullable().optional(),
  image_alt: z.string().trim().max(200).default(""),
  category: z.string().trim().min(2, "Category is required").max(80),
  author_name: z.string().trim().min(2, "Author name is required").max(100),
  is_published: z.boolean().default(true),
  meta_title: z.string().trim().max(160).nullable().optional(),
  meta_description: z.string().trim().max(320).nullable().optional(),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Full name must be 100 characters or fewer."),
  phone: z
    .string()
    .trim()
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    }, "Please enter a valid 10 to 15 digit phone number."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long.")
    .max(128, "Password must be 128 characters or fewer."),
});

export function mapAuthErrorMessage(
  rawMessage: string | undefined,
  mode: "login" | "register"
): string {
  const normalized = (rawMessage || "").trim().toLowerCase();

  if (
    !normalized ||
    normalized.includes("supabase") ||
    normalized.includes("next_public_") ||
    normalized.includes(".env") ||
    normalized.includes("postgres") ||
    normalized.includes("database") ||
    normalized.includes("fetch failed")
  ) {
    return mode === "register"
      ? "We couldn't complete your registration right now. Please try again shortly."
      : "We couldn't sign you in right now. Please try again shortly.";
  }

  if (normalized.includes("already registered") || normalized.includes("already exists")) {
    return "An account with this email address already exists. Please sign in instead.";
  }

  if (normalized.includes("invalid login credentials")) {
    return "Incorrect email address or password. Please check your details and try again.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Please confirm your email address using the link sent to your inbox before signing in.";
  }

  if (normalized.includes("rate limit") || normalized.includes("too many requests")) {
    return "Too many attempts. Please wait a moment and try again.";
  }

  if (normalized.includes("password")) {
    return "Please choose a valid password with at least 6 characters.";
  }

  return rawMessage!.trim();
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
