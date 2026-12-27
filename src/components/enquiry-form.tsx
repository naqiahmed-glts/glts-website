"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import type { EnquiryType } from "@/lib/enquiry";

type Props = {
  type: EnquiryType;
  services: { slug: string; name: string }[];
  service?: string;
  part?: string;
  details?: string;
  product?: { id: string; name: string; partNumber: string };
  phone: string;
};
type Result = { ok: boolean; message: string; errors?: Record<string, string>; reference?: string };

const labels: Record<string, string> = {
  name: "Your name", company: "Company", email: "Email", phone: "Phone", city: "City or site", service: "Service",
  partNumber: "Part number", quantity: "Quantity", message: "Details", equipmentType: "Equipment", model: "Model", serial: "Serial number", type: "Enquiry type",
};

export function EnquiryForm({ type, services, service, part, details, product, phone }: Props) {
  const [result, setResult] = useState<Result | null>(null);
  const [sending, setSending] = useState(false);
  const status = useRef<HTMLDivElement>(null);
  const errors = result?.errors ?? {};

  useEffect(() => {
    if (result) status.current?.focus();
  }, [result]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const body = new URLSearchParams();
    for (const [key, value] of new FormData(e.currentTarget)) if (typeof value === "string") body.append(key, value);
    setSending(true);
    try {
      const response = await fetch("/api/enquiry", { method: "POST", headers: { Accept: "application/json" }, body, signal: AbortSignal.timeout(45_000) });
      const data = (await response.json()) as Result;
      if (data.ok) track(type === "parts" ? "product_rfq_submit" : "service_rfq_submit", { enquiry_type: type });
      setResult(data);
    } catch {
      setResult({ ok: false, message: `We could not confirm that your enquiry was sent. Check your connection and try again, or call ${phone}.` });
    } finally {
      setSending(false);
    }
  }

  if (result?.ok) {
    return (
      <div ref={status} tabIndex={-1} role="status" className="cut border border-mint bg-navy-deep p-6 md:p-8">
        <h2 className="text-2xl">Your enquiry has been sent</h2>
        <p className="mt-3">Your reference is <strong className="tabular-nums">{result.reference}</strong>. Quote it if you call or email us about this request.</p>
        <button type="button" onClick={() => setResult(null)} className="btn btn-outline mt-6">Send another enquiry</button>
      </div>
    );
  }

  const describe = (name: string, hint?: string) =>
    [hint && `${name}-hint`, errors[name] && `${name}-error`].filter(Boolean).join(" ") || undefined;
  const wrap = (name: string, label: string, control: React.ReactNode, o: { optional?: boolean; hint?: string; wide?: boolean }) => (
    <div className={o.wide ? "sm:col-span-2" : ""}>
      <label htmlFor={name} className="mb-1.5 block font-medium">{label}{o.optional && <span className="font-normal text-pale"> (optional)</span>}</label>
      {o.hint && <p id={`${name}-hint`} className="mb-1.5 text-[0.9375rem] text-pale">{o.hint}</p>}
      {control}
      {errors[name] && <p id={`${name}-error`} className="mt-1.5 font-medium text-error">{errors[name]}</p>}
    </div>
  );
  const input = (name: string, label: string, o: { optional?: boolean; hint?: string; wide?: boolean } & React.InputHTMLAttributes<HTMLInputElement> = {}) => {
    const { optional, hint, wide, ...attrs } = o;
    return wrap(name, label, <input id={name} name={name} maxLength={120} required={!optional && name !== "email" && name !== "phone"} aria-invalid={Boolean(errors[name])} aria-describedby={describe(name, hint)} className="field" {...attrs} />, { optional, hint, wide });
  };

  return (
    // method and action keep the form usable, and details out of the URL, before scripts load.
    <form method="post" action="/api/enquiry" noValidate onSubmit={submit} className="cut border border-navy-line bg-navy-deep p-5 md:p-8">
      <input type="hidden" name="type" value={type} />
      {result && (
        <div ref={status} tabIndex={-1} role="alert" className="mb-6 cut-sm border border-error bg-error-deep p-4">
          <p className="font-semibold">{result.message}</p>
          {Object.keys(errors).length > 0 && (
            <ul className="mt-2 list-disc pl-5">
              {Object.entries(errors).map(([name, text]) => <li key={name}><a href={`#${name}`} className="underline">{labels[name] ?? name}: {text}</a></li>)}
            </ul>
          )}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {type === "service" && (
          <>
            {wrap("service", "Service", (
              <select id="service" name="service" key={service} defaultValue={service ?? ""} required aria-invalid={Boolean(errors.service)} aria-describedby={describe("service")} className="field">
                <option value="">Choose a service</option>
                {services.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
              </select>
            ), {})}
            {input("equipmentType", "Equipment type", { optional: true })}
          </>
        )}
        {type === "parts" && (
          <Fragment key={product?.id ?? part}>
            {product && <input type="hidden" name="productId" value={product.id} />}
            {input("partNumber", "Part number", { defaultValue: product?.partNumber ?? part, readOnly: Boolean(product), autoComplete: "off", hint: product ? product.name : "Include any suffix or revision." })}
            {input("quantity", "Quantity", { defaultValue: "1", inputMode: "numeric", maxLength: 6, hint: "Number of units needed." })}
          </Fragment>
        )}
        {type === "project" && input("equipmentType", "Type of project", { optional: true, wide: true, hint: "For example, a new installation, replacement or extension." })}
        {type !== "project" && (
          <>
            {input("model", "Equipment model", { optional: true, autoComplete: "off" })}
            {input("serial", "Equipment serial number", { optional: true, autoComplete: "off" })}
          </>
        )}
        {wrap("message", type === "parts" ? "Anything else we should know?" : type === "project" ? "Describe the project" : "Describe the work or fault", (
          <textarea id="message" name="message" rows={5} maxLength={4000} defaultValue={details} required={type !== "parts"} aria-invalid={Boolean(errors.message)} aria-describedby={describe("message")} className="field" />
        ), { wide: true, optional: type === "parts" })}

        <h2 className="mt-3 text-xl sm:col-span-2">Your contact details</h2>
        {input("name", "Your name", { autoComplete: "name", maxLength: 100 })}
        {input("company", "Company", { optional: true, autoComplete: "organization" })}
        <p className="text-pale sm:col-span-2">Give an email address, a phone number or both.</p>
        {input("email", "Email", { type: "email", autoComplete: "email", maxLength: 200 })}
        {input("phone", "Phone", { type: "tel", autoComplete: "tel", maxLength: 40 })}
        {input("city", type === "project" ? "Project location" : "City or site", { optional: type === "parts", autoComplete: "address-level2", wide: true })}
      </div>

      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="contact_url">Leave this field empty</label>
        <input id="contact_url" name="contact_url" tabIndex={-1} autoComplete="off" />
      </div>

      <p className="mt-6 text-pale">We use these details only to handle your enquiry. Read our <Link href="/privacy" className="link">privacy notice</Link>.</p>
      <button disabled={sending} className="btn btn-primary mt-5 w-full disabled:opacity-70 sm:w-auto">{sending ? "Sending…" : "Send enquiry"}</button>
    </form>
  );
}
