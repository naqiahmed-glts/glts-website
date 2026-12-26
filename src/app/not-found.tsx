import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { PartSearch } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found | GLTS" };

export default function NotFound() {
  return (
    <SiteShell>
    <section className="section">
      <div className="wrap max-w-3xl">
        <h1>Page not found</h1>
        <p className="mt-5 text-lg text-pale">The address may have changed, or the part may no longer be listed. Search the catalog or go to one of the main pages.</p>
        <div className="mt-8"><PartSearch id="not-found-search" /></div>
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/" className="link py-1">Home</Link>
          <Link href="/services" className="link py-1">Services</Link>
          <Link href="/contact" className="link py-1">Contact</Link>
        </p>
      </div>
    </section>
    </SiteShell>
  );
}
