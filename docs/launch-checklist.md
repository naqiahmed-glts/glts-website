# To confirm before launch

## Needs an answer from GLTS

- [ ] **Clients:** permission to publish the 47 names and five logos. Check spelling and current relationships.
- [ ] **Mezan:** its logo is on the old site, but it is not on the client list, so it is not shown.
- [ ] **Photos:** the right to use the six service photos. Some look like stock or manufacturer photos, and the plant maintenance one shows Carrier branding. Originals at 1600 px or wider would look sharper.
- [ ] **Contacts:** the role of +92 21 36610866 and the Doctor Inn office. Neither is published.
- [x] **WhatsApp:** +92 344 2513971, given as the official number on 24 December 2026.
- [ ] **Enquiries:** should they go to both info@ and naqi.ahmed@?
- [ ] **Models:** exact names for Carrier 19XR / XV, 30 GTN, GX, HXC, XW and York YCAL, YCWL, YVAA, YCIV, YK.
- [ ] **MEP scope:** commissioning, electrical and plumbing responsibilities.
- [ ] **Parts:** verified part data and photos. The York 025-52739-000 record is an unpublished draft.
- [ ] **Solar scope:** confirm that GLTS offers everything listed on `/solar-services` (homes, businesses, tube wells, street lights, batteries, net billing paperwork, maintenance), and any licence or registration it needs or can name.
- [ ] **Home page picture:** `public/images/company/rooftop-hvac.jpg` looks like a stock photo. Confirm GLTS has the right to use it. At 1000 pixels wide it is soft on large screens, so replace it with one at least 2560 wide.
- [ ] **Solar project videos:** the reels on `/solar-services` show 0336-1080-642, which is not on the website, and offer a free survey. Confirm both. Get consent from the people and site owners shown, two of whom are clients speaking to the camera. One reel says a job promised in 14 days took 6 and shows a 10/10 rating: keep proof of both.
- [ ] **Solar photos:** the banner on `/solar-services` (`public/images/solar/solar-banner.jpg`) is a stock collage with a faint © mark at its right edge and other companies' brands (D&X, VMAX). Confirm GLTS has the right to use it, or replace it with photos of its own work.
- [ ] **Projects:** approved case studies, if any.

## Needs review by GLTS

- [ ] Service pages and FAQs, by a technical person
- [ ] Solar page: the calculator's assumptions (`src/lib/solar-calc.ts`: 75% performance, 580 W panels, usable battery share, appliance watts) and the net billing answer, against current NEPRA rules
- [ ] The four articles, by a technical person
- [ ] About page, including the "more than 20 years" statement
- [ ] Privacy and terms pages, including how long enquiries are kept

## Technical

- [ ] Vercel plan allows commercial use (Pro)
- [ ] Vercel Firewall rate limit set on `/api/enquiry`
- [ ] Real enquiry emails received in both mailboxes
- [ ] Admin login works on the live site, with a strong password that is used nowhere else
- [ ] `supabase/crm.sql` has been run, and the opening balances are entered
- [ ] `supabase/stock.sql` has been run
- [ ] Every item shown on the website has a checked name, part number and description
- [ ] The CRM data in Supabase is backed up daily
- [ ] GLTS's accountant has checked one GST, one SRB and one cash invoice
- [ ] Enquiries appear in the Supabase `enquiries` table with `email_sent` true
- [ ] Someone at GLTS checks for rows where `email_sent` is false
- [ ] SPF, DKIM and DMARC pass
- [ ] A test message to the WhatsApp link reaches GLTS
- [ ] Redirects tested on the live domain
- [ ] Google Business Profile matches the site's name, address and phone
