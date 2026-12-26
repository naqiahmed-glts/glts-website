import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Add stock item | GLTS admin" };

export default async function NewProductPage() {
  await requireAdmin();
  return <div className="max-w-3xl"><PageTitle title="Add stock item" text="You can add a photo after saving." /><ProductForm /></div>;
}
