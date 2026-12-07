import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  createLocalAdminSessionToken,
  isLocalAdminConfigured,
  LOCAL_ADMIN_COOKIE_NAME,
  verifyLocalAdminCredentials,
} from "@/lib/local-admin-auth";

const localLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  if (isSupabaseConfigured() || !isLocalAdminConfigured()) {
    return NextResponse.json(
      { error: "Local admin authentication is not enabled." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = localLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Valid email and password are required." },
      { status: 400 }
    );
  }

  const isValid = await verifyLocalAdminCredentials(
    parsed.data.email,
    parsed.data.password
  );
  if (!isValid) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const token = await createLocalAdminSessionToken(parsed.data.email);
  const response = NextResponse.json({
    ok: true,
    redirect: "/admin",
  });

  response.cookies.set(LOCAL_ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return response;
}
