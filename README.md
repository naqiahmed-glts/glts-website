# GLTS website

Website for Green Leaf Technical Services: Next.js (App Router), TypeScript and Tailwind CSS.
Pages are prerendered. Only the quote page and the enquiry endpoint run on request. Quote requests are saved in Supabase and emailed. Staff read them at `/admin`, which is not linked from the site.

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
| `npm test` | Unit tests: catalog search, catalog rules, enquiry validation |
| `npm run test:site` | End-to-end checks of the last build: pages, metadata, links, redirects, form delivery to a local test mail server, layout at four widths, accessibility. The browser part needs Chrome. |

## Where to edit

| Content | File |
|---|---|
| Phone, WhatsApp, emails, address | `src/content/business.ts` |
| Services | `src/content/services.ts` |
| Clients, logos, sectors | `src/content/clients.ts` |
| Articles | `src/content/articles.ts` |
| Part categories | `src/content/categories.ts` |
| Parts | `src/content/data/products.json`, see [docs/catalog-guide.md](docs/catalog-guide.md) |
| Colours and type | `src/app/globals.css` |

When page text changes, update `CONTENT_UPDATED` in `business.ts`. The sitemap uses it.

## More

- [Launch checklist and items to confirm](docs/launch-checklist.md)
- [Deployment and rollback](docs/deployment.md)
- [Redirect map](docs/redirect-map.md)

## Analytics

No analytics provider is installed. `src/lib/analytics.ts` has hooks for `service_rfq_submit`, `product_rfq_submit`, `phone_click`, `email_click`, `whatsapp_click`, `catalog_search` and `product_view`. They do nothing until `window.gtag` exists. If you add a provider, load it only after consent and update the privacy page.
