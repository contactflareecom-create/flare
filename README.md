# Flare website: custom CRMs & business apps

A static website (plain HTML, CSS and JS) with no build step. Upload the folder to any static host: Netlify, Vercel, Cloudflare Pages, GitHub Pages or Hostinger.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Main page for businesses in **any** industry: problems, feature explorer, process, comparison, integrations, apps, fit and FAQ |
| `crm-for-manufacturers.html` | **The separate offer for manufacturers.** Point manufacturer ads and outreach here, and general ones to `index.html` |
| `business-apps.html` | The 24–48 hour apps offer |
| `pricing.html` | How pricing works, what changes the price, and a per-user licence calculator. It shows no Flare prices until they are confirmed |
| `custom-crm-vs-off-the-shelf.html` | SEO/AEO article for "custom CRM vs Zoho/Salesforce" searches |
| `crm-glossary.html` | 57 CRM terms with linkable anchors (SEO/AEO) |
| `faq.html` | 19 questions with FAQ structured data |
| `book.html` | 3-step qualification form (the conversion page) |
| `thank-you.html` | Confirmation after the form; embeds a Cal.com/Calendly calendar if one is set in `config.js` (not indexed) |
| `privacy.html` | Privacy notice for the form |
| `robots.txt`, `sitemap.xml`, `llms.txt` | Crawler and AI-assistant files |

## The funnel

Visitor → any page → **"Book a free CRM blueprint call"** (every page) → `book.html` (3 short steps: contact details → business fit → problem) → WhatsApp opens with their answers pre-filled, addressed to your number → `thank-you.html` → you reply to fix a time → call.

If you add a Cal.com or Calendly link to `config.js` later, the thank-you page embeds it and visitors book the time themselves.

Campaign tags (UTMs) are saved on whichever page the visitor lands on. A new visit with `utm_source` replaces the old tags and landing page. With no form endpoint set, the WhatsApp message ends with the source, such as "Found you via: instagram / bio". **The referrer, landing page and `utm_content` (which page or button they clicked) only reach you once a form endpoint is set.**

## Before going live: checklist

1. **Domain.** Done: every page uses `https://flareapps.in`. Set the host to redirect `www.flareapps.in` to `flareapps.in`. If you still control flaremarketing.in, redirect it to flareapps.in too.
2. **Contact and booking.** WhatsApp is set (+91 90357 17893). Still blank in `assets/js/config.js`: email, phone, booking link and form endpoint. Anything blank stays hidden. With no booking link, the form sends the visitor's answers to your WhatsApp and you reply to fix a time.
3. **Form delivery.** Create a free form endpoint (for example Web3Forms or Formspree) and paste its URL (and access key if it needs one) into `config.js`. **Until you do, the form sends answers via WhatsApp or email instead.**
4. **Confirm the claims.** Every promise on the site is listed below. Change any you can't keep.
5. **Privacy notice.** Have someone check `privacy.html` against how you actually handle data. It still names **Flare Marketing** as the business, so confirm the correct legal name.
6. **Social share image.** Done: `assets/img/og.png` (1200×630) is linked from each main page. Replace it if the headline or domain changes.
7. **Search Console and Bing Webmaster Tools.** Verify the domain and submit `sitemap.xml`.
8. **Analytics.** Add GA4 or another tool if you want. The form already pushes a `generate_lead` event to `dataLayer` if Google Tag Manager is installed.

## Promises the site makes (confirm each one)

- Free 30-minute blueprint call; the client keeps a written blueprint either way
- Working CRM prototype on a sample of the client's data within 48 hours of the blueprint call. **The site doesn't say whether the prototype is free. Decide that before adding it**
- Business apps in 24–48 hours of a confirmed brief (as installable web apps)
- Fixed-price quote in writing before the full build starts (or before any work starts, for an app); go-live date in writing
- No per-user licence fees
- Client owns the code and data; care plan is optional
- Changes after launch are covered in the monthly care plan
- Integrations: IndiaMART, TallyPrime, WhatsApp Business Platform, Meta lead ads, Sheets/Excel, Gmail/Outlook, Razorpay
- Security: role-based access, HTTPS, regular backups, audit trail
- Third-party fees, such as WhatsApp message charges, are separate. The pricing FAQ says you can go through them on the blueprint call
- Works for any industry. The homepage describes what a system *can* cover in each one and doesn't claim past clients

