import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";
import { ArrowRight, Factory, MapPin, Ruler, ShieldCheck, Camera } from "lucide-react";

type Market = "india" | "ahmedabad" | "usa";

const MARKET_CONTENT = {
  india: {
    title: "Steel Fabrication Manufacturer in India | MJ Fabrication",
    description: "Explore steel fabrication and manufacturing services from MJ Fabrication in Ahmedabad, Gujarat, India. Industrial sheds, canopies, racks, railings, gates and custom welded assemblies for domestic and export buyers.",
    canonical: "https://mjfabrication.in/india/",
    h1: "Steel Fabrication & Manufacturing in India",
    intro: "MJ Fabrication is an Ahmedabad-based steel and metal fabrication workshop established in 2003. We manufacture industrial sheds, structural steel components, commercial canopies, storage racks, railings, doors, gates and custom welded assemblies for projects across Gujarat and qualified international inquiries.",
    eyebrow: "India Manufacturing Base · Ahmedabad, Gujarat",
    heroImage: "/assets/regional/mj-india-fabrication-concept.webp",
    heroImageAlt: "Steel industrial shed manufactured by MJ Fabrication in Gujarat",
    photoCards: [
      { src: "/assets/hero/mj-petrol-pump-canopy.webp", alt: "Steel petrol pump canopy fabrication project in Gujarat", title: "Steel canopies" },
      { src: "/assets/services/mj-warehouse-racks-india.webp", alt: "Steel warehouse storage racks fabricated by MJ Fabrication", title: "Warehouse racks" },
      { src: "/assets/about/mj-campus-steelwork.webp", alt: "Steelwork completed for an institutional campus in Gujarat", title: "Campus steelwork" },
    ],
    locations: ["Ahmedabad", "Gandhinagar", "GIFT City", "Naroda GIDC", "Odhav GIDC", "Vatva GIDC", "Kathwada GIDC", "Sanand and Changodar"],
    services: [
      ["Industrial sheds and structural steel", "Factory sheds, warehouse framing, trusses, purlins and steel building components."],
      ["Canopies and parking shades", "Petrol pump forecourt canopies, covered parking, entrance shades and walkway structures."],
      ["Storage racks and material frames", "Heavy-duty warehouse racks, cantilever pipe racks and custom material storage frames."],
      ["Railings, stairs, doors and gates", "Steel staircases, safety handrails, pressed-steel door frames and sliding compound gates."],
    ],
    links: [{to:"/india/ahmedabad",label:"Ahmedabad fabrication workshop"},{to:"/services",label:"All fabrication services"}],
    faq: "For a quotation, share project drawings, photographs, dimensions, material preferences, quantities and the project location. Our team can review the scope and confirm whether a site measurement or drawing review is needed."
  },
  ahmedabad: {
    title: "Steel Fabrication in Ahmedabad, Gujarat | MJ Fabrication",
    description: "MJ Fabrication provides industrial and commercial steel fabrication in Ahmedabad, Gujarat, from its Nava Naroda workshop. Explore sheds, canopies, parking shades, gates, railings, doors and custom steelwork.",
    canonical: "https://mjfabrication.in/india/ahmedabad/",
    h1: "Steel Fabrication in Ahmedabad, Gujarat",
    intro: "Our workshop is based in Nava Naroda, Ahmedabad. MJ Fabrication has been operating since 2003 and works on industrial and commercial steel fabrication requirements including sheds, parking shades, petrol pump canopies, railings, doors, gates, staircases and warehouse racks.",
    eyebrow: "Local Workshop · Nava Naroda, Ahmedabad",
    heroImage: "/assets/manufacturing/mj-workshop-inspection.webp",
    heroImageAlt: "Workshop inspection at MJ Fabrication's Ahmedabad manufacturing facility",
    photoCards: [
      { src: "/assets/hero/mj-hero-welding.webp", alt: "Steel welding work at the MJ Fabrication workshop", title: "Workshop welding" },
      { src: "/assets/projects/mj-indian-compound-gate.webp", alt: "Fabricated steel compound gate project in India", title: "Custom steel gates" },
      { src: "/assets/gallery/mj-ms-staircase-railing.webp", alt: "Fabricated mild-steel staircase and railing project", title: "Stairs and railings" },
    ],
    locations: ["Nava Naroda", "Naroda", "Odhav", "Kathwada", "Vatva", "Gandhinagar", "GIFT City", "Sanand and Changodar"],
    services: [
      ["Industrial and factory sheds", "Steel columns, trusses, purlins, roofing structures and workshop or warehouse sheds."],
      ["Petrol pump and parking shades", "Steel canopy structures, covered parking and entrance shades for commercial properties."],
      ["Building steelwork", "Window grills, safety doors, compound gates, staircases and handrails."],
      ["Custom fabrication", "Welded steel frames, brackets, supports, racks and project-specific assemblies."],
    ],
    links: [{to:"/india",label:"India manufacturing overview"},{to:"/services",label:"Explore fabrication services"}],
    faq: "Contact the Ahmedabad workshop with your site location, approximate dimensions, photographs or drawings. We can discuss the project scope and arrange the appropriate next step."
  },
  usa: {
    title: "Steel Fabrication Export Inquiries for US Buyers | MJ Fabrication",
    description: "MJ Fabrication in Ahmedabad, India supports qualified US B2B buyers with custom steel components, welded assemblies, industrial structures, canopies and storage racks. Engineering CAD support by D&K Scientific.",
    canonical: "https://mjfabrication.in/usa/",
    h1: "Steel Fabrication Support for US B2B Buyers",
    intro: "MJ Fabrication manufactures steel and metal products at its workshop in Ahmedabad, Gujarat, India. We welcome qualified US B2B inquiries for custom structural components, welded assemblies, industrial shed components, commercial canopies and storage racks. D&K Scientific can support the workflow with industrial design, 2D/3D CAD and technical development.",
    eyebrow: "United States Export Inquiries · Manufactured in India",
    heroImage: "/assets/regional/mj-us-export-fabrication-concept.webp",
    heroImageAlt: "Custom steel channels manufactured at the MJ Fabrication workshop in India",
    photoCards: [
      { src: "/assets/services/mj-raw-material-steel.webp", alt: "Steel raw material prepared for fabrication at the India workshop", title: "Material preparation" },
      { src: "/assets/services/mj-warehouse-racks-india.webp", alt: "Custom steel warehouse rack fabrication from the Ahmedabad workshop", title: "Custom rack assemblies" },
      { src: "/assets/manufacturing/mj-workshop-inspection.webp", alt: "Quality inspection of fabricated steelwork at the Ahmedabad workshop", title: "Workshop inspection" },
    ],
    locations: ["Houston, Texas", "Dallas–Fort Worth, Texas", "Other US project locations by scope review"],
    services: [
      ["Custom structural steel components", "Welded brackets, base plates, channels, flanges and drawing-based assemblies."],
      ["Industrial and metal building components", "Portal-frame components, trusses, purlins and modular steelwork prepared to approved drawings."],
      ["Commercial canopies and racks", "Steel canopy frames, warehouse racks and custom material-handling structures."],
      ["CAD-to-manufacturing workflow", "D&K Scientific supports engineering design and CAD; MJ Fabrication manufactures in Ahmedabad, India."],
    ],
    links: [{to:"/houston-texas-steel-fabrication",label:"Houston, Texas inquiries"},{to:"/dallas-fort-worth-steel-fabrication",label:"Dallas–Fort Worth inquiries"}],
    faq: "We do not claim a US office, warehouse or local installation crew. Export scope, shipping, applicable local engineering approvals, permitting and installation must be coordinated with the buyer's designated US professionals."
  }
} satisfies Record<Market, {
  title: string; description: string; canonical: string; h1: string; intro: string; eyebrow: string;
  heroImage: string; heroImageAlt: string; photoCards: {src:string;alt:string;title:string}[];
  locations: string[]; services: [string,string][]; links: {to:string;label:string}[]; faq:string;
}>;

