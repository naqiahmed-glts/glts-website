"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/admin-session";
import { createLimiter } from "@/lib/enquiry";

const attempts = createLimiter(5, 10 * 60_000);

export type LoginState = { message: string; username: string } | null;

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const text = (name: string) => String(form.get(name) ?? "").slice(0, 200);
  const username = text("username").trim();
  const from = await headers();
  const ip = from.get("x-forwarded-for")?.split(",")[0].trim() || from.get("x-real-ip") || "unknown";
  if (!attempts(ip)) return { username, message: "Too many attempts. Wait ten minutes and try again." };
  const result = await signIn(username, text("password"));
  if (result === "off") return { username, message: "Admin login is not set up yet. The server log says what is missing." };
  if (result === "wrong") return { username, message: "The username or password is wrong." };
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}
