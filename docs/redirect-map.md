# Redirect map

All redirects are permanent (308) and set in `next.config.ts`.

| Old address | New address |
|---|---|
| `/index.html` | `/` |
| `/services.html` | `/services` |
| `/products.html` | `/products` |
| `/contacts.html` | `/contact` |
| `/pricing.html` | `/request-quote` |
| `www.glts.com.pk/*` | `https://glts.com.pk/*`, going straight to the final page |

The old site linked to `/solar.html`, but that page already returned 404 on 24 December 2026, so it has no redirect. Solar is not among the services in the brief.

HTTP to HTTPS is handled by Vercel. Before launch, export the indexed URLs from Search Console and add any that are missing here.
