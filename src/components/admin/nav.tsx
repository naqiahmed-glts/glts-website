"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/admin", "Overview"], ["/admin/clients", "Clients"], ["/admin/quotations", "Quotations"], ["/admin/invoices", "Invoices"], ["/admin/stock", "Stock"], ["/admin/cash-flow", "Cash flow"],
  ["/admin/expenses", "Expenses"], ["/admin/salaries", "Salaries"], ["/admin/staff", "Staff and loans"], ["/admin/accounts", "Accounts"], ["/admin/requests", "Website requests"],
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="overflow-x-auto">
      <ul className="flex lg:grid">
        {links.map(([href, label]) => {
          const active = href === "/admin" ? path === href : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={path === href ? "page" : undefined} className={`flex min-h-11 items-center border-b-2 px-4 whitespace-nowrap hover:text-mint lg:border-b-0 lg:border-l-2 ${active ? "border-mint font-semibold text-mint" : "border-transparent"}`}>{label}</Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
