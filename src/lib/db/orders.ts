import { cookies } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { CustomerProfile, Order } from "@/types/database";

export async function getCurrentCustomerSession(): Promise<{
  userId: string | null;
  email: string | null;
  profile: CustomerProfile | null;
  isAdmin: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { userId: null, email: null, profile: null, isAdmin: false };
  }

  const cookieStore = await cookies();
  const hasAuthCookie = cookieStore
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));
  if (!hasAuthCookie) {
    return { userId: null, email: null, profile: null, isAdmin: false };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { userId: null, email: null, profile: null, isAdmin: false };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { userId: null, email: null, profile: null, isAdmin: false };
  }

  const { data: profile } = await supabase
    .from("customers")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const typedProfile = (profile as CustomerProfile | null) ?? null;

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: typedProfile,
    isAdmin: typedProfile?.role === "admin",
  };
}

export async function getCustomerOrders(customerId: string): Promise<Order[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("Failed to fetch customer orders:", error?.message);
    return [];
  }

  return data as Order[];
}
