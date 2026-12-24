import { TexasServicePage, type TexasMarketConfig } from "@/components/texas/TexasServicePage";

const DFW_CONFIG: TexasMarketConfig = {
  slug: "dallas-fort-worth-steel-fabrication",
  regionShort: "Dallas–Fort Worth, TX",
  regionFull: "Dallas–Fort Worth, Texas",
  seoTitle: "Structural Steel & Commercial Fabrication for Dallas–Fort Worth | MJ Fabrication",
  seoDescription:
    "Commercial steel & metal fabrication, metal building components, storage racks & custom steelwork for Dallas–Fort Worth (DFW), Texas — industrial design & CAD by D&K Scientific, manufactured in India by MJ Fabrication.",
  heroBadge: "🇺🇸 Dallas–Fort Worth Inquiries · 🇮🇳 Manufactured in India",
  heroTitle: "Structural Steel & Commercial Fabrication for Dallas–Fort Worth",
  heroDescription:
    "Supporting commercial contractors, warehouse operators, and OEM buyers across Dallas, Fort Worth, Arlington, and Irving — designed in CAD by D&K Scientific and manufactured in India by MJ Fabrication.",
  heroImage: "/assets/hero/mj-dfw-commercial.webp",
  heroImageAlt: "Representative commercial structural steel canopy and metal building facade at dusk",
  introHeading: "Practical CAD-to-Fabrication Support for DFW Commercial Projects",
  introParagraphs: [
    "As Dallas–Fort Worth continues expanding across distribution warehouses, commercial campuses, retail centers, and light-industrial parks, procurement teams look for reliable fabrication partners capable of turning clean drawings into repeatable steel assemblies.",
    "Our workflow keeps roles clear and accountable: D&K Scientific handles engineering design, CAD modeling, and technical documentation, while MJ Fabrication performs steel fabrication, welding, surface preparation, and protective packing in Ahmedabad, Gujarat, India (established 2003). We do not maintain a DFW office, warehouse, or local installation crew.",
    "From bolted entrance canopies and safety railings to warehouse storage racks, gates, and custom welded brackets, send your DFW project drawings to evaluate whether offshore fabrication from India fits your scope.",
  ],
  applicationsHeading: "Steelwork & Metal Building Solutions for DFW Buyers",
  applications: [
    {
      title: "Commercial Canopies & Covered Walkways",
      description:
        "Structural steel canopies, entrance overhangs, covered parking shades, and outdoor pergolas designed for clean commercial frontage.",
      image: "/assets/hero/mj-entrance-canopies.webp",
      alt: "Commercial bolted steel entrance canopy structure",
    },
    {
      title: "Metal Building Frames & Industrial Sheds",
      description:
        "Welded columns, trusses, purlins, and bolted structural framing kits prepared to approved project drawings for warehouse and depot applications.",
      image: "/assets/hero/mj-industrial-shed.webp",
      alt: "Wide-span industrial steel shed structure",
    },
    {
      title: "Warehouse Storage Racks & Material Frames",
      description:
        "Heavy-duty pipe storage racks, cantilever frames, and bolted bay shelving for commercial warehouses and distribution facilities.",
      image: "/assets/services/mj-warehouse-racks-india.webp",
      alt: "Warehouse storage racks manufactured from structural steel",
    },
    {
      title: "Gates, Steel Doors & Architectural Grills",
      description:
        "Heavy sliding compound gates, pressed-steel door frames, safety doors, and custom architectural steel panels built to exact openings.",
      image: "/assets/projects/mj-indian-compound-gate.webp",
      alt: "Heavy mild steel sliding entrance gate",
    },
    {
      title: "Staircases, Guardrails & Safety Railings",
      description:
        "Powder-coated square-tube balcony railings, corridor handrails, and exterior steel stair frames fabricated for straight, repeatable alignment.",
      image: "/assets/projects/mj-balcony-railings-detail.webp",
      alt: "Mild steel balcony safety railing fabrication detail",
    },
    {
      title: "CAD Design & Technical Development (D&K)",
      description:
        "Before manufacturing begins at MJ Fabrication, D&K Scientific supports 2D/3D CAD modeling, drafting, and technical revision cycles.",
      image: "/images/dk-engineering-cad.webp",
      alt: "3D CAD engineering workstation and machined stainless steel hardware",
    },
  ],
  areasCovered: [
    "Dallas",
    "Fort Worth",
    "Arlington",
    "Irving & Las Colinas",
    "Plano & Frisco",
    "Garland & Mesquite",
    "Grand Prairie",
    "DFW Metroplex",
  ],
  faqs: [
    {
      q: "Is MJ Fabrication physically located in Dallas or Fort Worth?",
      a: "No. All steel fabrication takes place at our workshop in Nava Naroda, Ahmedabad, Gujarat, India. This page serves DFW buyers looking to coordinate engineering and manufacturing remotely.",
    },
    {
      q: "What is the role difference between D&K Scientific and MJ Fabrication?",
      a: "D&K Scientific handles engineering design, 2D/3D CAD modeling, and technical development. MJ Fabrication manufactures, welds, finishes, and export-packs the steel products in India.",
    },
    {
      q: "Do you provide US-stamped structural calculations or on-site erection in DFW?",
      a: "No. Any required Texas PE-stamped calculations, municipal permitting, import clearance, and on-site installation are handled by your local US engineer, broker, and contractor.",
    },
    {
      q: "How can DFW contractors or OEMs request a quotation?",
      a: "Submit your inquiry via our Contact page or email mjfabworld62@gmail.com with drawings, quantities, steel grade, and finish requirements. Pricing is quoted per project scope.",
    },
  ],
  siblingLink: {
    label: "Houston, Texas Steel Fabrication",
    to: "/houston-texas-steel-fabrication",
    description: "See industrial steel fabrication, custom weldments, racks, and CAD-to-fabrication support for Greater Houston.",
  },
};

const DallasFortWorth = () => <TexasServicePage config={DFW_CONFIG} />;

export default DallasFortWorth;
