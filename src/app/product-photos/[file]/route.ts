import { connect } from "@/lib/supabase";

/** Serves product photos from private storage. Names are random and never reused, so they can be cached for good. */
export async function GET(_: Request, { params }: RouteContext<"/product-photos/[file]">) {
  const { file } = await params;
  const db = /^[0-9a-f-]{36}\.jpg$/.test(file) ? connect() : null;
  const photo = db && (await db.storage.from("product-photos").download(file)).data;
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(photo, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" } });
}
