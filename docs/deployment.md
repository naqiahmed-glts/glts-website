# Deployment and rollback (Vercel)

Found on 24 December 2026: the live site is static hosting on Hostinger, and the domain's email runs on Titan (MX `mx1.titan.email`, `mx2.titan.email`). Only the website moves to Vercel. Email stays on Titan.

## Set up the project

1. Use a Vercel plan that allows commercial use. The free Hobby plan is for personal, non-commercial sites only.
2. Push the code to GitHub and import the repository in Vercel. It detects Next.js; keep the default build settings. The Node.js version comes from `package.json`.
3. Under Settings > Environment Variables, add the variables below.
4. Under Settings > Deployment Protection, check that preview deployments need a login.
5. Under Firewall, add a rate limit rule: path `/api/enquiry`, method POST, counted by IP, 5 requests per 10 minutes, action 429. Add a second one for `/admin/login`, with the same settings. The limit inside the app is only a backup, because Vercel can run several copies of the function.

| Variable | Production | Preview |
|---|---|---|
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `ENQUIRY_FROM` | Real values; mark the password as sensitive | Same, or a test mailbox |
| `ENQUIRY_TO` | Empty, to use both GLTS addresses | A test mailbox |
| `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Real values; mark the key as sensitive | A separate test project, or leave empty |
| `GROQ_API_KEY` | Key for the CRM assistant; mark it as sensitive | Leave empty |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Real values, password of 12 characters or more; mark it as sensitive | Different values, or leave empty |
| `CATALOG_PREVIEW` | Do not set | `true` to review draft parts |

Before the first deployment, run `supabase/enquiries.sql`, `supabase/crm.sql` and `supabase/stock.sql`, in that order and once each, in the Supabase SQL Editor. Each enquiry is saved in the `enquiries` table, then emailed. If the email fails, the visitor still sees success because the enquiry is saved, so check now and then for rows where `email_sent` is false.

Use SMTP port 465 or 587. Vercel blocks port 25. After changing a variable, redeploy.

## Before the domain moves

Merging to `main` publishes to the project's production `vercel.app` address, which may be public. Work on a branch and review its preview address until GLTS approves the content. All `vercel.app` addresses send `noindex`, but that does not make them private.

1. On the preview, send one service, one parts and one project enquiry. Confirm they arrive, check the spam folder, and check that Reply goes to the visitor.
2. In the received message headers, confirm that SPF, DKIM and DMARC pass.
3. Get GLTS's written approval for the content, images, client names and the DNS change.

## Production

1. Download a full backup of the current site and record all DNS records.
2. Merge to `main` and wait for the production deployment.
3. In Vercel, under Settings > Domains, add `glts.com.pk` and `www.glts.com.pk`. Connect both to production, and do not set a redirect there: the site redirects `www` itself.
4. At the current DNS provider, change only the website records to the values Vercel shows: the `A` record for `glts.com.pk` and the `CNAME` for `www`. Remove old `A` or `AAAA` records for those two names.
5. Do not change the nameservers, `MX` or `TXT` records, or email can stop.
6. Test `https://glts.com.pk`, `http://`, `www.` and every row of the redirect map. Send a real enquiry.
7. Submit `https://glts.com.pk/sitemap.xml` in Search Console. Check pages with the Rich Results Test.

## Rollback

- **Bad release:** in Vercel, open Deployments and use Instant Rollback to the previous one.
- **Back to the old site:** restore the recorded `A` and `CNAME` records. Keep the Hostinger hosting until the new site has been stable for some weeks.

Do not touch the mail records. Browsers remember permanent redirects, so test them before the domain moves.
