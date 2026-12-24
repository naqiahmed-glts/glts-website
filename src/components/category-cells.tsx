import Link from "next/link";
import { categories } from "@/content/categories";

/** Five categories and a catch-all, as one hairline grid. */
export function CategoryCells({ className = "" }: { className?: string }) {
  const cells = [
    ...categories.map((c) => ({ href: `/products/category/${c.slug}`, name: c.name, text: c.short })),
    { href: "/request-quote?type=parts", name: "Another component", text: "Ask about compressors, motors, valves and other HVAC parts." },
  ];
  return (
    <ul className={`cells sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {cells.map((c) => (
        <li key={c.href}>
          <Link href={c.href} className="group block h-full p-6 transition-colors hover:bg-navy-soft md:p-8">
            <h3 className="text-2xl group-hover:text-mint">{c.name}</h3>
            <p className="mt-3 text-pale">{c.text}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
