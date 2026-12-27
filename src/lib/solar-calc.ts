/** Sizing rules for the solar calculator. Pure functions; every assumption is listed on the page. */
import type { System } from "@/content/solar";

/** Average sun on panels tilted at the latitude, kWh per m² a day. NASA POWER, 2001-2025, read on 27 December 2026. */
export const cities = { Karachi: 5.7, Hyderabad: 5.6, Sukkur: 5.6, Quetta: 6.6, Multan: 5.1, Lahore: 5.1, Faisalabad: 4.9, Islamabad: 5.2, Peshawar: 5.8 } as const;
export type City = keyof typeof cities;

export const ASSUME = {
  performance: 0.75, // left after heat, dust, wiring and inverter losses
  panelWatts: 580,
  panelSqFt: 28,
  battery: { lithium: 0.85, lead: 0.45 }, // share of the battery's rated size that reaches the load
  charging: 0.9, // solar energy that survives a trip through the battery
  headroom: 1.25, // inverter margin over the load
  bufferDays: 1,
};
export type Chemistry = keyof typeof ASSUME.battery;

/** Typical running watts. Fridges and inverter ACs are averages, because they cycle. */
export const appliances = [
  { name: "LED light", watts: 12 }, { name: "Ceiling fan", watts: 80 }, { name: "Fridge", watts: 150 }, { name: "Deep freezer", watts: 200 },
  { name: "Inverter AC, 1 ton", watts: 900 }, { name: "Inverter AC, 1.5 ton", watts: 1300 }, { name: "TV", watts: 100 }, { name: "Wi-Fi router", watts: 15 },
  { name: "Laptop", watts: 65 }, { name: "Desktop computer", watts: 200 }, { name: "Washing machine", watts: 500 }, { name: "Iron", watts: 1000 },
  { name: "Microwave", watts: 1200 }, { name: "Water pump, 1 hp", watts: 900 }, { name: "Security cameras", watts: 40 },
] as const;

export type Load = { name: string; watts: number; quantity: number; day: number; night: number };
const l = (name: (typeof appliances)[number]["name"], quantity: number, day: number, night: number): Load => ({ name, watts: appliances.find((a) => a.name === name)!.watts, quantity, day, night });
export const presets: Record<string, Load[]> = {
  "Small home": [l("LED light", 6, 0, 5), l("Ceiling fan", 3, 6, 8), l("Fridge", 1, 9, 15), l("TV", 1, 2, 4), l("Wi-Fi router", 1, 9, 15), l("Water pump, 1 hp", 1, 0.5, 0)],
  "Family home": [l("LED light", 12, 0, 6), l("Ceiling fan", 5, 7, 9), l("Fridge", 1, 9, 15), l("Inverter AC, 1.5 ton", 1, 3, 6), l("TV", 1, 2, 4), l("Wi-Fi router", 1, 9, 15), l("Washing machine", 1, 1, 0), l("Iron", 1, 0.5, 0), l("Water pump, 1 hp", 1, 1, 0)],
  "Small office": [l("LED light", 20, 8, 1), l("Ceiling fan", 6, 8, 1), l("Desktop computer", 6, 8, 0), l("Inverter AC, 1.5 ton", 2, 7, 0), l("Wi-Fi router", 1, 9, 15), l("Security cameras", 1, 9, 15)],
};

export function sumLoads(loads: Load[]) {
  const total = (hours: (x: Load) => number) => loads.reduce((s, x) => s + (x.watts * x.quantity * hours(x)) / 1000, 0);
  return { day: total((x) => x.day), night: total((x) => x.night), watts: loads.reduce((s, x) => s + x.watts * x.quantity, 0) };
}

export type Need = {
  system: System; city: City; chemistry: Chemistry;
  /** kWh a day used while the sun is up, and after dark. */
  day: number; night: number;
  /** Everything that may run together, in watts. Zero if not known. */
  watts: number;
  /** Share of the yearly use that solar should make, 0 to 1. Off-grid is always 1. */
  share: number;
  /** kWh a day the batteries should deliver. Off-grid uses the whole night. */
  backup: number;
};

const halfUp = (n: number) => Math.max(0.5, Math.ceil(Number((n * 2).toFixed(6))) / 2);

export function size(n: Need) {
  const perKw = cities[n.city] * ASSUME.performance; // kWh a day from each kW
  const use = n.day + n.night;
  const fromBattery = n.system === "ongrid" ? 0 : n.system === "offgrid" ? n.night : Math.min(n.backup, n.night);
  const wanted = use * (n.system === "offgrid" ? 1 : n.share) + fromBattery * (1 / ASSUME.charging - 1);
  const panels = Math.max(1, Math.ceil(Number(((wanted / perKw) * 1000 / ASSUME.panelWatts).toFixed(6))));
  const kw = (panels * ASSUME.panelWatts) / 1000;
  const made = kw * perKw;
  // Solar first runs the daytime load, then fills the battery; the rest can be sold.
  const direct = Math.min(made, n.day);
  const stored = Math.min((made - direct) * ASSUME.charging, fromBattery);
  const spare = Math.max(0, made - direct - stored / ASSUME.charging);
  return {
    kw, panels, area: panels * ASSUME.panelSqFt,
    inverter: halfUp(Math.max((n.watts * ASSUME.headroom) / 1000, n.system === "offgrid" ? 0 : kw * 0.8)),
    battery: n.system === "ongrid" ? 0 : halfUp(((n.system === "offgrid" ? n.night : n.backup) * ASSUME.bufferDays) / ASSUME.battery[n.chemistry]),
    made: Math.round(made * 30), used: Math.round((direct + stored) * 30), sold: n.system === "offgrid" ? 0 : Math.round(spare * 30),
  };
}

/** Uses only prices that the visitor typed. */
export function money(r: { used: number; sold: number }, buy: number, sell: number, price: number) {
  const monthly = Math.round(r.used * buy + r.sold * sell);
  return { monthly, years: price > 0 && monthly > 0 ? Number((price / monthly / 12).toFixed(1)) : null };
}
