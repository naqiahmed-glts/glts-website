import { describe, expect, it } from "vitest";
import { behaviour, estimate, solar } from "../src/content/solar";

describe("solar page", () => {
  it("estimates size, panels and area from monthly units", () => {
    expect(estimate(600)).toEqual({ kw: 5, panels: 9, area: 260 }); // 600 / 120 = 5 kW; 5000 / 580 = 8.6 panels
    expect(estimate(30)).toEqual({ kw: 0.5, panels: 1, area: 30 });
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