## What was deliberately left out

No testimonials, client logos, case studies, project counts or performance statistics. None exist yet, and making them up would hurt trust and break consumer-protection rules. Add real ones as you get them; the first case study belongs on `crm-for-manufacturers.html`.

The main product mock-ups are labelled "Sample data". The small illustrations have made-up details too. The example figures in the pricing calculator are labelled as an example.

## For the developer: deploy from this repo

Plain static files, no build step. `netlify.toml` is included, so connecting the repo is enough:

1. Netlify → **Add new site → Import an existing project → GitHub** → pick this repo. Leave the build command empty; the publish directory is `.` (already set in `netlify.toml`). Every push to `main` then redeploys automatically.
2. Add the custom domain and DNS as in the steps below (skip the drag-and-drop in step 1).
3. **If the domain changes again:** it is hard-coded in canonical tags, Open Graph tags, JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt` and the share image. Replace every `flareapps.in`, then redirect the old domain to the new one.
4. Site settings (WhatsApp number, email, booking link, form endpoint) live in `assets/js/config.js`.
5. `README.md`, `serve.js` and `netlify.toml` are blocked from being served by redirect rules in `netlify.toml`.
6. **The header and footer are repeated in each HTML file** because there is no build step. Change them in every file except `404.html`. `book.html` and `thank-you.html` use a shorter footer, with no booking button in the header.
7. **FAQ answers appear twice:** on the page and in its `FAQPage` JSON-LD. Keep both the same.
8. **Comparison tables turn into cards on phones.** Each `<td>` needs a `data-label` that matches its column heading.

## Going live (Namecheap domain + Netlify hosting)

1. **Rebuild `flare-site-upload` first with the command at the end of this section. The existing folder holds the old design.** Then go to https://app.netlify.com/drop, sign up, and drag that folder onto the page. You get a link like `something.netlify.app`. (A developer using the GitHub repo can skip this step; see above.)
2. In Netlify, open the site → **Domain management** → **Add a domain** → `flareapps.in`. Make **flareapps.in** the primary domain (the pages are set up for it).
3. In Namecheap: **Domain List → Manage** next to flareapps.in. Under **Nameservers**, choose **Namecheap BasicDNS**.
4. **Advanced DNS → Host records:** delete the existing records for `@` and `www` (A records, CNAMEs, URL redirects, parking page), then add:
   - `A Record` · Host `@` · Value `75.2.60.5` · TTL Automatic
   - `CNAME Record` · Host `www` · Value `your-site-name.netlify.app` · TTL Automatic
   - Remove any `AAAA` record for `@`.
5. Back in Netlify → **Domain management → HTTPS → Verify DNS configuration**, then wait for the free SSL certificate (usually within an hour once DNS has updated).
6. Google Search Console → add the domain, verify it with the TXT record it gives you (added in Namecheap Advanced DNS), then submit `https://flareapps.in/sitemap.xml` and use **URL inspection → Request indexing** on the homepage.

**Updating the site later:** edit files in `flare-site`, rebuild the upload folder, then drag it onto **Deploys** in Netlify:
```powershell
$src="C:\Users\jeevan\C-CODE\EXTRA\flare-site"; $dst="C:\Users\jeevan\C-CODE\EXTRA\flare-site-upload"; Remove-Item $dst -Recurse -Force -ErrorAction SilentlyContinue; New-Item -ItemType Directory $dst | Out-Null; Get-ChildItem $src -Force | Where-Object { $_.Name -notin @('README.md','serve.js') } | Copy-Item -Destination $dst -Recurse
```

## Preview locally

```powershell
node serve.js 4400
```
Then open http://localhost:4400
