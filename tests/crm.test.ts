import { describe, expect, it } from "vitest";
import { addDays, addMonths, inWords, isDate, nextNumber, parseMoney, sequenceOf, totals, type Item } from "../src/lib/crm/calc";

const one = (price: number): Item[] => [{ quantity: 1, price, description: "x", unit: "Job" }];

// Invented amounts: [name, value, sales tax %, income tax %, share of sales tax %, receivable], worked out by hand.
const examples: [string, number, number, number, number, number][] = [
  ["goods", 200000, 18, 5.5, 0, 223020], ["goods, sales tax also deducted", 200000, 18, 5.5, 20, 215820],
  ["service", 100000, 15, 15, 20, 94750], ["service at 7%", 100000, 15, 7, 20, 103950], ["no tax", 100000, 0, 0, 0, 100000],
];

describe("CRM amounts", () => {
  it.each(examples)("works out what the client pays: %s", (_, value, tax, incomeWht, salesWht, receivable) => {
    expect(totals(one(value), { tax, incomeWht, salesWht }).receivable).toBe(receivable);
  });
  it("rounds each line to whole rupees", () => {
    const t = totals([{ quantity: 3, price: 333.5, description: "", unit: "Kg" }, { quantity: 1, price: 25, description: "", unit: "Kg" }], { tax: 18, incomeWht: 0, salesWht: 0 });
    expect(t.lines.map((l) => [l.value, l.tax, l.total])).toEqual([[1001, 180, 1181], [25, 5, 30]]);
  });
  it("always adds up: value plus tax is the total", () => {
    const items = [19337, 20411, 7713, 2917, 1433, 211, 133, 77, 508, 11153].flatMap(one);
    const t = totals(items, { tax: 18, incomeWht: 0, salesWht: 0 });
    expect(t.subtotal).toBe(63893);
    expect(t.total).toBe(t.subtotal + t.tax);
    expect(t.total).toBe(t.lines.reduce((s, l) => s + l.total, 0));
  });
  it("writes amounts in words", () => {
    expect(inWords(246813)).toBe("Two Hundred and Forty Six Thousand Eight Hundred and Thirteen");
    expect(inWords(690000)).toBe("Six Hundred and Ninety Thousand");
    expect(inWords(1000005)).toBe("One Million and Five");
    expect(inWords(12)).toBe("Twelve");
  });
  it("continues GLTS's numbering", () => {
    expect(nextNumber("invoice", "gst", sequenceOf("225-1126"), "2027-01-05")).toBe("226-0127");
    expect(nextNumber("invoice", "srb", sequenceOf("S-148"), "2027-01-05")).toBe("S-149");
    expect(nextNumber("quotation", "gst", sequenceOf("1045-000-2026"), "2027-01-05")).toBe("1046-000-2027");
    expect(nextNumber("invoice", "none", 0, "2027-01-05")).toBe("");
  });
  it("handles dates and typed amounts", () => {
    expect(addDays("2026-10-03", 60)).toBe("2026-12-02");
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect([isDate("2026-02-30"), isDate("2026-04-30"), isDate("30/04/2026")]).toEqual([false, true, false]);
    expect([parseMoney("1,154,551"), parseMoney("12.50"), parseMoney("12.505"), parseMoney("abc"), parseMoney("")]).toEqual([1154551, 12.5, null, null, null]);
  });
});
