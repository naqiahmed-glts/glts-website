import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "glts_admin";
const HOURS = 8;
const MIN_PASSWORD = 12;

/** Null, with the reason logged, unless every setting is in place. */
function settings() {
  const { ADMIN_USERNAME: username, ADMIN_PASSWORD: password, SUPABASE_SECRET_KEY: secret } = process.env;
  const problem = !username || !password ? "set ADMIN_USERNAME and ADMIN_PASSWORD" : password.length < MIN_PASSWORD ? `ADMIN_PASSWORD needs at least ${MIN_PASSWORD} characters` : !secret ? "set SUPABASE_SECRET_KEY" : "";
  if (problem || !username || !password || !secret) {
    console.error("Admin login is off:", problem);
    return null;
  }
  // Bound to the login details, so changing either one signs everybody out.
  return { username, password, key: createHmac("sha256", secret).update(JSON.stringify(["admin-session", username, password])).digest() };
}

const sign = (key: Buffer, text: string) => createHmac("sha256", key).update(text).digest();
const same = (key: Buffer, a: string, b: string) => timingSafeEqual(sign(key, a), sign(key, b));

export async function signIn(username: string, password: string): Promise<"ok" | "wrong" | "off"> {
  const s = settings();
  if (!s) return "off";
  const [nameOk, passwordOk] = [same(s.key, username, s.username), same(s.key, password, s.password)];
  if (!nameOk || !passwordOk) return "wrong";
  const expires = Date.now() + HOURS * 3_600_000;
  (await cookies()).set(COOKIE, `${expires}.${sign(s.key, `session:${expires}`).toString("base64url")}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    expires,
  });
  return "ok";
}

export async function signOut() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const s = settings();
  const [expires, signature = ""] = token.split(".");
  if (!s || !(Number(expires) > Date.now())) return false;
  const given = Buffer.from(signature, "base64url");
  const wanted = sign(s.key, `session:${expires}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

/** Call in every admin page and before every read of private data, not only in a layout. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
