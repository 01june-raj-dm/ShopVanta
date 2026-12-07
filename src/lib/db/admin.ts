import { cookies } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  isLocalAdminConfigured,
  LOCAL_ADMIN_COOKIE_NAME,
  verifyLocalAdminSessionToken,
} from "@/lib/local-admin-auth";
import type {
  BlogPost,
  Category,
  ContactMessage,
  CustomerProfile,
  Order,
  Product,
} from "@/types/database";

export async function verifyAdminAccess(): Promise<{
  authorized: boolean;
  userId: string | null;
  profile: CustomerProfile | null;
}> {
  if (!isSupabaseConfigured()) {
    if (isLocalAdminConfigured()) {
      try {
        const cookieStore = await cookies();
        const localToken = cookieStore.get(LOCAL_ADMIN_COOKIE_NAME)?.value;
        const verified = await verifyLocalAdminSessionToken(localToken);
        if (verified.valid) {
          return {
            authorized: true,
            userId: "local-admin",
            profile: {
              id: "local-admin",
              full_name: "ShopVanta Admin",
              email: verified.email,
              phone: null,
              address: null,
              city: null,
              state: null,
              pin_code: null,
              role: "admin",
              created_at: new Date(0).toISOString(),
            },
          };
        }
      } catch {
        // Outside Next.js request context (e.g. unit tests)
      }
    }
    return { authorized: false, userId: null, profile: null };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { authorized: false, userId: null, profile: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { authorized: false, userId: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("customers")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin") {
    return { authorized: false, userId: user.id, profile: profile as CustomerProfile | null };
  }

  return {
    authorized: true,
    userId: user.id,
    profile: profile as CustomerProfile,
  };
}

export async function getAdminDbClient() {
  const adminClient = createAdminSupabaseClient();
  if (adminClient) return adminClient;
  return createServerSupabaseClient();
}

export interface AdminDashboardData {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  unreadMessages: number;
  lowStockProducts: Product[];
  recentOrders: Order[];
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const client = await getAdminDbClient();
  if (!client) {
    return {
      totalProducts: 0,
      totalOrders: 0,
      totalCustomers: 0,
      totalRevenue: 0,
      unreadMessages: 0,
      lowStockProducts: [],
      recentOrders: [],
    };
  }

  const [
    { count: productsCount },
    { data: ordersData },
    { count: customersCount },
    { count: unreadCount },
    { data: lowStockData },
    { data: recentOrdersData },
  ] = await Promise.all([
    client.from("products").select("*", { count: "exact", head: true }),
    client.from("orders").select("total_amount, payment_status, order_status"),
    client.from("customers").select("*", { count: "exact", head: true }),
    client
      .from("contact_messages")
      .select("*", { count: "exact", head: true })
      .eq("status", "new"),
    client
      .from("products")
      .select("*, category:categories(*)")
      .lte("stock_quantity", 10)
      .order("stock_quantity", { ascending: true })
      .limit(8),
    client
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const validOrders = ordersData ?? [];
  const totalRevenue = validOrders
    .filter((o) => o.order_status !== "cancelled" && (o.payment_status === "paid" || o.order_status === "delivered" || o.order_status === "confirmed"))
    .reduce((sum, o) => sum + Number(o.total_amount ?? 0), 0);

  return {
    totalProducts: productsCount ?? 0,
    totalOrders: validOrders.length,
    totalCustomers: customersCount ?? 0,
    totalRevenue,
    unreadMessages: unreadCount ?? 0,
    lowStockProducts: (lowStockData as Product[]) ?? [],
    recentOrders: (recentOrdersData as Order[]) ?? [],
  };
}

export async function getAdminCustomers(): Promise<
  Array<CustomerProfile & { order_count: number; total_spent: number }>
> {
  const client = await getAdminDbClient();
  if (!client) return [];

  const [{ data: customers }, { data: orders }] = await Promise.all([
    client.from("customers").select("*").order("created_at", { ascending: false }),
    client.from("orders").select("customer_id, total_amount, order_status"),
  ]);

  const stats = new Map<string, { count: number; spent: number }>();
  for (const order of orders ?? []) {
    if (!order.customer_id || order.order_status === "cancelled") continue;
    const prev = stats.get(order.customer_id) ?? { count: 0, spent: 0 };
    stats.set(order.customer_id, {
      count: prev.count + 1,
      spent: prev.spent + Number(order.total_amount ?? 0),
    });
  }

  return ((customers as CustomerProfile[]) ?? []).map((c) => {
    const s = stats.get(c.id) ?? { count: 0, spent: 0 };
    return {
      ...c,
      order_count: s.count,
      total_spent: s.spent,
    };
  });
}

export async function getAdminOrders(): Promise<Order[]> {
  const client = await getAdminDbClient();
  if (!client) return [];

  const { data } = await client
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  return (data as Order[]) ?? [];
}

export async function getAdminMessages(): Promise<ContactMessage[]> {
  const client = await getAdminDbClient();
  if (!client) return [];

  const { data } = await client
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  return (data as ContactMessage[]) ?? [];
}

export async function getAdminCategories(): Promise<Category[]> {
  const client = await getAdminDbClient();
  if (!client) return [];
  const { data } = await client
    .from("categories")
    .select("*")
    .order("display_order", { ascending: true });
  return (data as Category[]) ?? [];
}

export async function getAdminBlogPosts(): Promise<BlogPost[]> {
  const client = await getAdminDbClient();
  if (!client) return [];
  const { data } = await client
    .from("blog_posts")
    .select("*")
    .order("created_at", { ascending: false });
  return (data as BlogPost[]) ?? [];
}
