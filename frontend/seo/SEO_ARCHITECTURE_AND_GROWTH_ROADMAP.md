# MJ Fabrication — SEO Architecture, Local SEO, Authority & Monitoring Plan

---

## 1. Current Audit Highlights (What Was Fixed vs Flagged)

### Critical Issues Resolved in Code
1. **Missing Apache SPA Fallback (`frontend/public/.htaccess`):** Hostinger serves static files via Apache; previously, direct visits/crawls to `/services`, `/gallery`, `/about`, or `/contact` returned hard `404` errors (pointing to a nonexistent `/404.html`). Added `RewriteRule . /index.html [L]` while keeping static files, `/assets/`, `/robots.txt`, `/sitemap.xml`, and `/manifest.json` served cleanly.
2. **Duplicate / Conflicting JSON-LD & Unverified Claims:** Removed duplicate `LocalBusiness` blocks between `index.html`, `Index.tsx`, and `Contact.tsx`. Unified around one canonical `@id: "https://mjfabrication.in/#business"` graph, removed unverified placeholder `sameAs` social URLs, and aligned business typing to `LocalBusiness` rather than forcing `"ManufacturingBusiness"` without owner verification.
3. **Oversized Titles & Meta Descriptions:** Shortened all 5 public route titles to `55–60` characters and descriptions to `145–160` characters for clean SERP rendering without truncation.
4. **Missing `noindex` on Admin & 404:** Upgraded `SEO.tsx` with `noIndex` (and proper restore on SPA navigation back to public pages); applied to `AdminLogin.tsx` and `NotFound.tsx`.
5. **Broken `robots.txt` Directives:** Removed ignored Googlebot `Crawl-delay: 1` and Yandex-only `Host:`, added `Disallow: /admin` alongside `/admin/`.
6. **Stale `sitemap.xml` Images:** Replaced broken legacy `/images/staircase-railing.webp` reference and expanded `<image:image>` coverage to approved `/assets/` showcase photos.
7. **Service Deep-Linking:** Added `id={service.id}` anchors on `Services.tsx` and updated `Footer.tsx` to link directly to exact services instead of repeating generic `/services` links.
8. **Missing Conversion Tracking:** Created `frontend/src/lib/analytics.ts` (GA4/`dataLayer`-ready, safely inactive until `VITE_GA_MEASUREMENT_ID` is supplied) wired to phone, WhatsApp, email, directions, contact form, RFQ builder, and saved-gallery shares — plus SPA `page_view` route tracking.

### Remaining Infrastructure / Manual Flags
- **Misplaced `frontend/src/vercel.json`:** Sits inside `src/` and specifies `distDir: "build"` instead of `"dist"`. Since production deploys to Hostinger Apache per `DEPLOYMENT_GUIDE.md`, remove or relocate only if Vercel preview hosting is ever adopted.
- **SPA Pre-Rendering / Static HTML (Phase 2 Upgrade):** React Vite renders client-side (`<div id="root"></div>`). Googlebot executes JS reliably, but Bing/social previews/faster indexing benefit enormously from build-time pre-rendering (`vite-react-ssg` or `prerender`) for the 5–12 public routes once dedicated service/guide pages are added.
- **Image Format Bonus:** All active photos are already optimized WebP (`60–200 KB`). Maintain `alt` accuracy when queued `PENDING_GENERATION_PROMPTS.md` replacements arrive.

---

## 2. Scalable Long-Term URL Architecture (Phase 2 Expansion)

Add pages **only when backed by genuine original content, specs, and approved photography** — zero duplicate city pages!

```text
/                                   # Brand & Ahmedabad steel fabrication hub (LIVE)
/services                           # Complete 8-service overview w/ anchors (LIVE)
  /services/industrial-sheds        # Dedicated factory/govt shed guide & specs (Phase 2)
  /services/canopies-parking-shades # Petrol pump & parking canopy specs/drainage (Phase 2)
  /services/farmhouse-gazebos       # Gazebo & pergola steel design guide (Phase 2)
  /services/civic-school-steelwork  # AMC, GMC & campus package scope guide (Phase 2)
  /services/doors-windows-grills    # Full-building doors, window grills & gates (Phase 2)
  /services/railings-staircases     # MS vs SS balcony/corridor/stair guide (Phase 2)
  /services/warehouse-racks         # Pallet & cantilever rack sizing guide (Phase 2)
/gallery                            # Completed projects portfolio + 3D studio (LIVE)
/guides                             # Educational buyer hub (Phase 3)
  /guides/verify-ms-pipe-gauge      # How buyers check wall thickness & weight
  /guides/ms-vs-ss-vs-powder-coat   # Monsoon rust protection in Gujarat
  /guides/polycarbonate-vs-metal    # Choosing roofing for parking & canopies
/about                              # Workshop history (est. 2003), partner model (LIVE)
/contact                            # Quote form, NAP, hours, map & GST (LIVE)
```

---

## 3. Local SEO & Google Business Profile (GBP) Playbook

**Consistency Rule (NAP):** Use this exact string everywhere:
- **Name:** `MJ Fabrication`
- **Address:** `31, Maheshwari Park Society, Amarpark RCC Road, Vasant Vihar 2, Nava Naroda, Ahmedabad, Gujarat 382330`
- **Phone:** `+91 97129 29748`
- **Website:** `https://mjfabrication.in/`
- **Hours:** `Mon–Sun: 9:00 AM – 7:00 PM`

