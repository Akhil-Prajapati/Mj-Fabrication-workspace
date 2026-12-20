import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve(process.cwd(), "dist");
const templatePath = path.join(distDir, "index.html");

if (!fs.existsSync(templatePath)) {
  throw new Error("dist/index.html not found. Run vite build first.");
}

const template = fs.readFileSync(templatePath, "utf8");

const NAV_HTML = `<header>
          <nav aria-label="Primary">
            <a href="/">Home</a>
            <a href="/services">Services</a>
            <a href="/gallery">Our Work</a>
            <a href="/about">About Us</a>
            <a href="/contact">Contact</a>
            <a href="/terms">Terms &amp; Privacy</a>
          </nav>
        </header>`;

const ROUTES = [
  {
    out: "services/index.html",
    canonical: "https://mjfabrication.in/services",
    title: "Steel Fabrication Services | Sheds, Petrol Pump Shades & Racks | MJ Fabrication",
    description:
      "Explore MJ Fabrication services: industrial sheds, petrol pump & EV parking canopies, AMC/GMC & school steelwork, doors, grills, railings, staircases, and warehouse racks across Gujarat.",
    h1: "Industrial & Commercial Steel Fabrication Services",
    body: "From wide-span industrial sheds and cantilevered petrol pump canopy shades to AMC/GMC campus steelwork, MS doors, grills, heavy railings, staircases, and cantilevered warehouse racks — fabricated in Nava Naroda, Ahmedabad with trusted local GIDC partner finishing.",
    schema: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": "https://mjfabrication.in/services#webpage",
      url: "https://mjfabrication.in/services",
      name: "Steel Fabrication Services | MJ Fabrication",
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
      about: { "@id": "https://mjfabrication.in/#business" },
    },
  },
  {
    out: "gallery/index.html",
    canonical: "https://mjfabrication.in/gallery",
    title: "Our Completed Work & 3D Studio | MJ Fabrication",
    description:
      "Browse MJ Fabrication project categories across sheds, petrol pump canopies, campus walkways, staircases, gates, safety doors, and our interactive 3D scale preview.",
    h1: "Our Completed Work & 3D Structure Preview",
    body: "Review steel fabrication categories spanning industrial sheds, commercial canopies, institutional walkway shades, exterior MS staircases, sliding compound gates, and pressed-steel safety doors.",
    schema: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": "https://mjfabrication.in/gallery#webpage",
      url: "https://mjfabrication.in/gallery",
      name: "Our Completed Work | MJ Fabrication",
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
      about: { "@id": "https://mjfabrication.in/#business" },
    },
  },
  {
    out: "about/index.html",
    canonical: "https://mjfabrication.in/about",
    title: "About MJ Fabrication | Est. 2003 in Nava Naroda, Ahmedabad",
    description:
      "Learn about MJ Fabrication, a GST-registered steel fabrication workshop serving Nava Naroda, Ahmedabad, Gandhinagar, and Gujarat since 2003.",
    h1: "20+ Years of Honest, Strong Steelwork",
    body: "Operating since 2003 in Nava Naroda, Ahmedabad, MJ Fabrication delivers right-gauge mild steel fabrication, site measurement, welding, priming, and installation backed by vetted local GIDC vendor partners.",
    schema: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "@id": "https://mjfabrication.in/about#webpage",
      url: "https://mjfabrication.in/about",
      name: "About MJ Fabrication",
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
      about: { "@id": "https://mjfabrication.in/#business" },
    },
  },
  {
    out: "contact/index.html",
    canonical: "https://mjfabrication.in/contact",
    title: "Contact MJ Fabrication | Free Quote in Ahmedabad & Gujarat",
    description:
      "Request a free steel fabrication quote from MJ Fabrication in Nava Naroda, Ahmedabad. Call or WhatsApp +91 97129 29748 or email mjfabworld62@gmail.com.",
    h1: "Contact MJ Fabrication for a Free Quote",
    body: "Share a site photo or rough measurements via WhatsApp (+91 97129 29748), phone, email (mjfabworld62@gmail.com), or our online inquiry form. Open Monday to Sunday, 9:00 AM – 7:00 PM IST.",
    schema: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      "@id": "https://mjfabrication.in/contact#webpage",
      url: "https://mjfabrication.in/contact",
      name: "Contact MJ Fabrication",
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
      about: { "@id": "https://mjfabrication.in/#business" },
    },
  },
  {
    out: "terms/index.html",
    canonical: "https://mjfabrication.in/terms",
    title: "Terms of Service & Privacy Policy | MJ Fabrication",
    description:
      "Terms of service, quotation guidelines, GST billing details, and privacy practices for MJ Fabrication, Nava Naroda, Ahmedabad, Gujarat.",
    h1: "Terms of Service & Privacy Policy",
    body: "Quotation guidelines, materials and partner finishing notes, GST billing (24AFZPP4386C1ZY), and privacy practices for MJ Fabrication inquiries.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": "https://mjfabrication.in/terms#webpage",
      url: "https://mjfabrication.in/terms",
      name: "Terms of Service & Privacy Policy | MJ Fabrication",
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
      about: { "@id": "https://mjfabrication.in/#business" },
    },
  },
  {
    out: "404.html",
    canonical: "https://mjfabrication.in/",
    title: "Page Not Found | MJ Fabrication",
    description: "The requested page could not be found on MJ Fabrication.",
    h1: "Page Not Found",
    body: "The page you are looking for does not exist. Return to the MJ Fabrication homepage or browse our Services, Our Work, About, Contact, and Terms pages.",
    noindex: true,
    schema: null,
  },
];

const escapeHtml = (str) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

for (const route of ROUTES) {
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${route.canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${route.canonical}" />`
  );

  if (route.noindex) {
    html = html.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
      `<meta name="robots" content="noindex, nofollow" />`
    );
  }

  // Replace root pre-rendered fallback with route-specific single <h1> + nav
  const rootReplacement = `<div id="root">
      <div class="sr-only">
        ${NAV_HTML}
        <main>
          <h1>${escapeHtml(route.h1)}</h1>
          <p>${escapeHtml(route.body)}</p>
        </main>
      </div>
    </div>`;
  html = html.replace(/<div id="root">[\s\S]*?<\/div>\s*<script type="module"/, `${rootReplacement}\n    <script type="module"`);

  // Replace route schema script cleanly if specified
  if (route.schema) {
    const schemaTag = `<script type="application/ld+json">${JSON.stringify(route.schema)}</script>`;
    html = html.replace("</head>", `  ${schemaTag}\n  </head>`);
  }

  const h1Matches = html.match(/<h1[\s>]/g) || [];
  if (h1Matches.length !== 1) {
    throw new Error(`Expected exactly 1 <h1> in ${route.out}, found ${h1Matches.length}`);
  }

  const jsonScripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const m of jsonScripts) {
    JSON.parse(m[1]);
  }

  const outPath = path.join(distDir, route.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, "utf8");
  console.log(`Prerendered ${route.out} (1 <h1>, ${jsonScripts.length} valid JSON-LD)`);
}

// Validate homepage as well
const homeH1 = template.match(/<h1[\s>]/g) || [];
if (homeH1.length !== 1) {
  throw new Error(`Expected exactly 1 <h1> in dist/index.html, found ${homeH1.length}`);
}
console.log(`Validated dist/index.html (1 <h1>)`);
