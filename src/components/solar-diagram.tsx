"use client";

import { useState } from "react";
import { behaviour, moments, systems, type Link, type Moment, type System } from "@/content/solar";

// Each line runs in the direction that power flows.
const lines: Record<Link, string> = {
  solar: "M200 104V148",
  home: "M200 212V262",
  charge: "M160 172H106",
  discharge: "M106 190H160",
  import: "M294 190H240",
  export: "M240 172H294",
};

export function Choice<T extends string>({ legend, name, options, value, onChange }: { legend: string; name: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">{legend}</legend>
      <div className="grid auto-cols-fr grid-flow-col gap-1 cut-sm border border-navy-line bg-navy-deep p-1">
        {options.map(([key, label]) => (
          <label key={key} className="relative flex min-h-11 cursor-pointer items-center justify-center cut-sm px-1 text-center text-[0.9375rem] leading-tight font-semibold hover:bg-navy-soft has-checked:bg-mint has-checked:text-navy-deep has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-sky">
            <input type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} className="absolute inset-0 cursor-pointer opacity-0" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Shows where power flows for each kind of system, by day, by night and when the grid is off. */
export function SolarDiagram() {
  const [system, setSystem] = useState<System>("hybrid");
  const [moment, setMoment] = useState<Moment>("day");
  const { on, text } = behaviour[system][moment];
  const lit = (...links: Link[]) => links.some((l) => on.includes(l));
  const hasBattery = system !== "ongrid";
  const hasGrid = system !== "offgrid";
  const tone = (active: boolean) => (active ? "text-white" : "text-navy-line");
  const word = (active: boolean) => (active ? "fill-white" : "fill-pale");

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
      <div className="grid gap-6">
        <Choice legend="Type of system" name="system" value={system} onChange={setSystem} options={Object.entries(systems).map(([k, s]) => [k as System, s.label])} />
        <Choice legend="What is happening" name="moment" value={moment} onChange={setMoment} options={Object.entries(moments) as [Moment, string][]} />
        <p aria-live="polite" className="min-h-[4.75rem] text-lg text-pale"><strong className="text-white">{systems[system].label}: </strong>{text}</p>
      </div>
      <svg viewBox="0 0 400 350" className="mx-auto w-full max-w-lg" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        {(Object.keys(lines) as Link[]).map((k) => {
          if ((!hasBattery && (k === "charge" || k === "discharge")) || (!hasGrid && (k === "import" || k === "export"))) return null;
          const active = on.includes(k);
          return <path key={k} d={lines[k]} strokeWidth={active ? 5 : 2} strokeLinecap="butt" className={active ? `flow ${k === "import" ? "text-sky" : "text-mint"}` : "text-navy-line"} />;
        })}

        {/* Sun or moon */}
        {moment === "night" ? <path d="M330 26a20 20 0 1 0 16 32 24 24 0 0 1-16-32Z" className="text-sky" /> : <g className="text-mint"><circle cx="334" cy="44" r="13" /><path d="M334 20v-7M334 75v-7M310 44h-7M365 44h-7M317 27l-5-5M356 66l-5-5M317 61l-5 5M356 22l-5 5" /></g>}

        {/* Panels */}
        <g className={tone(lit("solar"))}><path d="M152 40H248L266 96H134Z" className="fill-navy-deep" /><path d="M143 68H257M184 40L176 96M216 40L224 96M200 96V104" /></g>
        {/* Inverter */}
        <g className={tone(on.length > 0)}><path d="M160 148H232L240 156V212H160Z" className="fill-navy-deep" /><path d="M176 180c6-14 12-14 18 0s12 14 18 0" className={on.length ? "text-mint" : ""} /></g>
        {/* Battery */}
        {hasBattery && <g className={tone(lit("charge", "discharge"))}><path d="M34 160H106V202H34ZM50 160V153H60V160M80 160V153H90V160" className="fill-navy-deep" /><path d="M50 181H62M56 175V187M78 181H90" /></g>}
        {/* Grid */}
        {hasGrid && <g className={tone(moment !== "outage" && lit("import", "export"))}><path d="M330 146L310 216M330 146L350 216M303 164H357M308 180H352M322 176L346 200M338 176L314 200" />{moment === "outage" && <path d="M302 150L358 212M358 150L302 212" strokeWidth="4" className="text-error" />}</g>}
        {/* Building */}
        <g className={tone(lit("home"))}><path d="M158 288L200 262L242 288V322H158Z" className={lit("home") ? "fill-navy-soft" : "fill-navy-deep"} /><path d="M190 322V300H210V322" className={lit("home") ? "text-mint" : ""} /></g>

        <g stroke="none" fontSize="17" fontWeight="600" textAnchor="middle">
          <text x="200" y="26" className={word(lit("solar"))}>Panels</text>
          <text x="200" y="344" className={word(lit("home"))}>Building</text>
          {hasBattery && <text x="70" y="228" className={word(lit("charge", "discharge"))}>Batteries</text>}
          {hasGrid && <text x="330" y="240" className={word(lit("import", "export"))}>Grid</text>}
          <text x="252" y="230" textAnchor="start" fontSize="15" className={hasGrid ? "hidden" : "fill-pale"}>Inverter</text>
        </g>
      </svg>
    </div>
  );
}
