import { NextResponse } from "next/server";
import { ROBOTS_TXT_BODY } from "@/lib/sitemap";

export const dynamic = "force-static";

const ROBOTS_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "public, max-age=300, s-maxage=3600",
  "X-Content-Type-Options": "nosniff",
  "Content-Length": String(Buffer.byteLength(ROBOTS_TXT_BODY, "utf8")),
};

export async function GET() {
  return new NextResponse(ROBOTS_TXT_BODY, {
    status: 200,
    headers: ROBOTS_HEADERS,
  });
}

export async function HEAD() {
  // Delegate HEAD to GET so Next.js strips the body automatically for HEAD
  // without risking caching a null response body.
  return GET();
}
