"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { track } from "@/lib/analytics";
import { searchCatalog, type CatalogFilters, type CatalogItem } from "@/lib/catalog-search";
import { Icon } from "./icons";

type Props = { items: CatalogItem[]; categories: { slug: string; name: string }[] };
const PAGE = 24;
const filterKeys = ["brand", "category", "series", "availability"] as const;

export function ProductCard({ item }: { item: CatalogItem }) {
  return (
    <Link href={`/products/${item.slug}`} className="group flex h-full flex-col cut border border-navy-line bg-navy-deep p-5 transition-colors hover:border-mint">
      {item.image && (
        <Image src={item.image.src} alt="" width={item.image.width} height={item.image.height} sizes="(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 90vw" className="mb-4 aspect-[4/3] w-full cut-sm object-contain" />
      )}
      <span className="font-semibold tabular-nums text-mint">{[item.brand, item.partNumber].filter(Boolean).join(" ")}</span>
      <span className="mt-1 text-lg leading-snug font-semibold group-hover:underline">{item.name}</span>
      {item.shortDescription && <span className="mt-2 text-pale">{item.shortDescription}</span>}
      {item.availability === "stock" && <span className="mt-auto pt-4 font-semibold text-mint">In stock</span>}
    </Link>
  );
}

/** Reads the URL, so it must sit inside Suspense; CatalogView is its fallback. */
export function CatalogSearch(props: Props) {
  const params = useSearchParams();
  const filters = Object.fromEntries(filterKeys.map((k) => [k, params.get(k) ?? ""]));
  return <CatalogView key={params.toString()} {...props} query={(params.get("q") ?? "").slice(0, 80)} filters={filters} />;
}

export function CatalogView({ items, categories, query = "", filters = {} }: Props & { query?: string; filters?: CatalogFilters }) {
  const router = useRouter();
  const [shown, setShown] = useState(PAGE);
  const results = useMemo(() => searchCatalog(items, query, filters), [items, query, filters]);
  const searching = Boolean(query || Object.values(filters).some(Boolean));

  const unique = (values: string[]) => [...new Set(values)].sort();
  const options: [(typeof filterKeys)[number], string, [string, string][]][] = [
    ["brand", "Brand", unique(items.map((i) => i.brand).filter(Boolean)).map((b) => [b, b])],
    ["category", "Category", categories.filter((c) => items.some((i) => i.category === c.slug)).map((c) => [c.slug, c.name])],
    ["series", "Equipment series", unique(items.flatMap((i) => i.equipment)).map((s) => [s, s])],
    ["availability", "Availability", ([["stock", "In stock"], ["confirmed", "Confirmed"], ["enquiry", "On enquiry"]] as [string, string][]).filter(([value], _, list) => value !== "enquiry" ? items.some((i) => i.availability === value) : list.slice(0, 2).some(([v]) => items.some((i) => i.availability === v)))],
  ];

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = new URLSearchParams();
    for (const [key, value] of new FormData(e.currentTarget)) if (typeof value === "string" && value.trim()) next.set(key, value.trim());
    const nextFilters = Object.fromEntries(filterKeys.map((k) => [k, next.get(k) ?? ""]));
    // Counts only: the search text itself is never sent to analytics.
    track("catalog_search", { results: searchCatalog(items, next.get("q") ?? "", nextFilters).length });
    router.push(next.size ? `/products?${next}` : "/products", { scroll: false });
  }

  return (
    <div>
      <form action="/products" role="search" onSubmit={submit} className="cut border border-navy-line bg-navy-deep p-5 md:p-6">
        <label htmlFor="catalog-q" className="font-semibold">Search by part number, brand or description</label>
        <div className="mt-2.5 flex flex-col gap-3 xs:flex-row">
          <input id="catalog-q" name="q" type="search" defaultValue={query} maxLength={80} autoComplete="off" className="field" aria-describedby="catalog-hint" />
          <button className="btn btn-primary shrink-0"><Icon name="search" /> Search parts</button>
        </div>
        <p id="catalog-hint" className="mt-2 text-pale">Spaces and hyphens are ignored, so you can type a number either way.</p>
        {options.some(([, , o]) => o.length > 0) && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {options.filter(([, , o]) => o.length > 0).map(([key, label, choices]) => (
              <div key={key}>
                <label htmlFor={`filter-${key}`} className="mb-1.5 block font-medium">{label}</label>
                <select id={`filter-${key}`} name={key} defaultValue={filters[key] ?? ""} onChange={(e) => e.currentTarget.form?.requestSubmit()} className="field">
                  <option value="">All</option>
                  {choices.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
              </div>
            ))}
          </div>
        )}
      </form>

      <div aria-live="polite" className="mt-8">
        {searching && results.length > 0 && (
          <p className="font-medium">
            {results.length} {results.length === 1 ? "part" : "parts"} found{query && <> for “{query}”</>}. <Link href="/products" className="link">Clear search</Link>
          </p>
        )}
        {searching && results.length === 0 && (
          <div className="cut border border-navy-line bg-navy-deep p-6 md:p-8">
            <h2 className="text-2xl break-words">{query ? <>“{query}” is not in the online catalog</> : "No listed parts match these filters"}</h2>
            <p className="mt-3 max-w-2xl text-pale">You can still ask us to source it. Send the request with your equipment model and we will check the part and reply with a quotation.</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href={`/request-quote?type=parts${query ? `&part=${encodeURIComponent(query)}` : ""}`} className="btn btn-primary">Request this part</Link>
              <Link href="/products" className="link py-2">Clear search</Link>
            </div>
          </div>
        )}
      </div>

      {results.length > 0 && (
        <>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.slice(0, shown).map((item) => <li key={item.id}><ProductCard item={item} /></li>)}
          </ul>
          {results.length > shown && (
            <button type="button" onClick={() => setShown(shown + PAGE)} className="btn btn-outline mt-8">Show more parts</button>
          )}
        </>
      )}
    </div>
  );
}
