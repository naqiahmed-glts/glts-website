import Link from "next/link";
import { addMonths, showMonth } from "@/lib/crm/calc";

export function PageTitle({ title, text, children }: { title: string; text?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1>{title}</h1>
        {text && <p className="mt-2 text-pale">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export function Field({ label, hint, className = "", children, ...input }: { label: string; hint?: string; children?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block font-medium">{label}</span>
      {children ?? <input className="field" maxLength={200} autoComplete="off" {...input} />}
      {hint && <span className="mt-1 block text-[0.9375rem] text-pale">{hint}</span>}
    </label>
  );
}

export function AccountField({ accounts, label = "Account", name = "account_id", defaultValue = "" }: { accounts: { id: string; name: string; active: boolean }[]; label?: string; name?: string; defaultValue?: string }) {
  return (
    <Field label={label}>
      <select name={name} required defaultValue={defaultValue} className="field">
        <option value="">Choose an account</option>
        {accounts.filter((a) => a.active || a.id === defaultValue).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
    </Field>
  );
}

export function ActiveField({ active, yes, no }: { active: boolean; yes: string; no: string }) {
  return (
    <Field label="Status">
      <select name="active" defaultValue={active ? "yes" : "no"} className="field"><option value="yes">{yes}</option><option value="no">{no}</option></select>
    </Field>
  );
}

/** Columns starting with ">" are amounts, set to the right. */
export function Table({ label, head, children, foot }: { label: string; head: string[]; children: React.ReactNode; foot?: React.ReactNode }) {
  return (
    <div className="data-table relative overflow-x-auto border border-navy-line" role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead><tr>{head.map((h) => <th key={h} scope="col" className={h[0] === ">" ? "num" : ""}>{h.replace(/^>/, "")}</th>)}</tr></thead>
        <tbody>{children}</tbody>
        {foot && <tfoot>{foot}</tfoot>}
      </table>
    </div>
  );
}

export function Panel({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 border border-navy-line bg-navy p-5 md:p-6 ${className}`}>
      <h2 className="mb-5 text-xl">{title}</h2>
      {children}
    </section>
  );
}

export function Figures({ items }: { items: { label: string; value: string; note?: string; href?: string }[] }) {
  return (
    <dl className={`cells ${items.length === 3 ? "sm:grid-cols-3" : items.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-4"}`}>
      {items.map((i) => (
        <div key={i.label} className="p-5">
          <dt className="text-pale">{i.href ? <Link href={i.href} className="link">{i.label}</Link> : i.label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{i.value}</dd>
          {i.note && <dd className="text-[0.9375rem] text-pale">{i.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function MonthNav({ month, path, extra = "" }: { month: string; path: string; extra?: string }) {
  const link = (by: number) => `${path}?month=${addMonths(month, by)}${extra}`;
  return (
    <nav aria-label="Month" className="flex flex-wrap items-center gap-3">
      <Link href={link(-1)} className="btn btn-outline">Previous</Link>
      <span className="order-first w-full font-semibold sm:order-none sm:w-auto sm:min-w-36 sm:text-center">{showMonth(month)}</span>
      <Link href={link(1)} className="btn btn-outline">Next</Link>
    </nav>
  );
}

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="border border-navy-line p-6 text-pale">{children}</p>;
