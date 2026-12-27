"use client";

import { useState } from "react";
import { estimate, PLAN } from "@/content/solar";

/** A size estimate only. It says nothing about price or savings on purpose. */
export function SolarSizer() {
  const [typed, setTyped] = useState("600");
  const units = Number(typed.replace(/[,\s]/g, ""));
  const ok = units >= 30 && units <= 1_000_000;
  const e = ok ? estimate(units) : null;
  const rows: [string, string][] = [
    ["System size", e ? `About ${e.kw.toLocaleString("en-US")} kW` : "–"],
    [`Panels of ${PLAN.panelWatts} W`, e ? `About ${e.panels.toLocaleString("en-US")}` : "–"],
    ["Panel area", e ? `About ${e.area.toLocaleString("en-US")} sq ft` : "–"],
  ];
  return (
    <div className="cut border border-navy-line bg-navy-deep p-6 md:p-8">
      <label htmlFor="solar-units" className="font-semibold">Units you use in a month</label>
      <p id="solar-units-hint" className="mt-1 text-pale">Printed on your electricity bill as units or kWh.</p>
      <input id="solar-units" inputMode="numeric" autoComplete="off" maxLength={9} value={typed} onChange={(x) => setTyped(x.target.value)} aria-describedby="solar-units-hint solar-units-error" aria-invalid={!ok} className="field mt-3" />
      <p id="solar-units-error" role="status" className="mt-1.5 font-medium text-error">{ok ? "" : "Enter a number from 30 to 1,000,000."}</p>
      <dl aria-live="polite" className="mt-4 border-t border-navy-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-navy-line py-3.5">
            <dt>{label}</dt>
            <dd className="font-display text-2xl font-semibold text-mint tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
