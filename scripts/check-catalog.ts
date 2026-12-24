// Runs before every build: fails if products.json has errors or missing image files.
import { existsSync, readFileSync } from "node:fs";
import { categories } from "../src/content/categories.ts";
import { validateCatalog, type Product } from "../src/lib/catalog-validate.ts";

const products: Product[] = JSON.parse(readFileSync("src/content/data/products.json", "utf8"));
const errors = validateCatalog(products, categories.map((c) => c.slug), (path) => existsSync(`public${path}`));

if (errors.length) {
  console.error(`Catalog check failed:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
const published = products.filter((p) => p.status === "published").length;
console.log(`Catalog check passed: ${published} published, ${products.length - published} draft.`);