const RegionalLandingPage = ({ market }: { market: Market }) => {
  const content = MARKET_CONTENT[market];
  const hreflangAlternates = market === "india" || market === "usa"
    ? [
        { lang: "en-IN", url: "https://mjfabrication.in/india/" },
        { lang: "en-US", url: "https://mjfabrication.in/usa/" },
        { lang: "x-default", url: "https://mjfabrication.in/" },
      ]
    : undefined;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://mjfabrication.in/" },
        { "@type": "ListItem", position: 2, name: market === "usa" ? "United States" : "India", item: market === "usa" ? "https://mjfabrication.in/usa/" : "https://mjfabrication.in/india/" },
        ...(market === "ahmedabad" ? [{ "@type": "ListItem", position: 3, name: "Ahmedabad", item: content.canonical }] : []),
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": content.canonical + "#webpage",
      url: content.canonical,
      name: content.title,
      description: content.description,
      about: { "@id": "https://mjfabrication.in/#business" },
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <SEO title={content.title} description={content.description} canonicalUrl={content.canonical} jsonLd={jsonLd} hreflangAlternates={hreflangAlternates} />
      <Header />
      <main>
        <section className="relative isolate overflow-hidden bg-[#0F172A] text-white py-20 lg:py-28">
          <img src={content.heroImage} alt={content.heroImageAlt} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#081426]/95 via-[#0F172A]/85 to-[#0F172A]/45" aria-hidden="true" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-[#BFDBFE]"><Factory className="w-4 h-4" />{content.eyebrow}</span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">{content.h1}</h1>
              <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed">{content.intro}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/contact#quote-form" className="inline-flex items-center gap-2 rounded-full bg-[#1558B0] hover:bg-[#0F448B] px-6 py-3 text-sm font-bold text-white">Request a Quote <ArrowRight className="w-4 h-4" /></Link>
                <Link to="/gallery" className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:bg-white/10 px-6 py-3 text-sm font-semibold text-white">View Our Work</Link>
              </div>
            </div>
          </div>
        </section>
        <section className="bg-[#F4F7FC] py-14 lg:py-18">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
            <div className="flex items-center gap-2 text-[#1558B0]">
              <Camera className="w-5 h-5" />
              <h2 className="font-display text-2xl font-extrabold text-[#0F172A]">Fabrication and workshop photography</h2>
            </div>
            <p className="max-w-3xl text-sm text-[#475569]">A look at steelwork, materials and workshop processes from MJ Fabrication's India manufacturing portfolio.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {content.photoCards.map((photo) => (
                <figure key={photo.src} className="overflow-hidden rounded-2xl border border-[#DDE5F0] bg-white shadow-sm">
                  <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" className="h-56 w-full object-cover" />
                  <figcaption className="px-4 py-3 text-sm font-bold text-[#0F172A]">{photo.title}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
        <section className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2"><span className="text-xs font-bold uppercase tracking-wider text-[#1558B0]">Manufacturing capabilities</span><h2 className="font-display text-3xl font-extrabold text-[#0F172A]">Steelwork planned around your project requirements</h2></div>
              <div className="grid sm:grid-cols-2 gap-5">
                {content.services.map(([title, description]) => <article key={title} className="rounded-2xl border border-[#DDE5F0] bg-[#F8FAFC] p-6 space-y-2"><h3 className="font-display text-lg font-bold text-[#0F172A]">{title}</h3><p className="text-sm text-[#475569] leading-relaxed">{description}</p></article>)}
              </div>
            </div>
            <aside className="lg:col-span-5 rounded-3xl bg-[#F4F7FC] border border-[#DDE5F0] p-7 space-y-5">
              <div className="flex items-center gap-3"><MapPin className="w-5 h-5 text-[#1558B0]" /><h2 className="font-display text-xl font-bold text-[#0F172A]">{market === "usa" ? "Markets and inquiry regions" : "Areas we serve"}</h2></div>
              <ul className="grid grid-cols-2 gap-3 text-sm text-[#334155]">{content.locations.map((location) => <li key={location} className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#1558B0] shrink-0" />{location}</li>)}</ul>
              <div className="border-t border-[#DDE5F0] pt-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1558B0]">Related pages</p>
                {content.links.map((link) => <Link key={link.to} to={link.to} className="flex items-center justify-between gap-3 text-sm font-semibold text-[#0F172A] hover:text-[#1558B0]">{link.label}<ArrowRight className="w-4 h-4 shrink-0" /></Link>)}
              </div>
            </aside>
          </div>
        </section>
        <section className="bg-white border-y border-[#DDE5F0] py-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8 items-start">
            <div className="space-y-3"><div className="flex items-center gap-2 text-[#1558B0]"><Ruler className="w-5 h-5" /><h2 className="font-display text-xl font-bold text-[#0F172A]">How to request a quotation</h2></div><p className="text-sm leading-relaxed text-[#475569]">{content.faq}</p><Link to="/contact#quote-form" className="inline-flex items-center gap-2 text-sm font-bold text-[#1558B0]">Share project details <ArrowRight className="w-4 h-4" /></Link></div>
            <div className="rounded-2xl bg-[#0F172A] p-6 text-white space-y-3"><div className="flex items-center gap-2 text-[#93C5FD]"><ShieldCheck className="w-5 h-5" /><h2 className="font-display text-lg font-bold">Clear manufacturing and engineering roles</h2></div><p className="text-sm text-[#CBD5E1] leading-relaxed">MJ Fabrication manufactures steelwork in Ahmedabad, Gujarat, India. D&amp;K Scientific is a separate sister firm supporting industrial design, CAD and technical development. Project-specific approvals, logistics and installation responsibilities are confirmed during quotation.</p></div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default RegionalLandingPage;
