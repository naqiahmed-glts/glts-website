"use client";

import Link from "next/link";
import { useState } from "react";
import { systems, type System } from "@/content/solar";
import { appliances, ASSUME, cities, money, presets, size, sumLoads, type Chemistry, type City, type Load } from "@/lib/solar-calc";
import { Icon } from "./icons";
import { Choice } from "./solar-diagram";

type Row = { key: number; name: string; watts: string; quantity: string; day: string; night: string };
const num = (s: string) => { const n = Number(s.replace(/[,\s]/g, "")); return Number.isFinite(n) && n > 0 ? n : 0; };
const show = (n: number, digits = 1) => n.toLocaleString("en-US", { maximumFractionDigits: digits });
const toRows = (loads: Load[]): Row[] => loads.map((x, key) => ({ key, name: x.name, watts: String(x.watts), quantity: String(x.quantity), day: String(x.day), night: String(x.night) }));

function Entry({ label, hint, unit, value, onChange }: { label: string; hint?: string; unit?: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block font-medium">{label}{unit && <span className="font-normal text-pale"> ({unit})</span>}</span>
      <input inputMode="decimal" autoComplete="off" maxLength={12} value={value} onChange={(e) => onChange(e.target.value)} className="field" />
      {hint && <span className="mt-1 block text-[0.9375rem] text-pale">{hint}</span>}
    </label>
  );
}
function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between gap-4 font-medium">{label} <span className="text-mint tabular-nums">{value}%</span></span>
      <input type="range" min={min} max={max} step={5} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full accent-mint" />
    </label>
  );
}

