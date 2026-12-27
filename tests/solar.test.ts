import { describe, expect, it } from "vitest";
import { behaviour, solar } from "../src/content/solar";
import { money, size, sumLoads, type Need } from "../src/lib/solar-calc";

describe("solar page", () => {
  const need: Need = { system: "ongrid", city: "Karachi", chemistry: "lithium", day: 10, night: 10, watts: 0, share: 1, backup: 0 };
  it("sizes an on-grid system", () => {
    // 20 kWh a day / (5.7 x 0.75) = 4.68 kW = 8.07 panels, so 9 panels = 5.22 kW making 22.3 kWh a day
    expect(size(need)).toEqual({ kw: 5.22, panels: 9, area: 252, inverter: 4.5, battery: 0, made: 669, used: 300, sold: 369 });
  });
  it("adds batteries and their losses to a hybrid system", () => {
    const r = size({ ...need, system: "hybrid", watts: 800, backup: 3.2 });
    expect(r.battery).toBe(4); // 3.2 / 0.85 = 3.76
    expect(r.used).toBe(396); // 10 by day + 3.2 at night
    expect(size({ ...need, system: "hybrid", watts: 800, backup: 3.2, chemistry: "lead" }).battery).toBe(7.5);
  });
  it("covers everything off-grid and sells nothing", () => {
    const r = size({ ...need, system: "offgrid", watts: 4000, share: 0.3 });
    expect([r.battery, r.inverter, r.used, r.sold]).toEqual([12, 5, 600, 0]);
  });
  it("adds up appliances", () => {
    const s = sumLoads([{ name: "a", watts: 100, quantity: 2, day: 5, night: 1 }, { name: "b", watts: 1000, quantity: 1, day: 0.5, night: 0 }]);
    expect([s.day, s.night, s.watts]).toEqual([1.5, 0.2, 1200]);
  });
  it("counts money only from typed prices", () => {
    expect(money({ used: 300, sold: 100 }, 40, 10, 780_000)).toEqual({ monthly: 13_000, years: 5 });
    expect(money({ used: 300, sold: 100 }, 40, 0, 0)).toEqual({ monthly: 12_000, years: null });
  });
  it("shows no grid use off-grid, no battery on-grid, and no power on-grid in an outage", () => {
    for (const m of Object.values(behaviour.offgrid)) expect(m.on).not.toEqual(expect.arrayContaining(["import"]));
    for (const m of Object.values(behaviour.ongrid)) expect(m.on).not.toEqual(expect.arrayContaining(["discharge"]));
    expect(behaviour.ongrid.outage.on).toEqual([]);
    for (const s of Object.values(behaviour)) expect(s.outage.on).not.toEqual(expect.arrayContaining(["export"]));
  });
  it("makes no unverified claims", () =>
    expect(JSON.stringify(solar)).not.toMatch(/warrant|guarantee|certified|years of|satisf|authori[sz]ed|\d+ ?%/i));
});
