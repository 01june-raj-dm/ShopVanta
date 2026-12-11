import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const HEALTH_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "shopvanta",
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: HEALTH_HEADERS,
    }
  );
}

export async function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: HEALTH_HEADERS,
  });
}
