import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|health(?:$|/)|api/health(?:$|/)|store-sitemap\\.xml|sitemap\\.xml|Sitemap\\.xml|robots\\.txt|llms\\.txt|ads\\.txt|BingSiteAuth\\.xml|googlef685ab6b05598a02\\.html|yandex_4ee308880fdbfe06\\.html|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
