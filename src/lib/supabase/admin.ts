import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getSupabaseEnv } from "./env";

/**
 * Supabase client with the secret key, for the data layer only. It bypasses
 * Row Level Security, which is why the toy tables have no public policies:
 * this server is their only reader and writer. Never import it into a
 * Client Component or pass it user-chosen table names.
 */
export function createAdminClient() {
  const { url } = getSupabaseEnv();
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("Missing SUPABASE_SECRET_KEY. Add it to .env.local (server only, never NEXT_PUBLIC_).");
  }

  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
