export type UserRole = "customer" | "admin";

export type PaymentMethod = "razorpay" | "cod";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type ContactMessageStatus = "new" | "read" | "replied" | "archived";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  display_order: number;
  created_at?: string;
  updated_at?: string;
  product_count?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  short_description: string;
  description: string;
  regular_price: number;
  discount_price: number | null;
  category_id: string | null;
  category?: Category | null;
  images: string[];
  stock_quantity: number;
  is_featured: boolean;
  is_trending: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_active: boolean;
  rating_avg: number;
  rating_count: number;
  meta_title: string | null;
  meta_description: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CustomerProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pin_code: string | null;
  role: UserRole;
  created_at: string;
  updated_at?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_slug: string;
  product_image: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
  created_at?: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pin_code: string;
  subtotal: number;
  discount_total: number;
  shipping_cost: number;
  total_amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  notes: string | null;
  created_at: string;
  updated_at?: string;
  order_items?: OrderItem[];
}

export interface ProductReview {
  id: string;
  product_id: string;
  customer_id: string | null;
  author_name: string;
  rating: number;
  title: string;
  comment: string;
  is_verified_purchase: boolean;
  created_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image: string | null;
  image_alt: string;
  category: string;
  author_name: string;
  is_published: boolean;
  published_at: string;
  meta_title: string | null;
  meta_description: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  created_at: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  categoryName?: string;
  regularPrice: number;
  discountPrice: number | null;
  stockQuantity: number;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  discountedSubtotal: number;
  shippingCost: number;
  totalAmount: number;
  freeShippingRemaining: number;
}
