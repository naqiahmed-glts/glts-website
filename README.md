# GLTS website

Website for Green Leaf Technical Services: Next.js (App Router), TypeScript and Tailwind CSS.
Pages are prerendered; the catalog pages refresh when stock changes. Only the quote page and the enquiry endpoint run on request. Quote requests are saved in Supabase and emailed. Staff read them at `/admin`, which is not linked from the site and also holds the CRM: clients, quotations, invoices, stock, cash flow, expenses, salaries and accounts. See the [CRM guide](docs/crm-guide.md).

## Run it

Needs Node.js 22, version 22.18 or newer. Vercel uses the same major version, set in `package.json`.

```
npm install
cp .env.example .env.local   # fill in the mail settings
npm run dev                  # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run build` | Checks the catalog data, then builds for production |
| `npm start` | Serves the production build |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm test` | Unit tests: catalog search, catalog rules, enquiry validation, CRM amounts |
| `npm run test:site` | End-to-end checks of the last build: pages, metadata, links, redirects, form delivery to a local test mail server, layout at four widths, accessibility. The browser part needs Chrome. |
| `npm run test:crm` | The CRM in a browser against a temporary local database. Needs Chrome, PostgreSQL and PostgREST; see the top of `scripts/check-crm.mjs`. |

## Where to edit

| Content | File |
|---|---|
| Phone, WhatsApp, emails, address | `src/content/business.ts` |
| Services | `src/content/services.ts` |
| Solar page | `src/content/solar.ts` |
| Clients, logos, sectors | `src/content/clients.ts` |
| Articles | `src/content/articles.ts` |
| Part categories | `src/content/categories.ts` |
| Parts | `src/content/data/products.json`, see [docs/catalog-guide.md](docs/catalog-guide.md) |
| Colours and type | `src/app/globals.css` |

When page text changes, update `CONTENT_UPDATED` in `business.ts`. The sitemap uses it.

## CRM code

| Part | Where |
|---|---|
| Tables, balances and payment limits | `supabase/crm.sql` |
| Stock tables and rules | `supabase/stock.sql` |
| Tax types, rounding, numbering, categories | `src/lib/crm/calc.ts` |
| NTN, STRN and address on printed documents | `src/lib/crm/company.ts` |
| Reads and saves | `src/lib/crm/data.ts`, `src/app/admin/crm-actions.ts` |
| Pages | `src/app/admin/(crm)/`, `src/app/admin/print/` |

## More

- [CRM guide for staff](docs/crm-guide.md)
- [Launch checklist and items to confirm](docs/launch-checklist.md)
- [Deployment and rollback](docs/deployment.md)
- [Redirect map](docs/redirect-map.md)

## Analytics

No analytics provider is installed. `src/lib/analytics.ts` has hooks for `service_rfq_submit`, `product_rfq_submit`, `phone_click`, `email_click`, `whatsapp_click`, `catalog_search` and `product_view`. They do nothing until `window.gtag` exists. If you add a provider, load it only after consent and update the privacy page.
