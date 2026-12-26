import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin login | GLTS", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main id="main" tabIndex={-1} className="section flex-1 bg-navy outline-none">
      <div className="wrap max-w-lg">
        <h1 className="text-4xl">Admin login</h1>
        <p className="mt-4 text-pale">For GLTS staff. Sign in to open the CRM.</p>
        <LoginForm />
      </div>
    </main>
  );
}
