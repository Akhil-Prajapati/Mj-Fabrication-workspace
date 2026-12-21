# MJ Fabrication

[![Website](https://img.shields.io/badge/Live-mjfabrication.in-1558B0?style=flat-square)](https://mjfabrication.in)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=0F172A)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-0F172A?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![GSAP](https://img.shields.io/badge/GSAP-3.15-15803D?style=flat-square)](https://gsap.com/)
[![PHP](https://img.shields.io/badge/PHP-8.x-777BB4?style=flat-square&logo=php&logoColor=white)](https://www.php.net/)
[![MySQL](https://img.shields.io/badge/MySQL-8%20%2F%20MariaDB-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com/)

Full-stack web application, GST billing system, and workshop management portal for **MJ Fabrication** — an industrial & commercial steel fabrication business.

The public website showcases industrial & government sheds, petrol pump canopy shades, car/bike parking shades, farmhouse gazebos & pergolas, municipal & school campus steelwork, MS doors, safety window grills, compound gates, heavy railings, staircases, warehouse storage racks, and custom welded assemblies.

---

## Key Features

### Public Website (`frontend/`)

- **Adaptive Hero Showcase:** 5-slide editorial carousel with per-slide lighting overlays, GSAP `SplitText` typography reveals, unhurried scroll-linked camera depth, and welding sparks canvas.
- **Interactive Three.js PBR 3D Studio:** Real WebGL studio featuring **8 structural models** (_Steel Shed_, _Parking Shade_, _Window Grill_, _Steel Door_, _Railing_, _Staircase_, _Storage Rack_, _Main Gate_) with:
  - `RoomEnvironment` PMREM studio reflections, soft shadows, and damped `OrbitControls`
  - Fully articulated 1.74 m (`5 ft 9 in`) worker mannequin with knee/ankle walk & stair climbing, welding + bouncing 3D sparks, paint brushing, wrenching, and clipboard inspection
  - Grounded workshop props (inverter welding machine + cable, paint buckets & brushes, toolbox, bolt tray, safety cones)
  - **Structure-Only CAD Blueprint Mode** hiding non-structural props and rendering 3D extension lines with crisp measurement labels (`m` / `mm`)
- **Motion & Interactive UI:** Built with GSAP `ScrollTrigger` + Framer Motion (`<MotionConfig reducedMotion="user">`) and customized React Bits–inspired components (`SplitText`, `ShinyText`, `Noise`, `ScrollExpand`, `AccordionGallery`, `ChromaGrid` spotlight wall, `GlareHover`, `TiltedCard`, `ReactBitsDispatchDeck`).
- **Portfolio & Quote Flow:**
  - Filterable gallery with bookmark/save list, undo toast, Grid vs. Spotlight view toggle, and live steel finish preview
  - Interactive drag-and-drop / keyboard **RFQ Scope Builder**
  - Single streamlined **website inquiry form** saving directly to MySQL via `POST /api/enquiries.php`
  - Distinct GSAP-animated **sister-venture** sections across Home, About, and Contact referencing [D & K Scientific](https://dandkscientific.com/)
- **Search & AI Discovery:** Dynamic per-route `<SEO />` metadata, canonical Schema.org JSON-LD `@graph`, `sitemap.xml`, `robots.txt`, pre-rendered fallback HTML, [`llms.txt`](./frontend/public/llms.txt), and [`index.md`](./frontend/public/index.md).

### PHP 8 + MySQL Backend & Admin Portal (`frontend/public/api/` + `/admin`)

Clean, shared-hosting-ready **PHP 8 + PDO MySQL (`utf8mb4`)** API with `HttpOnly` bcrypt session cookies (no third-party marketplace or messaging API bloat):

- **Quotations & GST Billing:** Create Quotations, Tax Invoices, Delivery Challans, and Vendor Bills with Indian FY numbering, server-side `CGST+SGST` vs. `IGST` calculation, 1-click Quote → Invoice/Challan conversion, partial/full payment tracking, and printable A4 GST views.
- **Clients & Payments Ledger:** Client directory, receivables summary, payment receipts, and running debit/credit ledger statements.
- **Vendors & Payables:** Local vendor directory, vendor bills, payouts, and running payable ledger statements.
- **Worker Management:** Worker directory, daily attendance sheet (`Present` / `Half-Day` / `Absent` + overtime hours), advances (`Upad`) / payouts / bonuses / deductions, and monthly net wage calculation.
- **Materials & Stock Management:** Multi-unit raw material tracking, atomic Stock In / Out / Adjust movement log, stock valuation, and low-stock alerts.
- **Website Inquiry Inbox:** Single queue for public website enquiries with status workflow (`new` → `contacted` → `quoted` → `won` / `lost`), follow-up notes, and 1-click jump to create a Quotation.
- **Reports & Settings:** Monthly GST summary (Output GST vs. Vendor ITC), 6-month sales vs. vendor bills chart, CSV exports, company/bank/prefix settings, and admin password management.

---

## Tech Stack

| Layer               | Technologies                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Frontend Core**   | React 18.3, TypeScript 5.5, Vite 5.4, React Router 6, TanStack Query 5, Zustand                                   |
| **UI & Styling**    | Tailwind CSS 3.4, shadcn/ui (Radix UI), Lucide Icons, `Plus Jakarta Sans` + `Inter`                               |
| **3D & Motion**     | Three.js 0.187 (`OrbitControls`, `RoomEnvironment`), GSAP 3.15 (`ScrollTrigger`, `SplitText`), Framer Motion 14.3 |
| **Charts & Forms**  | Recharts, React Hook Form, Zod, Sonner                                                                            |
| **Backend API**     | PHP 8.x (PDO, `password_hash` bcrypt, `HttpOnly` `SameSite=Lax` sessions)                                         |
| **Database**        | MySQL 8 / MariaDB (`utf8mb4`, 12 normalized tables)                                                               |

---

## Repository Structure

```text
Mj-Fabrication-workspace/
├── frontend/                     # React + Vite + TypeScript client + PHP API
│   ├── DESIGN.md                 # Visual design system & color/spacing tokens
│   ├── index.html                # Meta tags, canonical JSON-LD @graph & crawler fallback
│   ├── public/
│   │   ├── api/                  # PHP 8 + MySQL REST endpoints (copied verbatim to dist/api/)
│   │   │   ├── .htaccess         # Security headers & blocks direct config/schema access
│   │   │   ├── config.example.php# Template for DB credentials & MJ_SETUP_TOKEN
│   │   │   ├── schema.sql        # MySQL schema (12 tables)
│   │   │   ├── db.php            # PDO helper, session & server-side GST engine
│   │   │   ├── session.php       # Login, logout, restore, initial setup & password change
│   │   │   ├── company.php       # Company profile, bank details & doc prefixes
│   │   │   ├── enquiries.php     # Public POST + authenticated inbox CRUD
│   │   │   ├── parties.php       # Clients & Vendors CRUD + running ledger
│   │   │   ├── materials.php     # Stock CRUD + atomic In/Out/Adjust movements
│   │   │   ├── finance.php       # Quotations, Invoices, Challans, Vendor Bills & Payments
│   │   │   ├── workers.php       # Workers, attendance, OT & advance/payout ledger
│   │   │   └── reports.php       # Dashboard KPIs, GST summary & CSV export
│   │   ├── assets/hero/          # Optimized hero banner WebP imagery
│   │   ├── images/               # Project, gallery & sister-venture WebP media
│   │   ├── llms.txt & index.md   # AI/LLM discovery summaries
│   │   └── sitemap.xml           # SEO sitemap
│   ├── scripts/                  # Post-build prerendering helpers
│   └── src/
│       ├── api/phpClient.ts      # Typed same-origin fetch client for /api/*.php
│       ├── components/           # Layout, auth, home, about, contact, motion & ui
│       ├── data/companyData.ts   # Verified business data, services, portfolio & FAQs
│       └── pages/                # Public pages & /admin portal modules
├── DEPLOYMENT_GUIDE.md           # Deployment notes
├── ENVIRONMENT_GUIDE.md          # Environment setup notes
├── deploy.sh / setup.sh          # Helper scripts
└── README.md
```

---

## Setup

### 1. Frontend Development

```bash
cd frontend
npm install
npm run dev
```

Vite serves the frontend at `http://localhost:5173`.

| Script                    | Description                                     |
| ------------------------- | ----------------------------------------------- |
| `npm run dev`             | Start Vite development server                   |
| `npm run build`           | Production build + route prerendering (`dist/`) |
| `npm run preview`         | Preview the built site locally                  |
| `npm run lint`            | Run ESLint checks                               |
| `npm run optimize-images` | Batch optimize image assets                     |

### 2. PHP 8 + MySQL Backend Deployment

1. Create a MySQL 8 / MariaDB database (`utf8mb4_unicode_ci`).
2. Import `frontend/public/api/schema.sql` using phpMyAdmin or the `mysql` CLI.
3. On your server, copy `api/config.example.php` to `api/config.php` and fill in your database credentials and a strong `MJ_SETUP_TOKEN`. _(Never commit `config.php` or real credentials to Git.)_
4. Upload the built `frontend/dist/` contents (including `api/`) to your PHP-enabled web host.
5. Open `/admin`, click **First-time setup?**, and create the initial owner account (this endpoint automatically locks itself once an admin user exists).

---

## Website & Sister Venture

- **Website:** [mjfabrication.in](https://mjfabrication.in)
- **Sister Engineering Venture:** [D & K Scientific](https://dandkscientific.com/) — Engineering consultancy & manufacturing firm focused on 2D/3D CAD drafting, CFD/FEA simulation, 5-axis CNC/VMC job work, tool & die design, and sanitary stainless steel equipment.

---

## Security & Contributions

- Never commit `api/config.php`, database dumps, API keys, or real credentials.
- Create feature branches and open Pull Requests for code changes.
- Proprietary repository — © MJ Fabrication. All rights reserved.
