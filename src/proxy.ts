import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// Only staff sign in, so public toy pages skip the session refresh.
export const config = {
  matcher: ["/staff/:path*"],
};
