import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve(process.cwd(), "dist");
const templatePath = path.join(distDir, "index.html");

if (!fs.existsSync(templatePath)) {
  throw new Error("dist/index.html not found. Run vite build first.");
}

const template = fs.readFileSync(templatePath, "utf8");

const NAV_HTML = `<header class="mj-static-header">
          <a href="/" class="mj-static-brand">MJ <span>FABRICATION</span></a>
          <nav aria-label="Primary" class="mj-static-nav">
            <a href="/services">Services</a>
            <a href="/houston-texas-steel-fabrication">Houston, TX</a>
            <a href="/dallas-fort-worth-steel-fabrication">Dallas–Fort Worth, TX</a>
            <a href="/india">India</a>
            <a href="/india/ahmedabad">Ahmedabad</a>
            <a href="/usa">USA Export</a>
            <a href="/gallery">Our Work</a>
            <a href="/blog">Blog</a>
            <a href="/about">About Us</a>
            <a href="/contact">Contact</a>
          </nav>
        </header>`;

const ROUTES = [
  {
    out: "houston-texas-steel-fabrication/index.html",
    canonical: "https://mjfabrication.in/houston-texas-steel-fabrication/",
    title: "Steel Fabrication for Houston, TX | MJ Fabrication",
    description:
      "Custom steel components, metal buildings and weldments for Houston B2B buyers. CAD by D&K Scientific; manufactured in Ahmedabad, India.",
    ogImage: "https://mjfabrication.in/assets/hero/mj-houston-industrial.webp",
    h1: "Custom Steel Fabrication for Houston, Texas Projects",
    body: "Serving industrial, warehouse, commercial, and equipment buyers across Greater Houston through our two-company workflow: engineering design and CAD by D&K Scientific, steel fabrication and finishing by MJ Fabrication in Ahmedabad, Gujarat, India (founded 2003). We do not operate a Houston office, warehouse, or local erection crew — quotes and scope coordination are handled directly with your team and local US engineer or contractor.",
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://mjfabrication.in/" },
          { "@type": "ListItem", position: 2, name: "Services", item: "https://mjfabrication.in/services/" },
          {
            "@type": "ListItem",
            position: 3,
            name: "Houston, Texas Steel Fabrication",
            item: "https://mjfabrication.in/houston-texas-steel-fabrication/",
          },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": "https://mjfabrication.in/houston-texas-steel-fabrication/#service",
        name: "Custom Steel Fabrication for Houston, Texas Buyers",
        serviceType: "Steel Fabrication & Structural Steel Components",
        provider: { "@id": "https://mjfabrication.in/#business" },
        areaServed: [
          {
            "@type": "City",
            name: "Houston",
            containedInPlace: {
              "@type": "State",
              name: "Texas",
              containedInPlace: { "@type": "Country", name: "United States" },
            },
          },
          {
            "@type": "State",
            name: "Texas",
            containedInPlace: { "@type": "Country", name: "United States" },
          },
        ],
        description:
          "Custom structural steel components, industrial sheds, metal building framing, storage racks, canopies, and weldments engineered in CAD by D&K Scientific and manufactured in India by MJ Fabrication for Houston, Texas B2B buyers.",
        url: "https://mjfabrication.in/houston-texas-steel-fabrication/",
      },
    ],
  },
  {
    out: "dallas-fort-worth-steel-fabrication/index.html",
    canonical: "https://mjfabrication.in/dallas-fort-worth-steel-fabrication/",
    title: "Steel Fabrication for Dallas–Fort Worth | MJ Fabrication",
    description:
      "Commercial steelwork, metal building components and custom weldments for Dallas–Fort Worth buyers. CAD support by D&K Scientific; made in India.",
    ogImage: "https://mjfabrication.in/assets/hero/mj-dfw-commercial.webp",
    h1: "Structural Steel & Commercial Fabrication for Dallas–Fort Worth",
    body: "Supporting commercial contractors, warehouse operators, and OEM buyers across Dallas, Fort Worth, Arlington, and Irving — designed in CAD by D&K Scientific and manufactured in India by MJ Fabrication in Ahmedabad, Gujarat (est. 2003). We do not maintain a DFW office, warehouse, or local installation crew. Send your project drawings to evaluate offshore fabrication from India.",
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://mjfabrication.in/" },
          { "@type": "ListItem", position: 2, name: "Services", item: "https://mjfabrication.in/services/" },
          {
            "@type": "ListItem",
            position: 3,
            name: "Dallas–Fort Worth Steel Fabrication",
            item: "https://mjfabrication.in/dallas-fort-worth-steel-fabrication/",
          },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": "https://mjfabrication.in/dallas-fort-worth-steel-fabrication/#service",
        name: "Structural Steel & Commercial Fabrication for Dallas–Fort Worth",
        serviceType: "Commercial Steel Fabrication & Metal Building Components",
        provider: { "@id": "https://mjfabrication.in/#business" },
        areaServed: [
          {
            "@type": "City",
            name: "Dallas",
            containedInPlace: {
              "@type": "State",
              name: "Texas",
              containedInPlace: { "@type": "Country", name: "United States" },
            },
          },
          {
            "@type": "City",
            name: "Fort Worth",
            containedInPlace: {
              "@type": "State",
              name: "Texas",
              containedInPlace: { "@type": "Country", name: "United States" },
            },
          },
          {
            "@type": "State",
            name: "Texas",
            containedInPlace: { "@type": "Country", name: "United States" },
          },
        ],
        description:
          "Commercial steel canopies, metal building frames, warehouse storage racks, gates, railings, and custom steelwork designed in CAD by D&K Scientific and manufactured in India by MJ Fabrication for Dallas–Fort Worth, Texas buyers.",
        url: "https://mjfabrication.in/dallas-fort-worth-steel-fabrication/",
      },
    ],
  },
  {
    out: "services/index.html",
    canonical: "https://mjfabrication.in/services/",
    title: "Steel Fabrication Services | MJ Fabrication",
    description:
      "Industrial sheds, metal buildings, canopies, racks, railings, doors and custom weldments. CAD support by D&K Scientific; made in Ahmedabad, India.",
    h1: "Industrial & Commercial Steel Fabrication Services",
    body: "From wide-span industrial sheds and metal building frames to commercial canopies, warehouse storage racks, railings, staircases, doors, gates, and custom weldments — engineered in CAD by D&K Scientific and manufactured in Ahmedabad, Gujarat, India by MJ Fabrication for Houston, Dallas–Fort Worth, and domestic buyers.",
    schema: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": "https://mjfabrication.in/services/#webpage",
      url: "https://mjfabrication.in/services/",
      name: "Steel Fabrication Services | MJ Fabrication",
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
      about: { "@id": "https://mjfabrication.in/#business" },
    },
  },
  {
    out: "gallery/index.html",
    canonical: "https://mjfabrication.in/gallery/",
    title: "Steel Fabrication Projects & 3D Studio | MJ Fabrication",
    description:
      "Explore MJ Fabrication steelwork, including sheds, canopies, staircases, gates and racks, plus our interactive 3D studio.",
    h1: "Our Completed Work & 3D Structure Preview",
    body: "Review steel fabrication categories spanning industrial sheds, commercial canopies, institutional walkway shades, exterior steel staircases, sliding compound gates, pressed-steel safety doors, and custom components manufactured in India by MJ Fabrication.",
    schema: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": "https://mjfabrication.in/gallery/#webpage",
      url: "https://mjfabrication.in/gallery/",
      name: "Our Completed Work | MJ Fabrication",
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
      about: { "@id": "https://mjfabrication.in/#business" },
    },
  },
  {
    out: "about/index.html",
    canonical: "https://mjfabrication.in/about/",
    title: "About MJ Fabrication | Ahmedabad Steelwork",
    description:
      "Learn about MJ Fabrication, established in Ahmedabad in 2003, and our steel manufacturing workflow with engineering support from D&K Scientific.",
    h1: "20+ Years of Steel Fabrication — Manufactured in India",
    body: "Operating since 2003 in Nava Naroda, Ahmedabad, Gujarat, India, MJ Fabrication works in a clear two-company pipeline with sister firm D&K Scientific (engineering design, 2D/3D CAD, and technical development) to serve B2B fabrication inquiries across Houston, Dallas–Fort Worth, and India. We do not claim a US office or warehouse.",
    schema: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "@id": "https://mjfabrication.in/about/#webpage",
      url: "https://mjfabrication.in/about/",
      name: "About MJ Fabrication",
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
      about: { "@id": "https://mjfabrication.in/#business" },
    },
  },
  {
    out: "contact/index.html",
    canonical: "https://mjfabrication.in/contact/",
    title: "Contact MJ Fabrication | Steel Fabrication Quotes",
    description:
      "Request a steel fabrication quote from MJ Fabrication in Ahmedabad, India. Share drawings or specifications for domestic and international B2B projects.",
    h1: "Request a Steel Fabrication Quote",
    body: "Share drawings, CAD files, photos, or rough dimensions via email (mjfabworld62@gmail.com), WhatsApp (+91 97129 29748), or our online quote form. D&K Scientific handles design and CAD; MJ Fabrication manufactures in Nava Naroda, Ahmedabad, Gujarat, India. Open Monday to Sunday, 9:00 AM – 7:00 PM IST.",
    schema: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      "@id": "https://mjfabrication.in/contact/#webpage",
      url: "https://mjfabrication.in/contact/",
      name: "Contact MJ Fabrication",
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
      about: { "@id": "https://mjfabrication.in/#business" },
    },
  },
  {
    out: "blog/index.html",
    canonical: "https://mjfabrication.in/blog/",
    title: "Steel Fabrication Blog & Workshop Updates | MJ Fabrication",
    description:
      "Read steel fabrication guides, workshop updates, coating notes and CAD-to-manufacturing insights from MJ Fabrication in Ahmedabad, India.",
    h1: "Blog & Fabrication Insights",
    body: "Practical workshop updates from our Ahmedabad, India steel fabrication facility alongside industrial design, CAD, and B2B export fabrication guides for Houston, Dallas–Fort Worth, and India buyers.",
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "Blog",
        "@id": "https://mjfabrication.in/blog/#blog",
        url: "https://mjfabrication.in/blog/",
        name: "MJ Fabrication Blog & Workshop Updates",
        publisher: { "@id": "https://mjfabrication.in/#business" },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://mjfabrication.in/" },
          { "@type": "ListItem", position: 2, name: "Blog", item: "https://mjfabrication.in/blog/" },
        ],
      },
    ],
  },
  {
    out: "india/index.html",
    canonical: "https://mjfabrication.in/india/",
    title: "Steel Fabrication in India | MJ Fabrication",
    description: "Steel fabrication in Ahmedabad, Gujarat, India: industrial sheds, canopies, racks, railings, gates and custom welded assemblies for domestic and export buyers.",
    h1: "Steel Fabrication & Manufacturing in India",
    body: "MJ Fabrication is an Ahmedabad-based steel and metal fabrication workshop established in 2003. We manufacture industrial sheds, structural steel components, commercial canopies, storage racks, railings, doors, gates and custom welded assemblies for projects across Gujarat and qualified international inquiries.",
    schema: { "@context": "https://schema.org", "@type": "WebPage", "@id": "https://mjfabrication.in/india/#webpage", url: "https://mjfabrication.in/india/", name: "Steel Fabrication Manufacturer in India | MJ Fabrication", about: { "@id": "https://mjfabrication.in/#business" }, isPartOf: { "@id": "https://mjfabrication.in/#website" } }
  },
  {
    out: "india/ahmedabad/index.html",
    canonical: "https://mjfabrication.in/india/ahmedabad/",
    title: "Steel Fabrication in Ahmedabad, Gujarat | MJ Fabrication",
    description: "Steel fabrication in Ahmedabad from our Nava Naroda workshop: sheds, canopies, parking shades, gates, railings and custom steelwork.",
    h1: "Steel Fabrication in Ahmedabad, Gujarat",
    body: "Our workshop is based in Nava Naroda, Ahmedabad. MJ Fabrication has been operating since 2003 and works on industrial and commercial steel fabrication requirements including sheds, parking shades, petrol pump canopies, railings, doors, gates, staircases and warehouse racks.",
    schema: { "@context": "https://schema.org", "@type": "WebPage", "@id": "https://mjfabrication.in/india/ahmedabad/#webpage", url: "https://mjfabrication.in/india/ahmedabad/", name: "Steel Fabrication in Ahmedabad, Gujarat | MJ Fabrication", about: { "@id": "https://mjfabrication.in/#business" }, isPartOf: { "@id": "https://mjfabrication.in/#website" } }
  },
  {
    out: "usa/index.html",
    canonical: "https://mjfabrication.in/usa/",
    title: "Steel Fabrication Exports for US Buyers | MJ Fabrication",
    description: "Custom steel components, welded assemblies, industrial structures and storage racks for US B2B buyers, manufactured in Ahmedabad, India with CAD support.",
    h1: "Steel Fabrication Support for US B2B Buyers",
    body: "MJ Fabrication manufactures steel and metal products at its workshop in Ahmedabad, Gujarat, India. We welcome qualified US B2B inquiries for custom structural components, welded assemblies, industrial shed components, commercial canopies and storage racks. D&K Scientific can support the workflow with industrial design, 2D/3D CAD and technical development. We do not claim a US office, warehouse or local installation crew.",
    schema: { "@context": "https://schema.org", "@type": "WebPage", "@id": "https://mjfabrication.in/usa/#webpage", url: "https://mjfabrication.in/usa/", name: "Steel Fabrication Export Inquiries for US Buyers | MJ Fabrication", about: { "@id": "https://mjfabrication.in/#business" }, isPartOf: { "@id": "https://mjfabrication.in/#website" } }
  },
  {
    out: "terms/index.html",
    canonical: "https://mjfabrication.in/terms/",
    title: "Terms of Service & Privacy Policy | MJ Fabrication",
    description:
      "Terms of service, quotation guidelines, GST billing details, and privacy practices for MJ Fabrication, Nava Naroda, Ahmedabad, Gujarat, India.",
    h1: "Terms of Service & Privacy Policy",
    body: "Quotation guidelines, manufacturing and finishing notes, GST billing (24AFZPP4386C1ZY), and privacy practices for MJ Fabrication domestic and export fabrication inquiries.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": "https://mjfabrication.in/terms/#webpage",
      url: "https://mjfabrication.in/terms/",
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

// English regional landing pages are reciprocal market variants of the homepage.
// Ahmedabad is a city-specific service page, not a language/region alternate.
const REGIONAL_ALTERNATES = [
  { lang: "en-IN", url: "https://mjfabrication.in/india/" },
  { lang: "en-US", url: "https://mjfabrication.in/usa/" },
  { lang: "x-default", url: "https://mjfabrication.in/" },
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
    /<meta\b(?=[^>]*\bname="description")[^>]*>/i,
    `<meta name="description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${route.canonical}" />`
  );
  html = html.replace(
    /<meta\b(?=[^>]*\bproperty="og:title")[^>]*>/i,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`
  );
  html = html.replace(
    /<meta\b(?=[^>]*\bproperty="og:description")[^>]*>/i,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<meta\b(?=[^>]*\bproperty="og:url")[^>]*>/i,
    `<meta property="og:url" content="${route.canonical}" />`
  );
  html = html.replace(
    /<meta\b(?=[^>]*\bname="twitter:url")[^>]*>/i,
    `<meta name="twitter:url" content="${route.canonical}" />`
  );
  html = html.replace(
    /<meta\b(?=[^>]*\bname="twitter:title")[^>]*>/i,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`
  );
  html = html.replace(
    /<meta\b(?=[^>]*\bname="twitter:description")[^>]*>/i,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`
  );
  if (route.ogImage) {
    html = html.replace(
      /<meta\b(?=[^>]*\bproperty="og:image")[^>]*>/i,
      `<meta property="og:image" content="${route.ogImage}" />`
    );
    html = html.replace(
      /<meta\b(?=[^>]*\bname="twitter:image")[^>]*>/i,
      `<meta name="twitter:image" content="${route.ogImage}" />`
    );
  }

  // Remove inherited hreflang tags before adding route-specific alternates.
  html = html.replace(
    /<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=["'][^"']+["'])[^>]*>\s*/gi,
    ""
  );

  const alternateLinks =
    route.canonical === "https://mjfabrication.in/" ||
    route.canonical === "https://mjfabrication.in/india/" ||
    route.canonical === "https://mjfabrication.in/usa/"
      ? REGIONAL_ALTERNATES.map(
          ({ lang, url }) =>
            `<link rel="alternate" hreflang="${lang}" href="${url}" />`
        ).join("\n  ")
      : "";
  if (alternateLinks) {
    html = html.replace("</head>", `${alternateLinks}\n  </head>`);
  }

  if (route.noindex) {
    html = html.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
      `<meta name="robots" content="noindex, nofollow" />`
    );
  }

  // Replace root pre-rendered fallback with route-specific single <h1> + styled shell (zero unstyled flash)
  const rootReplacement = `<div id="root">
      <div class="mj-static-shell">
        ${NAV_HTML}
        <main class="mj-static-main">
          <div class="mj-static-badge">Ahmedabad, India · Est. 2003</div>
          <h1>${escapeHtml(route.h1)}</h1>
          <p>${escapeHtml(route.body)}</p>
          <div class="mj-static-rule" aria-hidden="true"></div>
        </main>
        <footer class="mj-static-footer">
          <a href="/services">Services</a>
          <a href="/houston-texas-steel-fabrication">Houston, TX</a>
          <a href="/dallas-fort-worth-steel-fabrication">Dallas–Fort Worth</a>
          <a href="/about">About</a>
          <a href="/contact">Contact</a>
          <a href="/terms">Terms &amp; Privacy</a>
        </footer>
      </div>
    </div>`;
  html = html.replace(/<div id="root">[\s\S]*?<\/div>\s*<script type="module"/, `${rootReplacement}\n    <script type="module"`);

  // Replace/append route schema script(s) cleanly if specified
  if (route.schema) {
    const schemas = Array.isArray(route.schema) ? route.schema : [route.schema];
    const schemaTags = schemas
      .map((s) => `  <script type="application/ld+json">${JSON.stringify(s)}</script>`)
      .join("\n");
    html = html.replace("</head>", `${schemaTags}\n  </head>`);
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

// Pre-render published blog posts for unique crawlable HTML and internal links.
try {
  const response = await fetch("https://mjfabrication.in/api/blog.php", {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("Blog API returned HTTP " + response.status);
  const payload = await response.json();
  const posts = Array.isArray(payload.data) ? payload.data : [];
  const published = posts.filter((post) => post && post.slug && post.title && post.status !== "draft");
  const links = published.map((post) => '<li><a href="/blog/' + encodeURIComponent(post.slug) + '/">' + escapeHtml(post.title) + '</a></li>').join("\n");
  const blogIndex = path.join(distDir, "blog/index.html");
  if (fs.existsSync(blogIndex) && links) {
    let blogHtml = fs.readFileSync(blogIndex, "utf8");
    blogHtml = blogHtml.replace("</main>", '<section class="mj-static-main"><h2>Latest Fabrication Articles</h2><ul>' + links + '</ul></section></main>');
    fs.writeFileSync(blogIndex, blogHtml, "utf8");
  }
  for (const post of published) {
    const canonical = "https://mjfabrication.in/blog/" + post.slug + "/";
    const title = String(post.title).slice(0, 48).trimEnd() + " | MJ Fabrication";
    const excerpt = String(post.excerpt || "Steel fabrication insights from MJ Fabrication in Ahmedabad, India.");
    const description = excerpt.length > 157 ? excerpt.slice(0, 154).trimEnd() + "…" : excerpt;
    const paragraphs = String(post.content || "").split(/\n{2,}/).map((block) => {
      const value = block.trim();
      if (!value) return "";
      if (value.startsWith("### ")) return "<h3>" + escapeHtml(value.slice(4)) + "</h3>";
      if (value.startsWith("## ")) return "<h2>" + escapeHtml(value.slice(3)) + "</h2>";
      return "<p>" + escapeHtml(value.replace(/\n/g, " ")) + "</p>";
    }).filter(Boolean).join("\n");
    const image = post.image_url ? (String(post.image_url).startsWith("http") ? post.image_url : "https://mjfabrication.in" + post.image_url) : "https://mjfabrication.in/images/mj-fabrication-og.jpg";
    let html = template;
    html = html.replace(/<title>[\s\S]*?<\/title>/, "<title>" + escapeHtml(title) + "</title>");
    html = html.replace(/<meta\b(?=[^>]*\bname="description")[^>]*>/i, '<meta name="description" content="' + escapeHtml(description) + '" />');
    html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/, '<link rel="canonical" href="' + canonical + '" />');
    html = html.replace(/<meta\b(?=[^>]*\bproperty="og:type")[^>]*>/i, '<meta property="og:type" content="article" />');
    html = html.replace(/<meta\b(?=[^>]*\bproperty="og:title")[^>]*>/i, '<meta property="og:title" content="' + escapeHtml(title) + '" />');
    html = html.replace(/<meta\b(?=[^>]*\bproperty="og:description")[^>]*>/i, '<meta property="og:description" content="' + escapeHtml(description) + '" />');
    const schema = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: excerpt, image: image, datePublished: String(post.published_at || post.created_at || "").replace(" ", "T"), dateModified: String(post.updated_at || post.published_at || post.created_at || "").replace(" ", "T"), author: { "@type": "Organization", name: post.author || "MJ Fabrication" }, publisher: { "@id": "https://mjfabrication.in/#business" }, mainEntityOfPage: canonical, articleSection: post.category };
    const root = '<div id="root"><div class="mj-static-shell">' + NAV_HTML + '<main class="mj-static-main"><p><a href="/blog/">← Back to Blog</a></p><h1>' + escapeHtml(post.title) + '</h1><p>' + escapeHtml(excerpt) + '</p><img src="' + escapeHtml(image) + '" alt="' + escapeHtml(post.title) + '" style="max-width:100%;height:auto" /><article>' + paragraphs + '</article><p><a href="/contact/">Request a fabrication quote</a></p></main></div></div>';
    html = html.replace(/<div id="root">[\s\S]*?<\/div>\s*<script type="module"/, root + '\n    <script type="module"');
    html = html.replace("</head>", '<script type="application/ld+json">' + JSON.stringify(schema) + '</script>\n</head>');
    const output = path.join(distDir, "blog", post.slug, "index.html");
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, html, "utf8");
  }
  console.log("Pre-rendered " + published.length + " published blog articles.");
} catch (error) {
  console.warn("Blog pre-render skipped; verify build-time API access:", error.message);
}

// Validate homepage as well
const homeH1 = template.match(/<h1[\s>]/g) || [];
if (homeH1.length !== 1) {
  throw new Error(`Expected exactly 1 <h1> in dist/index.html, found ${homeH1.length}`);
}
console.log(`Validated dist/index.html (1 <h1>)`);
