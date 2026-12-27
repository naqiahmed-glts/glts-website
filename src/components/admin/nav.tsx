"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icon, type IconName } from "../icons";

const links: [string, string, IconName][] = [
  ["/admin", "Overview", "overview"],
  ["/admin/assistant", "Assistant", "assistant"],
  ["/admin/clients", "Clients", "clients"],
  ["/admin/quotations", "Quotations", "quotation"],
  ["/admin/invoices", "Invoices", "invoice"],
  ["/admin/stock", "Stock", "stock"],
  ["/admin/cash-flow", "Cash flow", "cashflow"],
  ["/admin/expenses", "Expenses", "expenses"],
  ["/admin/salaries", "Salaries", "salaries"],
  ["/admin/staff", "Staff and loans", "staff"],
  ["/admin/accounts", "Accounts", "accounts"],
  ["/admin/requests", "Website requests", "requests"],
];

export function AdminNav() {
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);
  const current = links.findLast(([href]) => (href === "/admin" ? path === href : path.startsWith(href)))?.[0];

  // On phones the tabs scroll sideways: bring the current one into view.
  useEffect(() => {
    const tab = nav.current?.querySelector<HTMLElement>("[data-active]");
    if (nav.current && tab) nav.current.scrollLeft = tab.offsetLeft - (nav.current.clientWidth - tab.offsetWidth) / 2;
  }, [path]);

  return (
    <nav ref={nav} aria-label="Admin" className="relative overflow-x-auto px-4 pb-3 lg:px-3">
      <ul className="flex gap-2 lg:grid lg:gap-1.5">
        {links.map(([href, label, icon]) => {
          const active = href === current;
          return (
            <li key={href}>
              <Link
                href={href}
                data-active={active || undefined}
                aria-current={path === href ? "page" : undefined}
                className={`group flex min-h-11 items-center gap-3 cut-sm px-3.5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors focus-visible:-outline-offset-3 ${active ? "bg-mint font-semibold text-navy-deep focus-visible:outline-navy-deep" : "bg-navy-deep/60 text-pale hover:bg-navy-soft hover:text-white"}`}
              >
                <Icon name={icon} className={`size-5 ${active ? "" : "text-mint"}`} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
