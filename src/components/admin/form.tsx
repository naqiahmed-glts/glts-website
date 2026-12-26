"use client";

import { Fragment, startTransition, useActionState } from "react";
import type { FormState } from "@/lib/crm/form";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

/** Keeps what was typed when a save is refused, and clears an "add" form after it works. */
export function ActionForm({ action, submit, children, className = "", confirm, look = "btn-primary", keep = false }: {
  action: Action; submit: string; children?: React.ReactNode; className?: string; confirm?: string; look?: "btn-primary" | "btn-outline"; keep?: boolean;
}) {
  const [{ state, saves }, dispatch, pending] = useActionState(async (old: { state: FormState; saves: number }, form: FormData) => {
    const state = await action(old.state, form);
    return { state, saves: old.saves + (state?.ok ? 1 : 0) };
  }, { state: null, saves: 0 });
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        if (pending || (confirm && !window.confirm(confirm))) return;
        const data = new FormData(e.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      {/* A new key starts the fields afresh, including those that keep state. */}
      <Fragment key={keep ? 0 : saves}>{children}</Fragment>
      <div className="col-span-full flex flex-wrap items-center gap-4">
        <button disabled={pending} className={`btn ${look} disabled:opacity-70`}>{pending ? "Saving…" : submit}</button>
        <p role="status" className={state && !state.ok ? "font-semibold text-error" : "text-mint"}>{pending ? "" : state?.message}</p>
      </div>
    </form>
  );
}
