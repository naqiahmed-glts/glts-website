import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { getService } from "@/content/services";
import { requireAdmin } from "@/lib/admin-session";
import { ENQUIRIES_PER_PAGE, listEnquiries, type StoredEnquiry } from "@/lib/enquiry-store";
import { logout } from "./actions";

export const metadata: Metadata = { title: "Quote requests | GLTS admin", robots: { index: false, follow: false } };

const kinds: Record<string, string> = { service: "Service", parts: "Spare parts", project: "Project" };
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" });

function Enquiry({ e }: { e: StoredEnquiry }) {
  const rows: [string, React.ReactNode][] = [
    ["Email", e.email && <a href={`mailto:${e.email}`} className="link break-all">{e.email}</a>],
    ["Phone", e.phone && <a href={`tel:${e.phone.replace(/[^+\d]/g, "")}`} className="link">{e.phone}</a>],
    ["Company", e.company],
    ["City or site", e.city],
    ["Service", e.service && (getService(e.service)?.name ?? e.service)],
    ["Part number", e.part_number],
    ["Quantity", e.quantity],
    ["Equipment", e.equipment_type],
    ["Model", e.model],
    ["Serial number", e.serial],
    ["Message", e.message && <span className="whitespace-pre-wrap">{e.message}</span>],
  ];
  return (
    <details className="group border-b border-navy-line">
      <summary className="flex list-none items-center gap-4 py-5 hover:text-mint [&::-webkit-details-marker]:hidden">
        <span className="grid min-w-0 flex-1 gap-x-6 gap-y-1 md:grid-cols-[1.4fr_1fr_1fr]">
          <span className="text-lg font-semibold break-words">{e.name}{e.company && <span className="font-normal text-pale">, {e.company}</span>}</span>
          <span>{kinds[e.type] ?? e.type}{!e.email_sent && <span className="text-error"> (not emailed)</span>}</span>
          <span className="text-pale tabular-nums">{when(e.created_at)}</span>
        </span>
        <Icon name="chevron" className="size-5 text-mint transition-transform group-open:rotate-180" />
      </summary>
      <dl className="grid gap-x-6 gap-y-2 pb-6 sm:grid-cols-[10rem_1fr]">
        <dt className="text-pale">Reference</dt>
        <dd className="tabular-nums">{e.reference}</dd>
        {rows.filter(([, value]) => value).map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-pale">{label}</dt>
            <dd className="min-w-0 break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const page = Math.min(10_000, Math.max(1, Math.trunc(Number((await searchParams).page)) || 1));
  const result = await listEnquiries(page);
  const pages = result ? Math.ceil(result.total / ENQUIRIES_PER_PAGE) : 0;
  return (
    <section className="section">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1>Quote requests</h1>
            {result && <p className="mt-3 text-pale">{result.total} in total, newest first. Times are for Karachi.</p>}
          </div>
          <form action={logout}><button className="btn btn-outline">Sign out</button></form>
        </div>
        {!result ? (
          <p role="alert" className="cut-sm mt-10 border border-error bg-error-deep p-4 font-semibold">The requests could not be loaded. Check the Supabase settings and try again.</p>
        ) : result.items.length === 0 ? (
          <p className="mt-10 text-lg">{result.total ? "There are no requests on this page." : "No quote requests yet."}</p>
        ) : (
          <div className="mt-10 border-t border-navy-line">{result.items.map((e) => <Enquiry key={e.reference} e={e} />)}</div>
        )}
        {(pages > 1 || page > 1) && (
          <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center gap-4">
            {page > 1 && <Link href={`/admin?page=${page - 1}`} className="btn btn-outline">Newer</Link>}
            {pages > 1 && <span>Page {page} of {pages}</span>}
            {page < pages && <Link href={`/admin?page=${page + 1}`} className="btn btn-outline">Older</Link>}
          </nav>
        )}
      </div>
    </section>
  );
}
