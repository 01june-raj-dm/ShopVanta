import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export const ROBOTS_TXT_BODY = [
  "User-agent: *",
  "Allow: /",
  "",
  "Sitemap: https://shopvanta.onrender.com/sitemap.xml",
  "",
].join("\n");

const ROBOTS_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "public, max-age=3600",
  "X-Content-Type-Options": "nosniff",
  "Content-Length": String(Buffer.byteLength(ROBOTS_TXT_BODY, "utf8")),
};

function logRobotsRequest(
  request: Request | undefined,
  status: number,
  startedAt: number
) {
  console.info(
    JSON.stringify({
      event: "robots_request",
      method: request?.method ?? "GET",
      path: "/robots.txt",
      status,
      durationMs: Number((performance.now() - startedAt).toFixed(2)),
      userAgent: request?.headers.get("user-agent") ?? "unknown",
    })
  );
}

export async function GET(request?: Request) {
  const startedAt = performance.now();
  logRobotsRequest(request, 200, startedAt);
  return new NextResponse(ROBOTS_TXT_BODY, {
    status: 200,
    headers: ROBOTS_HEADERS,
  });
}

export async function HEAD(request?: Request) {
  const startedAt = performance.now();
  logRobotsRequest(request, 200, startedAt);
  return new NextResponse(null, {
    status: 200,
    headers: ROBOTS_HEADERS,
  });
}
