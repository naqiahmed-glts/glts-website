import Image from "next/image";
import Link from "next/link";
import { AdminNav } from "@/components/admin/nav";
import { Icon } from "@/components/icons";
import { requireAdmin } from "@/lib/admin-session";
import logo from "../../../../public/images/brand/glts-logo.png";
import { logout } from "../actions";

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin(); // Pages and data reads check again: a layout alone does not protect them.
  return (
    <div className="admin flex flex-1 flex-col lg:grid lg:grid-cols-[15.5rem_1fr]">
      <header className="border-b border-navy-line bg-navy lg:border-r lg:border-b-0">
        <div className="lg:sticky lg:top-0 lg:max-h-dvh lg:overflow-y-auto lg:py-3">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <Link href="/admin" className="flex items-center gap-2.5 font-display font-semibold"><Image src={logo} alt="" className="size-10" sizes="40px" /> GLTS admin</Link>
            <form action={logout}>
              <button aria-label="Sign out" title="Sign out" className="grid size-11 cursor-pointer place-items-center cut-sm border border-navy-line text-pale transition-colors hover:bg-navy-soft hover:text-white focus-visible:-outline-offset-3"><Icon name="signout" /></button>
            </form>
          </div>
          <AdminNav />
        </div>
      </header>
      <main id="main" tabIndex={-1} className="min-w-0 px-4 py-8 outline-none md:px-8">{children}</main>
    </div>
  );
}
