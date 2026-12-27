import { execFileSync } from "node:child_process";

// Points the app at the local Supabase, and refuses to run against any other.
const status: unknown = JSON.parse(
  execFileSync("supabase", ["status", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }),
);
const { API_URL, SECRET_KEY, PUBLISHABLE_KEY } = status as Record<string, string>;
if (!API_URL || !["127.0.0.1", "localhost"].includes(new URL(API_URL).hostname)) {
  throw new Error("Database tests need the local Supabase. Run: supabase start");
}
process.env.NEXT_PUBLIC_SUPABASE_URL = API_URL;
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = PUBLISHABLE_KEY;
process.env.SUPABASE_SECRET_KEY = SECRET_KEY;
