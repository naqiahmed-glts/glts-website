import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/admin-session";
import type { Enquiry } from "@/lib/enquiry";

const TIMEOUT = 8_000;
const DUPLICATE = "23505";

/** Null when Supabase is not set up; the form then relies on email alone. */
function connect() {
  // Read at run time: writing process.env.NEXT_PUBLIC_… directly would fix the value at build time.
  const env = process.env;
  const url = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !env.SUPABASE_SECRET_KEY) return null;
  return createClient(url, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Saves the enquiry under a new reference. Returns false if Supabase is not set up, and throws if saving fails. */
export async function storeEnquiry({ type, fields: f, productId }: Enquiry, newReference: () => string): Promise<string | false> {
  const db = connect();
  if (!db) return false;
  for (let attempt = 1; ; attempt++) {
    const reference = newReference();
    const { error } = await db
      .from("enquiries")
      .insert({
        reference,
        type,
        name: f.name,
        company: f.company || null,
        email: f.email || null,
        phone: f.phone || null,
        city: f.city || null,
        service: (type === "service" && f.service) || null,
        equipment_type: f.equipmentType || null,
        model: f.model || null,
        serial: f.serial || null,
        part_number: (type === "parts" && f.partNumber) || null,
        quantity: type === "parts" ? Number(f.quantity) : null,
        product_id: (type === "parts" && productId) || null,
        message: f.message || null,
      })
      .abortSignal(AbortSignal.timeout(TIMEOUT));
    if (!error) return reference;
    // Only the code: the full error can repeat the visitor's details.
    if (error.code !== DUPLICATE || attempt === 3) throw new Error(`Supabase insert failed (${error.code || "no response"})`);
  }
}

export async function markEmailed(reference: string) {
  const result = await connect()?.from("enquiries").update({ email_sent: true }).eq("reference", reference).abortSignal(AbortSignal.timeout(TIMEOUT));
  if (result?.error) console.error(`Enquiry ${reference} was emailed but not marked (${result.error.code || "no response"})`);
}

export const ENQUIRIES_PER_PAGE = 25;
export type StoredEnquiry = {
  reference: string; created_at: string; type: string; name: string; email_sent: boolean; quantity: number | null;
} & Record<"company" | "email" | "phone" | "city" | "service" | "equipment_type" | "model" | "serial" | "part_number" | "message", string | null>;

/** Admin only. Null if Supabase is not set up or does not answer. */
export async function listEnquiries(page: number): Promise<{ items: StoredEnquiry[]; total: number } | null> {
  await requireAdmin();
  const db = connect();
  if (!db) return null;
  const from = (page - 1) * ENQUIRIES_PER_PAGE;
  const { data, count, error } = await db
    .from("enquiries")
    .select("reference,created_at,type,name,company,email,phone,city,service,equipment_type,model,serial,part_number,quantity,message,email_sent", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + ENQUIRIES_PER_PAGE - 1)
    .abortSignal(AbortSignal.timeout(TIMEOUT))
    .overrideTypes<StoredEnquiry[], { merge: false }>();
  if (error?.code === "PGRST103") return { items: [], total: count ?? 0 }; // page past the end
  if (error) {
    console.error(`Enquiries not loaded (${error.code || "no response"})`);
    return null;
  }
  return { items: data, total: count ?? data.length };
}
