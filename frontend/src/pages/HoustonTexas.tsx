import { TexasServicePage, type TexasMarketConfig } from "@/components/texas/TexasServicePage";

const HOUSTON_CONFIG: TexasMarketConfig = {
  slug: "houston-texas-steel-fabrication",
  regionShort: "Houston, TX",
  regionFull: "Houston, Texas",
  seoTitle: "Custom Steel Fabrication for Houston, Texas Buyers | MJ Fabrication",
  seoDescription:
    "Industrial steel & metal fabrication, structural steel components, metal buildings & custom weldments for Houston, Texas buyers — industrial design & CAD by D&K Scientific, manufactured in India by MJ Fabrication.",
  heroBadge: "🇺🇸 Houston, Texas Inquiries · 🇮🇳 Manufactured in India",
  heroTitle: "Custom Steel Fabrication for Houston, Texas Projects",
  heroDescription:
    "Serving industrial, warehouse, commercial, and equipment buyers across Greater Houston through our two-company workflow: engineering design and CAD by D&K Scientific, steel fabrication and finishing by MJ Fabrication in India.",
  heroImage: "/assets/hero/mj-houston-industrial.webp",
  heroImageAlt: "Representative structural steel industrial bay and portal frame fabrication scene at dusk",
  introHeading: "Built for Houston Industrial & Commercial Steelwork Inquiries",
  introParagraphs: [
    "Houston's industrial, logistics, warehouse, and commercial sectors frequently require custom structural steel components, storage racks, steel canopies, mounting brackets, flanges, and modular metal building assemblies built accurately to drawing.",
    "Through our transparent offshore model, D&K Scientific handles engineering design, 2D/3D CAD modeling, and technical development, while MJ Fabrication manufactures the final welded steel products at our established workshop in Ahmedabad, Gujarat, India (founded 2003). We do not operate a Houston office, warehouse, or local erection crew — quotes and scope coordination are handled directly with your team and local US engineer or contractor.",
    "Whether you are sourcing repeat welded components, bolted flat-pack steel kits, or custom equipment frames for a facility in Greater Houston, share your specifications or drawings for an honest scope review.",
  ],
  applicationsHeading: "Steel Fabrication & Component Capabilities for Houston Buyers",
  applications: [
    {
      title: "Industrial Sheds & Metal Building Steelwork",
      description:
        "Portal frames, roof trusses, purlins, and modular steel framing components fabricated to project drawings for warehouses and industrial facilities.",
      image: "/assets/services/mj-gidc-shed-erection.webp",
      alt: "Structural steel portal frame for an industrial shed",
    },
    {
      title: "Custom Brackets, Channels & Structural Weldments",
      description:
        "Cut, drilled, and welded mild steel plates, slotted channels, base plates, flanges, and machine support frames built against approved CAD files.",
      image: "/assets/services/mj-custom-steel-channels.webp",
      alt: "Custom welded steel channels and mounting brackets",
    },
    {
      title: "Commercial Canopies & Parking Shades",
      description:
        "Bolted steel canopy frames, fuel station forecourt structures, and covered parking shelters prepared with protective industrial coatings.",
      image: "/assets/hero/mj-petrol-pump-canopy.webp",
      alt: "Wide-span steel canopy structure",
    },
    {
      title: "Heavy Warehouse Storage Racks",
      description:
        "Cantilever pipe racks and braced heavy-duty storage frames designed for organized warehouse and yard material handling.",
      image: "/assets/services/mj-warehouse-racks-india.webp",
      alt: "Heavy-duty steel warehouse storage racks",
    },
    {
      title: "Railings, Stairs & Access Steelwork",
      description:
        "Custom mild steel staircases, safety handrails, guardrails, doors, and compound gates for commercial and industrial sites.",
      image: "/assets/gallery/mj-ms-staircase-railing.webp",
      alt: "Exterior mild steel staircase with handrails",
    },
    {
      title: "D&K Scientific CAD & Technical Development",
      description:
        "2D/3D CAD modeling, drafting, and technical preparation via our sister engineering firm before steel fabrication begins.",
      image: "/images/dk-engineering-cad.webp",
      alt: "3D CAD engineering workstation and stainless steel components",
    },
  ],
  areasCovered: [
    "Houston",
    "Pasadena & Ship Channel",
    "Baytown & La Porte",
    "Sugar Land & Stafford",
    "Katy & West Houston",
    "The Woodlands & Conroe",
    "Pearland & Clear Lake",
    "Greater Houston Area",
  ],
  faqs: [
    {
      q: "Does MJ Fabrication have an office, warehouse, or local crew in Houston, Texas?",
      a: "No. MJ Fabrication's manufacturing workshop is located in Nava Naroda, Ahmedabad, Gujarat, India. We welcome remote custom fabrication and export inquiries from Houston-area businesses, contractors, and procurement teams.",
    },
    {
      q: "How do D&K Scientific and MJ Fabrication work together on Houston inquiries?",
      a: "D&K Scientific (dandkscientific.com) handles engineering design, 2D/3D CAD modeling, and technical development. Once drawings are approved, MJ Fabrication manufactures, welds, finishes, and packs the steelwork in India.",
    },
    {
      q: "Who handles Texas building-code stamps, freight, and on-site installation?",
      a: "Any required Texas Professional Engineer (PE) stamps, local permitting, customs clearance, and on-site erection in Houston remain with your designated US engineer, freight forwarder, and local contractor.",
    },
    {
      q: "How do I request a quote from Houston, Texas?",
      a: "Use our Contact page or email mjfabworld62@gmail.com with your PDF/CAD drawings, material grade, finish preference, quantities, and intended destination.",
    },
  ],
  siblingLink: {
    label: "Dallas–Fort Worth Steel Fabrication",
    to: "/dallas-fort-worth-steel-fabrication",
    description: "Explore commercial metal buildings, racks, canopies, and custom steel fabrication inquiries for DFW buyers.",
  },
};

const HoustonTexas = () => <TexasServicePage config={HOUSTON_CONFIG} />;

export default HoustonTexas;
