import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Null when Supabase is not set up. */
export function connect() {
  // Read at run time: writing process.env.NEXT_PUBLIC_… directly would fix the value at build time.
  const env = process.env;
  const url = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !env.SUPABASE_SECRET_KEY) return null;
  return createClient(url, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}