export function SolarCalculator({ quote, whatsapp }: { quote: string; whatsapp: string }) {
  const [mode, setMode] = useState<"bill" | "loads">("bill");
  const [system, setSystem] = useState<System>("hybrid");
  const [city, setCity] = useState<City>("Karachi");
  const [chemistry, setChemistry] = useState<Chemistry>("lithium");
  const [share, setShare] = useState(80);
  const [units, setUnits] = useState("600");
  const [bill, setBill] = useState("");
  const [dayShare, setDayShare] = useState(50);
  const [backupWatts, setBackupWatts] = useState("800");
  const [backupHours, setBackupHours] = useState("4");
  const [rows, setRows] = useState<Row[]>(() => toRows(presets["Family home"]));
  const [rate, setRate] = useState("");
  const [sell, setSell] = useState("");
  const [price, setPrice] = useState("");

  const loads = rows.map((r) => ({ name: r.name, watts: num(r.watts), quantity: num(r.quantity), day: Math.min(24, num(r.day)), night: Math.min(24, num(r.night)) }));
  const sums = sumLoads(loads);
  const daily = num(units) / 30;
  const backup = (num(backupWatts) * Math.min(24, num(backupHours))) / 1000;
  const need = mode === "bill"
    ? { day: (daily * dayShare) / 100, night: (daily * (100 - dayShare)) / 100, watts: system === "ongrid" ? 0 : num(backupWatts), backup }
    : { ...sums, backup: sums.night };
  const monthly = (need.day + need.night) * 30;
  const ready = monthly >= 1 && monthly <= 3_000_000;
  const r = ready ? size({ ...need, system, city, chemistry, share: share / 100 }) : null;
  const buy = mode === "bill" && num(bill) && num(units) ? num(bill) / num(units) : num(rate);
  const m = r && buy ? money(r, buy, num(sell), num(price)) : null;

  const change = (key: number, patch: Partial<Row>) => setRows(rows.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const add = (name: string, watts: number) => setRows([...rows, { key: Math.max(-1, ...rows.map((x) => x.key)) + 1, name, watts: watts ? String(watts) : "", quantity: "1", day: "4", night: "2" }]);

  const summary = r && [
    `Solar calculator: ${systems[system].label} system in ${city}, about ${show(monthly, 0)} units a month.`,
    `Estimate: ${show(r.kw)} kW, ${r.panels} panels of ${ASSUME.panelWatts} W, inverter ${show(r.inverter)} kW${r.battery ? `, ${chemistry === "lithium" ? "lithium" : "lead-acid"} battery ${show(r.battery)} kWh` : ""}.`,
    ...(mode === "loads" ? [`Loads: ${loads.filter((x) => x.quantity).map((x) => `${x.quantity} × ${x.name.slice(0, 40)}`).join(", ")}.`] : []),
  ].join("\n").slice(0, 900);

  const results: [string, string, string?][] = r ? [
    ["Solar panels", `${show(r.kw)} kW`, `${show(r.panels)} panels of ${ASSUME.panelWatts} W, about ${show(r.area, 0)} sq ft of panel`],
    ["Inverter, at least", `${show(r.inverter)} kW`],
    ...(r.battery ? [["Batteries", `${show(r.battery)} kWh`, chemistry === "lithium" ? "Lithium, rated size" : "Lead-acid, rated size"] as [string, string, string]] : []),
    ["Units made in a month", show(r.made, 0), `${show(r.used, 0)} used by you${r.sold ? `, ${show(r.sold, 0)} left to sell` : ""}`],
  ] : [];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
      <div className="grid min-w-0 gap-6 cut border border-navy-line bg-navy-deep p-5 md:p-8">
        <Choice legend="Work it out from" name="calc-mode" value={mode} onChange={setMode} options={[["bill", "My bill"], ["loads", "My appliances"]]} />
        <Choice legend="System" name="calc-system" value={system} onChange={setSystem} options={Object.entries(systems).map(([k, s]) => [k as System, s.label])} />
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block font-medium">City</span>
            <select value={city} onChange={(e) => setCity(e.target.value as City)} className="field">{Object.keys(cities).map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          {system !== "ongrid" && (
            <label className="block">
              <span className="mb-1 block font-medium">Battery type</span>
              <select value={chemistry} onChange={(e) => setChemistry(e.target.value as Chemistry)} className="field"><option value="lithium">Lithium</option><option value="lead">Lead-acid</option></select>
            </label>
          )}
          {mode === "bill" && (
            <>
              <Entry label="Units in a month" unit="kWh" value={units} onChange={setUnits} hint="Printed on your electricity bill." />
              <Entry label="Monthly bill" unit="Rs, optional" value={bill} onChange={setBill} hint="Only needed to estimate savings." />
              <Slider label="Used in the daytime" value={dayShare} min={10} max={90} onChange={setDayShare} />
            </>
          )}
          {system !== "offgrid" && <Slider label="Share to cover with solar" value={share} min={30} max={100} onChange={setShare} />}
          {mode === "bill" && system === "hybrid" && (
            <>
              <Entry label="Keep running on battery" unit="watts" value={backupWatts} onChange={setBackupWatts} hint="Five fans, lights and a router are roughly 500 W." />
              <Entry label="For how long" unit="hours" value={backupHours} onChange={setBackupHours} />
            </>
          )}
        </div>

        {mode === "loads" && (
          <div>
            <h3 className="text-xl">Your appliances</h3>
            <p className="mt-1 text-pale">Start from an example, then change it. Day means while the sun is up.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(presets).map(([name, list]) => <button key={name} type="button" onClick={() => setRows(toRows(list))} className="btn btn-outline min-h-11 px-4 py-2">{name}</button>)}
              <button type="button" onClick={() => setRows([])} className="btn btn-outline min-h-11 px-4 py-2">Clear</button>
            </div>
            <ul className="mt-5 border-t border-navy-line">
              {rows.map((x) => (
                <li key={x.key} className="border-b border-navy-line py-4">
                  <div className="flex items-center gap-3">
                    <input aria-label="Appliance" maxLength={40} value={x.name} onChange={(e) => change(x.key, { name: e.target.value })} className="field min-h-11 flex-1 py-2 font-semibold" />
                    <button type="button" onClick={() => setRows(rows.filter((y) => y.key !== x.key))} aria-label={`Remove ${x.name || "appliance"}`} className="grid size-11 shrink-0 place-items-center hover:text-mint"><Icon name="close" /></button>
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {([["quantity", "How many"], ["watts", "Watts"], ["day", "Day hours"], ["night", "Night hours"]] as const).map(([key, label]) => (
                      <label key={key} className="flex flex-col justify-end text-[0.9375rem] leading-tight">
                        <span className="mb-1 text-pale">{label}</span>
                        <input inputMode="decimal" autoComplete="off" maxLength={6} value={x[key]} onChange={(e) => change(x.key, { [key]: e.target.value })} className="field min-h-11 px-2 py-2 tabular-nums" />
                      </label>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            <label className="mt-5 block max-w-sm">
              <span className="mb-1 block font-medium">Add an appliance</span>
              <select value="" onChange={(e) => { const a = appliances.find((y) => y.name === e.target.value); add(a?.name ?? "Other", a?.watts ?? 0); }} className="field">
                <option value="" disabled>Choose one</option>
                {appliances.map((a) => <option key={a.name} value={a.name}>{a.name}, {a.watts} W</option>)}
                <option value="other">Something else</option>
              </select>
            </label>
            <p className="mt-4 text-pale tabular-nums">Total: {show(sums.day)} kWh by day and {show(sums.night)} kWh at night. Everything on together: {show(sums.watts, 0)} W.</p>
          </div>
        )}

        <details className="group border-t border-navy-line pt-4">
          <summary className="flex min-h-11 list-none items-center gap-3 font-semibold [&::-webkit-details-marker]:hidden"><span className="flex-1">Savings, using your own prices</span><Icon name="chevron" className="size-5 text-mint transition-transform group-open:rotate-180" /></summary>
          <div className="mt-3 grid gap-5 sm:grid-cols-2">
            {!(mode === "bill" && num(bill)) && <Entry label="You pay for a unit" unit="Rs" value={rate} onChange={setRate} hint="Your bill divided by its units." />}
            <Entry label="You are paid for a unit sold" unit="Rs" value={sell} onChange={setSell} hint="Ask your electricity company. Leave empty for none." />
            <Entry label="System price you were quoted" unit="Rs" value={price} onChange={setPrice} hint="Only needed for the payback time." />
          </div>
        </details>
      </div>

      <section aria-labelledby="calc-result" className="cut border border-mint bg-navy-deep p-5 md:p-8 lg:sticky lg:top-24">
        <h3 id="calc-result" className="text-2xl">Your estimate</h3>
        <div aria-live="polite">
          {r ? (
            <dl className="mt-4 border-t border-navy-line">
              {results.map(([label, value, note]) => (
                <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-navy-line py-3.5">
                  <dt>{label}</dt><dd className="font-display text-2xl font-semibold text-mint tabular-nums">{value}</dd>
                  {note && <dd className="basis-full text-[0.9375rem] text-pale tabular-nums">{note}</dd>}
                </div>
              ))}
              {m && (
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-navy-line py-3.5">
                  <dt>With your prices</dt><dd className="font-display text-2xl font-semibold text-mint tabular-nums">Rs {show(m.monthly, 0)} a month</dd>
                  <dd className="basis-full text-[0.9375rem] text-pale tabular-nums">{m.years !== null && `Pays back in about ${show(m.years)} years. `}Counted at Rs {show(buy)} a unit. Fixed charges stay on the bill, so the real figure is lower.</dd>
                </div>
              )}
            </dl>
          ) : <p className="mt-4 text-pale">{mode === "bill" ? "Enter your monthly units to see an estimate." : "Add at least one appliance with its watts and hours."}</p>}
        </div>
        {summary && (
          <div className="mt-6 grid gap-3">
            <Link href={`${quote}&details=${encodeURIComponent(summary)}`} className="btn btn-primary w-full">Request a quote with this</Link>
            <a href={`${whatsapp}?text=${encodeURIComponent(summary)}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-full"><Icon name="whatsapp" /> Send on WhatsApp<span className="sr-only"> (opens in a new tab)</span></a>
          </div>
        )}
        <p className="mt-5 text-[0.9375rem] text-pale">A rough guide, not a quotation or a promise of output. We survey the site before we quote.</p>
      </section>
    </div>
  );
}
