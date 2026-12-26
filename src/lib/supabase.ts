import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Everything the public parts catalog reads carries this tag, so saving stock refreshes the pages at once. */
export const CATALOG_TAG = "catalog";
const cachedFetch: typeof fetch = (url, init) => fetch(url, { ...init, next: { tags: [CATALOG_TAG], revalidate: 300 } });

/** Null when Supabase is not set up. */
export function connect({ cached = false } = {}) {
  // Read at run time: writing process.env.NEXT_PUBLIC_… directly would fix the value at build time.
  const env = process.env;
  const url = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !env.SUPABASE_SECRET_KEY) return null;
  return createClient(url, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false }, ...(cached && { global: { fetch: cachedFetch } }) });
}
