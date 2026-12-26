import type { Metadata } from "next";
import { ClientForm } from "@/components/admin/client-form";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Add client | GLTS admin" };

export default async function NewClientPage() {
  await requireAdmin();
  return <div className="max-w-3xl"><PageTitle title="Add client" /><ClientForm /></div>;
}
