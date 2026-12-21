# MJ Fabrication

[![Website](https://img.shields.io/badge/Live-mjfabrication.in-1558B0?style=flat-square)](https://mjfabrication.in)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=0F172A)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-0F172A?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![GSAP](https://img.shields.io/badge/GSAP-3.15-15803D?style=flat-square)](https://gsap.com/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-17-EA6A1A?style=flat-square)](https://openjdk.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-336791?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

Full-stack web application and GST billing platform for **MJ Fabrication** — an industrial & commercial steel fabrication workshop established in **2003** in **Nava Naroda, Ahmedabad, Gujarat, India**.

MJ Fabrication builds industrial & government sheds, petrol pump canopy shades, car/bike parking shades, farmhouse gazebos & pergolas, AMC/GMC municipal & school campus steelwork, MS doors, safety window grills, compound gates, heavy railings, staircases, warehouse storage racks, and custom welded assemblies across **Ahmedabad, Gandhinagar, GIFT City, and Gujarat**.

---

## Key Features

### Public Website (`frontend/`)
- **Adaptive Hero Showcase:** 5-slide editorial carousel with per-slide lighting overlays, GSAP `SplitText` typography reveals, unhurried scroll-linked camera depth, and welding sparks canvas.
- **Interactive Three.js PBR 3D Studio:** Real WebGL studio featuring **8 structural models** (*Steel Shed*, *Parking Shade*, *Window Grill*, *Steel Door*, *Railing*, *Staircase*, *Storage Rack*, *Main Gate*) with:
  - `RoomEnvironment` PMREM studio reflections, soft shadows, and damped `OrbitControls`
  - Fully articulated 1.74 m (`5 ft 9 in`) worker mannequin with knee/ankle walk & stair climbing, welding + bouncing 3D sparks, paint brushing, wrenching, and clipboard inspection
  - Grounded workshop props (inverter welding machine + cable, paint buckets & brushes, toolbox, bolt tray, safety cones)
  - **Structure-Only CAD Blueprint Mode** hiding non-structural props and rendering 3D extension lines with crisp measurement labels (`m` / `mm`)
- **Motion & Interactive UI:** Built with GSAP `ScrollTrigger` + Framer Motion (`<MotionConfig reducedMotion="user">`) and customized React Bits–inspired components (`SplitText`, `ShinyText`, `Noise`, `ScrollExpand`, `AccordionGallery`, `ChromaGrid` spotlight wall, `GlareHover`, `TiltedCard`, `ReactBitsDispatchDeck`).
- **Portfolio & Quote Flow:**
  - Filterable gallery with bookmark/save-to-WhatsApp list, undo toast, Grid vs. Spotlight view toggle, and live steel finish preview
  - Interactive drag-and-drop / keyboard **RFQ Scope Builder** sending structured item lists directly to WhatsApp or the Contact form
  - Distinct GSAP-animated **sister-venture** sections across Home, About, and Contact referencing [D & K Scientific](https://dandkscientific.com/)
- **Local & AI Search Optimization:** Dynamic per-route `<SEO />` metadata, canonical Schema.org JSON-LD `@graph`, `sitemap.xml`, `robots.txt`, pre-rendered fallback HTML, [`llms.txt`](./frontend/public/llms.txt), and [`index.md`](./frontend/public/index.md).

### Admin & GST Billing System (`backend/` + `/admin`)
- **REST API** built with Spring Boot 3.2.5, Spring Data JPA (Hibernate), PostgreSQL, JWT authentication (`jjwt`), Bean Validation, ModelMapper, and Swagger/OpenAPI (`springdoc`).
- **Admin Dashboard** supporting customer records, inventory, GST invoice generation, printable PDF invoices (`@react-pdf/renderer`), sales/GST charts (`recharts`), and inquiry tracking.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend Core** | React 18.3, TypeScript 5.5, Vite 5.4, React Router 6, TanStack Query 5, Zustand |
| **UI & Styling** | Tailwind CSS 3.4, shadcn/ui (Radix UI), Lucide Icons, `Plus Jakarta Sans` + `Inter` |
| **3D & Motion** | Three.js 0.187 (`OrbitControls`, `RoomEnvironment`), GSAP 3.15 (`ScrollTrigger`, `SplitText`), Framer Motion 14.3 |
| **Forms & Data** | React Hook Form, Zod, Ky, Recharts, `@react-pdf/renderer`, Sonner |
| **Backend Core** | Java 17, Spring Boot 3.2.5, Spring Security + JWT (`jjwt 0.12.3`), Spring Data JPA |
| **Database & Docs** | PostgreSQL, ModelMapper 3.1, Lombok, Springdoc OpenAPI 2.5 |

---

## Repository Structure

```text
Mj-Fabrication-workspace/
├── frontend/                     # React + Vite + TypeScript client
│   ├── DESIGN.md                 # Visual design system & color/spacing tokens
│   ├── index.html                # Meta tags, canonical JSON-LD @graph & crawler fallback
│   ├── public/
│   │   ├── assets/hero/          # Optimized hero banner WebP imagery
│   │   ├── images/               # Project, gallery & sister-venture WebP media
│   │   ├── llms.txt & index.md   # AI/LLM discovery summaries
│   │   └── sitemap.xml           # SEO sitemap
│   ├── scripts/                  # Post-build prerendering helpers
│   └── src/
│       ├── api/                  # HTTP fetcher & API helpers
│       ├── components/
│       │   ├── about/            # About page sections (incl. GSAP SisterAboutStory)
│       │   ├── contact/          # Contact hero, form, routing & info
│       │   ├── home/             # Hero, stories, services, gallery, reviews & spotlight
│       │   ├── invoices/         # GST invoice form & PDF print documents
│       │   ├── motion/           # Three.js 3D Studio, motion primitives & dispatch deck
│       │   ├── reactbits/        # Customized React Bits TS+TW components
│       │   └── ui/               # shadcn/ui primitives
│       ├── data/companyData.ts   # Verified business data, services, portfolio & FAQs
│       └── pages/                # Public pages & /admin GST dashboard
├── backend/                      # Spring Boot 3.2.5 + PostgreSQL REST API
│   ├── pom.xml                   # Maven configuration
│   ├── railway.json              # Railway deployment config
│   ├── sql/                      # SQL scripts
│   └── src/                      # entity, repository, dto, service, controller, config
├── DEPLOYMENT_GUIDE.md           # Full deployment instructions
├── ENVIRONMENT_GUIDE.md          # Local/production environment setup
├── JWT_FIX_GUIDE.md              # JWT configuration & troubleshooting
├── RAILWAY_DEPLOY.md             # Railway backend deployment notes
├── deploy.sh / setup.sh          # Helper scripts
└── README.md
```

---

## Local Development

### Prerequisites
- **Node.js 18+** and `npm`
- **Java 17+**, **Maven**, and **PostgreSQL** *(required only for backend / `/admin` APIs)*

### 1. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Vite serves the frontend at `http://localhost:5173`.

| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Production build + route prerendering (`dist/`) |
| `npm run preview` | Preview the built site locally |
| `npm run lint` | Run ESLint checks |
| `npm run optimize-images` | Batch optimize image assets |

### 2. Backend Setup

1. Create a local PostgreSQL database.
2. Configure your local DB credentials and JWT settings in `backend/src/main/resources/application-dev.properties` *(never commit real secrets or production profiles)*.
3. Start the Spring Boot API:

```bash
cd backend
./mvnw spring-boot:run
```

Or use `mvn spring-boot:run` with `SPRING_PROFILES_ACTIVE=dev`. Once running, Swagger UI is available via Springdoc OpenAPI.

---

## Documentation

- [Design System (`frontend/DESIGN.md`)](./frontend/DESIGN.md)
- [Backend Notes (`backend/README.md`)](./backend/README.md)
- [Deployment Guide](./DEPLOYMENT_GUIDE.md)
- [Environment Guide](./ENVIRONMENT_GUIDE.md)
- [Railway Deployment](./RAILWAY_DEPLOY.md)
- [JWT Configuration Guide](./JWT_FIX_GUIDE.md)

---

## Business & Contact

- **MJ Fabrication** *(Est. 2003 · GSTIN: `24AFZPP4386C1ZY`)*
- **Website:** [mjfabrication.in](https://mjfabrication.in)
- **Workshop:** 31, Maheshwari Park Society, Amarpark RCC Road, Vasant Vihar 2, Nava Naroda, Ahmedabad, Gujarat 382330, India
- **Phone / WhatsApp:** [+91 97129 29748](tel:+919712929748)
- **Email:** [mjfabworld62@gmail.com](mailto:mjfabworld62@gmail.com)
- **Hours:** Monday – Sunday, 9:00 AM – 7:00 PM IST

### Sister Engineering Venture
- **[D & K Scientific](https://dandkscientific.com/)** *(Est. 2022, Nava Naroda, Ahmedabad 382330)* — Separate engineering consultancy & export firm offering 2D/3D CAD drafting (ASME/ANSI), CFD fluid simulation, FEA structural analysis, 5-axis CNC/VMC job work, tool & die design, and sanitary dairy, food & pharma stainless steel equipment.

---

## Security & Contributions

- Keep all environment secrets, passwords, and production profile files (`application-prod.*`) out of version control.
- Create feature branches and open Pull Requests for code changes.
- Proprietary repository — © MJ Fabrication. All rights reserved.