### GBP Optimization Checklist
1. Claim/verify the single workshop profile in Nava Naroda — **never create fake listings in Gandhinagar, Vatva, or Gift City**. Instead, set **Service Areas** cleanly: Ahmedabad, Gandhinagar, GIFT City, Naroda GIDC, Odhav GIDC, Vatva GIDC, Kathwada GIDC, Nikol, Sanand, Changodar, Vadodara, Rajkot, Surat, Mehsana.
2. Primary Category: Confirm best verified fit (`Steel fabricator` or `Metal fabricator`). Secondary categories: `Welding supply store` *(only if supplying materials separately)*, `Fence contractor` / `Railing contractor` *(only options accurately offered in GBP list)*.
3. Upload approved high-resolution photos from `frontend/public/assets/` plus **real smartphone jobsite photos** (real authentic photos outperform renders in Google Maps!).
4. List all 8 services cleanly under GBP Services with plain-language descriptions and honest turnaround times.
5. Collect genuine reviews: after completing each site fitting, send clients a direct WhatsApp message with the official GBP review link (zero incentives, zero fake reviews).
6. Mirror identical NAP on legitimate Indian directories: **JustDial**, **IndiaMART**, **Sulekha**, **TradeIndia**, and local Ahmedabad GIDC chambers/trade listings.

---

## 4. Authority & Genuine Content Backlog

Prioritize practical guides buyers in Ahmedabad/Gandhinagar actually search before calling:
1. *How to Check MS Pipe Gauge & Weight Before Fabrication Work* (builds instant trust).
2. *Red-Oxide Primer vs Epoxy vs Oven Powder Coating for Gujarat Monsoons.*
3. *Polycarbonate vs Color-Coated Sheet for Parking & Walkway Shades.*
4. *MS vs SS 202 vs SS 304 Railings: Practical Guide for Builders & Homes.*
5. *Petrol Pump Canopy & Wide-Span Shade Site Preparation Checklist.*
6. *Real Project Walkthroughs:* Document 1 real completed Ahmedabad/Gandhinagar project per month (problem → site size → material gauge → finish → final photos).

---

## 5. GA4, Search Console & Monthly Monitoring Setup

### Activating Conversion Tracking (Zero Code Edits Required)
Set your real Measurement ID in Hostinger build env / `.env.production`:
```bash
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```
Tracked events automatically emitted by `frontend/src/lib/analytics.ts`:
- `page_view` (SPA route changes)
- `click_whatsapp` (tagged with `source`: `header`, `hero`, `chat_widget`, `footer`, `contact_info`, `contact_form`, `services_cta`, `gallery_saved`, `rfq_builder`)
- `click_phone` (tagged with `source`)
- `click_email` (tagged with `source`)
- `click_directions` (`location_section`)
- `form_submit_inquiry` (`project_type`, `contact_method`, `budget_range`, `backend_saved`)
- `rfq_list_send` (`item_count`)
- `gallery_saved_share` (`item_count`)

### Google Search Console Onboarding
1. Verify `mjfabrication.in` via DNS TXT record (covers `http/https`, `www/non-www`).
2. Submit `https://mjfabrication.in/sitemap.xml`.
3. Inspect each of the 5 core URLs (`/`, `/services`, `/gallery`, `/about`, `/contact`) via URL Inspection → confirm rendered HTML, canonical, and zero soft-404s.
4. Record **Day-0 Baseline** before publishing future pages.

### Monthly SEO Report Template (Never Claim Gains Without Evidence)
| Metric | Baseline | Month N | Δ | Source |
|---|---|---|---|---|
| Total Impressions | *TBD* | | | Search Console |
| Total Clicks | *TBD* | | | Search Console |
| Average CTR | *TBD* | | | Search Console |
| Average Position | *TBD* | | | Search Console |
| Indexed Pages (target: 5/5 initially) | *TBD* | | | Search Console |
| Top Queries (Ahmedabad / Gandhinagar / Gujarat) | *TBD* | | | Search Console |
| Organic Sessions | *TBD* | | | GA4 |
| `click_whatsapp` + `click_phone` + `form_submit_inquiry` | *TBD* | | | GA4 |
| Lead Conversion Rate (`enquiries / organic sessions`) | *TBD* | | | GA4 |
| GBP Calls / Direction Requests / New Genuine Reviews | *TBD* | | | GBP Insights |

---

## 6. Six-Lens Quality Control Review Notes
*(Performed sequentially by the same agent across six distinct review checklists — not six separate subagents.)*

1. **SEO Strategy Auditor:** Single brand hub `/` + 4 clean distinct purpose pages; zero city doorway pages; scalable Phase 2/3 roadmap documented.
2. **Keyword Research Auditor:** Geographic ordering respected (Ahmedabad → Gandhinagar → Gujarat); anti-cannibalization ownership enforced; zero fabricated volumes/difficulty scores.
3. **Content Accuracy Auditor:** Verified strictly against `companyData.ts` & `DESIGN.md`; removed unverified `sameAs` placeholders and `"ManufacturingBusiness"` typing; flagged open owner items (`1,500+`, reviews, export markets).
4. **Technical SEO Auditor:** Fixed critical Hostinger Apache SPA fallback `.htaccess`, cleaned `robots.txt`, updated `sitemap.xml` images, added `noIndex` for `/admin` & `404`, unified JSON-LD `@id` graph, added `BreadcrumbList` + `OfferCatalog`.
5. **Local SEO Auditor:** Consistent single-workshop Nava Naroda NAP across schema, contact, footer, and GBP checklist; zero fake locations.
6. **UX & Conversion Auditor:** Added recovery navigation + phone/WhatsApp links on `404`, deep-linked footer service anchors, non-invasive event tracking on every CTA/form without redesigning UI or harming performance.
