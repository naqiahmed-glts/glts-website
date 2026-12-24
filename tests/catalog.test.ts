import { describe, expect, it } from "vitest";
import data from "../src/content/data/products.json";
import { searchCatalog, type CatalogItem } from "../src/lib/catalog-search";
import { normalizePart, validateCatalog, type Product } from "../src/lib/catalog-validate";

const cats = ["temperature-sensors", "control-boards"];
const york = data[0] as Product;
const item = (o: Partial<CatalogItem>): CatalogItem => ({
  id: "x", slug: "x", name: "X", brand: "York", partNumber: "1", category: "temperature-sensors",
  shortDescription: "", availability: "enquiry", equipment: [], aliases: [], image: null, ...o,
});
const items = [
  item({ id: "long", name: "A board", partNumber: "025-52739-0001", category: "control-boards", brand: "Carrier", availability: "confirmed" }),
  item({ id: "york", name: york.name, partNumber: york.partNumber, aliases: york.aliases, equipment: ["YCAL"] }),
  item({ id: "alias", name: "Alias holder", partNumber: "ZZ-9", aliases: ["ABC 123"] }),
];
const ids = (q: string, f = {}) => searchCatalog(items, q, f).map((i) => i.id);

describe("catalog search", () => {
  it("normalizes part numbers", () => expect(normalizePart(" 025-52739 000 ")).toBe("02552739000"));
  it.each(["025-52739-000", "02552739000", "025 52739 000"])("puts the exact part first for %s", (q) =>
    expect(ids(q)).toEqual(["york", "long"]));
  it("matches aliases", () => expect(ids("abc-123")).toEqual(["alias"]));
  it("matches brand, title words and series", () => {
    expect(ids("york liquid sensor")).toEqual(["york"]);
    expect(ids("ycal")).toEqual(["york"]);
  });
  it("matches a brand together with a compact part number", () => expect(ids("york 02552739000")).toEqual(["york"]));
  it("returns nothing for unknown parts", () => expect(ids("999-00000-999")).toEqual([]));
  it("applies filters", () => {
    expect(ids("", { category: "control-boards" })).toEqual(["long"]);
    expect(ids("", { series: "YCAL" })).toEqual(["york"]);
    expect(ids("025", { brand: "York" })).toEqual(["york"]);
    expect(ids("", { availability: "confirmed" })).toEqual(["long"]);
  });
});

describe("catalog validation", () => {
  const image = { src: "/images/products/a.png", alt: "Sensor", width: 10, height: 10 };
  const good: Product = { ...york, status: "published", verifiedOn: "2026-12-24", images: [image] };
  it("accepts a verified record", () => expect(validateCatalog([good], cats)).toEqual([]));
  it("keeps the unverified York item as a draft", () => expect(york.status).toBe("draft"));
  it("blocks publishing without verification or image", () => {
    const errors = validateCatalog([{ ...york, status: "published" }], cats).join("\n");
    expect(errors).toMatch(/verifiedOn/);
    expect(errors).toMatch(/at least one image/);
  });
  it("flags duplicate part numbers written differently", () =>
    expect(validateCatalog([good, { ...good, id: "b", slug: "b", partNumber: "02552739000" }], cats).join()).toMatch(/duplicate part number/));
  it("flags missing files, categories and part numbers", () => {
    expect(validateCatalog([good], cats, () => false).join()).toMatch(/image file not found/);
    expect(validateCatalog([{ ...good, category: "nope" }], cats).join()).toMatch(/unknown category/);
    expect(validateCatalog([{ ...good, partNumber: "" }], cats).join()).toMatch(/"partNumber" is missing/);
  });
});
