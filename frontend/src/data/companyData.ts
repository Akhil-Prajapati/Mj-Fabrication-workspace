import {
  Warehouse,
  DoorClosed,
  Fence,
  LayoutGrid,
  Factory,
  Truck,
  FileText,
  Ruler,
  Hammer,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Award,
  IndianRupee,
  type LucideIcon,
} from "lucide-react";

export const COMPANY = {
  name: "MJ Fabrication",
  tagline:
    "Sheds, Petrol Pump & Parking Shades, Farm Gazebos, AMC/GMC & School Work, Railings, Doors, Windows & Racks",
  established: "2003",
  experienceYears: 20,
  projectsCompleted: 1500,
  phoneDisplay: "+91 97129 29748",
  phoneRaw: "919712929748",
  email: "mjfabworld62@gmail.com",
  gstin: "24AFZPP4386C1ZY",
  hours: "Monday – Sunday: 9:00 AM – 7:00 PM",
  hoursShort: "Open All Days · 9 AM – 7 PM",
  address: {
    line1: "31, Maheshwari Park Society, Amarpark RCC Road",
    line2: "Vasant Vihar 2, Nava Naroda",
    city: "Ahmedabad",
    state: "Gujarat",
    postalCode: "382330",
    country: "India",
    full: "31, Maheshwari Park Society, Amarpark RCC Road, Vasant Vihar 2, Nava Naroda, Ahmedabad, Gujarat 382330",
  },
  coordinates: {
    lat: 23.074306202160145,
    lng: 72.66806189480481,
  },
  mapsEmbedUrl:
    "https://www.google.com/maps?q=23.074306202160145,72.66806189480481&z=15&output=embed",
  mapsDirectionsUrl:
    "https://www.google.com/maps/dir//23.074306202160145,72.66806189480481/@23.074306202160145,72.66806189480481,15z",
  profiles: {
    googleBusiness: "https://share.google/jWZ6VVUwNkQjLXGLQ",
    googleReview: "https://g.page/r/CWgbXQnXfTT-EBE/review",
    indiamart: "https://m.indiamart.com/m-j-febrication/aboutus.html",
    justdial: "https://jsdl.in/DT-11113AF4JU",
  },
  buildWhatsAppUrl: (message: string) =>
    `https://wa.me/919712929748?text=${encodeURIComponent(message)}`,
  buildMailtoUrl: (subject: string, body?: string) =>
    `mailto:mjfabworld62@gmail.com?subject=${encodeURIComponent(subject)}${
      body ? `&body=${encodeURIComponent(body)}` : ""
    }`,
} as const;

export type HeroLightingPreset =
  | "mixed-daylight"
  | "bright-daylight"
  | "bright-facade"
  | "dark-industrial";

export interface HeroContrastConfig {
  preset: HeroLightingPreset;
  /** Directional left-to-right overlay calibrated to this photograph's lighting */
  sideGradient: string;
  /** Soft bottom edge gradient strictly for slide indicator legibility */
  bottomGradient: string;
  /** Subtle local shadow for crisp white text without altering font weight */
  textShadow: string;
  /** Mobile portrait uses a slightly stronger overall bottom/top scrim */
  mobileOverlayOpacity: number;
  /** Object positioning so primary subject stays framed across viewports */
  objectPositionClass: string;
}

export interface HeroSlide {
  id: number;
  image: string;
  badge: string;
  title: string;
  description: string;
  primaryCta: string;
  primaryLink: string;
  secondaryCta: string;
  secondaryLink: string;
  contrast: HeroContrastConfig;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    image: "/assets/hero/mj-industrial-shed.webp",
    badge: "🇺🇸 Houston & Dallas–Fort Worth, TX · 🇮🇳 Made in India",
    title: "Custom Steel Fabrication & Metal Buildings, Manufactured in India",
    description:
      "B2B structural steel components, industrial sheds, metal buildings, canopies & commercial steelwork for Houston and Dallas–Fort Worth, Texas buyers. Design & CAD by D&K Scientific → Manufacturing by MJ Fabrication in India.",
    primaryCta: "Get a Free Quote",
    primaryLink: "/contact#quote-form",
    secondaryCta: "See Our Work",
    secondaryLink: "/gallery",
    contrast: {
      preset: "mixed-daylight",
      sideGradient:
        "linear-gradient(90deg, rgba(11,18,32,0.88) 0%, rgba(11,18,32,0.68) 34%, rgba(11,18,32,0.28) 62%, rgba(11,18,32,0.04) 100%)",
      bottomGradient:
        "linear-gradient(0deg, rgba(11,18,32,0.52) 0%, rgba(11,18,32,0.12) 24%, transparent 46%)",
      textShadow: "0 1px 16px rgba(11,18,32,0.45)",
      mobileOverlayOpacity: 0.42,
      objectPositionClass: "object-center",
    },
  },
  {
    id: 2,
    image: "/assets/hero/mj-petrol-pump-canopy.webp",
    badge: "Petrol Pump, Parking & Farmhouse Gazebos",
    title: "Petrol Pump Canopies, Parking Shades & Farmhouse Gazebos",
    description:
      "Wide-span steel petrol pump shades, car & two-wheeler parking canopies, terrace pergolas, and custom farmhouse gazebos built for Gujarat sun and monsoon winds.",
    primaryCta: "Plan Your Shade",
    primaryLink: "/contact?scope=Petrol%20Pump%20%2F%20Parking%20Shade#quote-form",
    secondaryCta: "View Projects",
    secondaryLink: "/gallery",
    contrast: {
      preset: "bright-daylight",
      sideGradient:
        "linear-gradient(90deg, rgba(11,18,32,0.92) 0%, rgba(11,18,32,0.78) 38%, rgba(11,18,32,0.34) 62%, rgba(11,18,32,0.03) 100%)",
      bottomGradient:
        "linear-gradient(0deg, rgba(11,18,32,0.56) 0%, rgba(11,18,32,0.14) 24%, transparent 46%)",
      textShadow: "0 2px 20px rgba(11,18,32,0.55)",
      mobileOverlayOpacity: 0.52,
      objectPositionClass: "object-[64%_center] lg:object-center",
    },
  },
  {
    id: 3,
    image: "/assets/hero/mj-campus-walkway-shade.webp",
    badge: "AMC, GMC, School & Full-Site Work",
    title: "Complete School, Municipal & Building Steelwork",
    description:
      "Reliable fabrication partner for AMC, GMC & civic projects, schools, societies, and builders — walkway shades, safety grills, doors, staircases, railings & main gates.",
    primaryCta: "Request Site Visit",
    primaryLink: "/contact?scope=AMC%2C%20GMC%20%26%20School%20Work#quote-form",
    secondaryCta: "Explore Services",
    secondaryLink: "/services",
    contrast: {
      preset: "bright-facade",
      sideGradient:
        "linear-gradient(90deg, rgba(11,18,32,0.92) 0%, rgba(11,18,32,0.76) 38%, rgba(11,18,32,0.28) 62%, rgba(11,18,32,0.02) 100%)",
      bottomGradient:
        "linear-gradient(0deg, rgba(11,18,32,0.54) 0%, rgba(11,18,32,0.12) 22%, transparent 44%)",
      textShadow: "0 2px 20px rgba(11,18,32,0.55)",
      mobileOverlayOpacity: 0.5,
      objectPositionClass: "object-[64%_center] lg:object-center",
    },
  },
  {
    id: 4,
    image: "/assets/hero/mj-hero-welding.webp",
    badge: "Local Workshop + Partner Support",
    title: "Skilled Fabrication Backed by Local GIDC Vendor Partners",
    description:
      "Built in our Nava Naroda workshop and supported by trusted local Ahmedabad partners for CNC cutting, bending, galvanizing, and powder coating — all under one bill.",
    primaryCta: "Send Your Requirement",
    primaryLink: "/contact#quote-form",
    secondaryCta: "How We Deliver",
    secondaryLink: "/services",
    contrast: {
      preset: "dark-industrial",
      sideGradient:
        "linear-gradient(90deg, rgba(11,18,32,0.56) 0%, rgba(11,18,32,0.28) 36%, rgba(11,18,32,0.04) 64%, transparent 100%)",
      bottomGradient:
        "linear-gradient(0deg, rgba(11,18,32,0.34) 0%, transparent 28%)",
      textShadow: "0 1px 12px rgba(0,0,0,0.4)",
      mobileOverlayOpacity: 0.22,
      objectPositionClass: "object-[70%_center] lg:object-center",
    },
  },
  {
    id: 5,
    image: "/images/dk-engineering-cad.webp",
    badge: "Step 1: CAD & Design → Step 2: Manufacturing (India)",
    title: "D&K Scientific Design & CAD → MJ Fabrication Manufacturing",
    description:
      "D&K Scientific handles engineering design, 2D/3D CAD & technical development — MJ Fabrication manufactures the final steelwork in India for Houston & Dallas–Fort Worth, Texas inquiries.",
    primaryCta: "Visit D & K Scientific",
    primaryLink: "https://dandkscientific.com/",
    secondaryCta: "MJ Fabrication Services",
    secondaryLink: "/services",
    contrast: {
      preset: "mixed-daylight",
      sideGradient:
        "linear-gradient(90deg, rgba(11,18,32,0.92) 0%, rgba(11,18,32,0.74) 36%, rgba(11,18,32,0.26) 64%, rgba(11,18,32,0.04) 100%)",
      bottomGradient:
        "linear-gradient(0deg, rgba(11,18,32,0.56) 0%, rgba(11,18,32,0.14) 26%, transparent 48%)",
      textShadow: "0 2px 18px rgba(11,18,32,0.55)",
      mobileOverlayOpacity: 0.48,
      objectPositionClass: "object-[68%_center] lg:object-center",
    },
  },
];

export interface ServiceItem {
  id: string;
  title: string;
  shortLabel: string;
  badge: string;
  icon: LucideIcon;
  summary: string;
  description: string;
  image: string;
  typicalTime: string;
  materialSpec: string;
  finishSpec: string;
  bestFor: string;
  highlights: string[];
}

export const CORE_SERVICES: ServiceItem[] = [
  {
    id: "sheds-shades",
    title: "Industrial & Government Sheds",
    shortLabel: "Factory Sheds",
    badge: "Most Popular",
    icon: Warehouse,
    summary: "Wide-span factory sheds, godowns, warehouse trusses & roofing.",
    description:
      "We fabricate and erect strong steel sheds for factories, warehouses, workshops, and government depots — engineered for proper drainage, wind load, and long-term durability in Gujarat weather.",
    image: "/assets/hero/mj-industrial-shed.webp",
    typicalTime: "10–30 days by size",
    materialSpec: "IS-grade MS columns, trusses, purlins & color-coated roofing sheets",
    finishSpec: "Anti-rust red-oxide / epoxy primer + industrial enamel paint",
    bestFor: "Factories, godowns, GIDC plots, depots & commercial yards",
    highlights: [
      "Factory, warehouse & GIDC industrial shed structures",
      "Heavy structural columns, I-beams & truss fabrication",
      "Insulated / color-coated sheet fitting & rain gutters",
      "Full column grouting, alignment & site erection",
    ],
  },
  {
    id: "petrol-parking-gazebo",
    title: "Petrol Pump, Parking Shades & Farmhouse Gazebos",
    shortLabel: "Canopies & Gazebos",
    badge: "Signature Work",
    icon: Warehouse,
    summary: "Fuel station canopies, car/bike parking shades & garden gazebos.",
    description:
      "From wide cantilevered petrol pump canopy shades and commercial parking bays to stylish farmhouse garden gazebos and terrace pergolas — built with heavy pipe frames and weather-resistant roofing.",
    image: "/assets/hero/mj-petrol-pump-canopy.webp",
    typicalTime: "7–25 days by size",
    materialSpec: "MS SHS/RHS box pipes, heavy columns, coated sheet or polycarbonate panels",
    finishSpec: "Rust-proof primer + enamel or powder coating via local GIDC partner",
    bestFor: "Petrol pumps, apartments, offices, villas & farmhouses",
    highlights: [
      "Wide-span petrol pump canopy steel framing & fascia support",
      "Car & two-wheeler cantilever parking shades",
      "Farmhouse garden gazebos, sit-outs & terrace pergolas",
      "Polycarbonate, color-coated & heat-blocking sheet options",
    ],
  },
  {
    id: "amc-gmc-school",
    title: "AMC, GMC Municipal & School Work",
    shortLabel: "AMC / GMC / School",
    badge: "Civic & Campus",
    icon: Factory,
    summary: "Walkway shades, assembly sheds, safety grills & campus steelwork.",
    description:
      "Experienced execution for AMC, GMC & civic contract requirements, schools, colleges, and public campuses — assembly and walkway shades, uniform classroom safety grills, corridor railings, staircases, and compound gates.",
    image: "/assets/hero/mj-campus-walkway-shade.webp",
    typicalTime: "7–30 days per block",
    materialSpec: "Heavy-gauge IS-standard MS pipes, angles, channels & safety bars",
    finishSpec: "Smooth ground safety edges, anti-rust primer & weatherproof paint",
    bestFor: "AMC & GMC civic projects, schools, colleges, hospitals & parks",
    highlights: [
      "School assembly, corridor & walkway shade canopies",
      "Batch window safety grills & corridor guard railings",
      "Public garden fencing, bollards & civic shelter framing",
      "Heavy school/campus main gates & emergency staircases",
    ],
  },
  {
    id: "doors-windows-grills",
    title: "Doors, Windows, Grills & Main Gates",
    shortLabel: "Doors & Gates",
    badge: "Builder & Home",
    icon: DoorClosed,
    summary: "Full-building steel doors, window frames, safety grills & main gates.",
    description:
      "End-to-end site fabrication for builders, housing societies, bungalows, and offices — uniform MS safety window grilling, heavy steel doors, door/window frames, and sliding or double-swing compound gates.",
    image: "/assets/projects/mj-indian-compound-gate.webp",
    typicalTime: "5–20 days per block",
    materialSpec: "Solid square/flat MS bars, SHS/RHS box pipes & heavy-gauge MS sheets",
    finishSpec: "Primer + enamel paint or oven powder coating via local GIDC partner",
    bestFor: "Builders, apartment blocks, offices, campuses & bungalows",
    highlights: [
      "Batch-fabricated full building window grilling packages",
      "Heavy MS & SS entrance doors, safety doors & frames",
      "Sliding, swing & cantilever compound main gates",
      "Optional CNC laser jaali patterns via trusted local vendor",
    ],
  },
  {
    id: "railings-staircases",
    title: "Heavy Railings & Steel Staircases",
    shortLabel: "Railings & Stairs",
    badge: "Architectural",
    icon: Fence,
    summary: "Balcony railings, corridor safety rails, handrails & staircases.",
    description:
      "Safe, rigid, neatly finished railings and staircases for residential towers, commercial buildings, schools, hospitals, and factory mezzanines — made in MS or stainless steel.",
    image: "/assets/projects/mj-balcony-railings-detail.webp",
    typicalTime: "5–15 days",
    materialSpec: "MS round/square pipe, ISMC channel stringers & SS 202 / 304 pipes",
    finishSpec: "Smooth ground welds, anti-rust coat & matte/gloss finish",
    bestFor: "Multi-floor buildings, balconies, fire-exit stairs & factory platforms",
    highlights: [
      "Balcony, corridor, parapet & terrace safety railings",
      "Heavy straight, L-shape & multi-floor steel staircases",
      "Factory platform guardrails, ladders & handrails",
      "Installed solidly with anchor fasteners or welded plates",
    ],
  },
  {
    id: "industrial-racks",
    title: "Industrial Racks & Storage Systems",
    shortLabel: "Storage Racks",
    badge: "Warehouse",
    icon: LayoutGrid,
    summary: "Heavy warehouse racks, shelving & pipe/sheet storage racks.",
    description:
      "Custom steel storage racks built for factories, godowns, workshops, and hardware stores. Properly braced for daily loading, neat finish, and tailored exactly to your floor space.",
    image: "/assets/services/mj-warehouse-racks-india.webp",
    typicalTime: "4–12 days",
    materialSpec: "MS angles, C-channels, slotted uprights & heavy-gauge deck sheets",
    finishSpec: "Enamel painted or powder-coated (blue/orange/grey options)",
    bestFor: "Warehouses, GIDC factories, hardware shops & stockyards",
    highlights: [
      "Heavy pallet racks & multi-tier material shelving",
      "Cantilever racks for steel pipes, rods & long sheets",
      "Custom bay width, height & weight-per-shelf design",
      "Strong cross-bracing & floor-bolted base plates",
    ],
  },
  {
    id: "custom-production",
    title: "Custom Fabrication & Production Support",
    shortLabel: "Custom Work",
    badge: "Drawing to Part",
    icon: Factory,
    summary: "Machine frames, brackets, covers & custom metal parts with local partner support.",
    description:
      "Have a sample, sketch, or drawing? We fabricate welded frames, machine bases, brackets, and sheet-metal covers in-house — and coordinate CNC laser cutting, bending, or zinc plating with our trusted local Ahmedabad GIDC partners so you get one complete finished part.",
    image: "/assets/services/mj-custom-steel-channels.webp",
    typicalTime: "3–14 days",
    materialSpec: "Mild steel plates/angles/pipes & stainless steel sheets per requirement",
    finishSpec: "As-welded, primed, painted, powder-coated, or galvanized",
    bestFor: "Machinery makers, contractors, workshops & repeat batch orders",
    highlights: [
      "Custom welded bases, machine skids, trolleys & guards",
      "Mounting brackets, flange plates & structural supports",
      "Local CNC laser & press-brake support when required",
      "Small one-off jobs to regular repeat batch production",
    ],
  },
  {
    id: "local-steel-supply",
    title: "Local Steel Sourcing & Cut-to-Size Support",
    shortLabel: "Steel Supply",
    badge: "Local Vendors",
    icon: Truck,
    summary: "IS-standard MS/SS pipes, tubes, angles & sheets sourced from trusted local dealers.",
    description:
      "We work closely with reliable steel stockists across Ahmedabad and Gujarat to source the exact pipe gauge, angle size, plate thickness, and sheet grade your job needs — no wasted extra lengths and full transparency on material weight.",
    image: "/assets/services/mj-raw-material-steel.webp",
    typicalTime: "Same – 48 hr sourcing",
    materialSpec: "Branded IS-standard MS/SS pipes, SHS/RHS tubes, angles, channels & sheets",
    finishSpec: "Verified weight, gauge check & cut-to-required site lengths",
    bestFor: "Builders, factories, contractors & ongoing site maintenance",
    highlights: [
      "Sourced from verified Ahmedabad & Gujarat steel dealers",
      "Honest thickness & weight verification before fabrication",
      "Cut-to-length supply helps reduce site wastage",
      "Clear GST billing with material & labour transparency",
    ],
  },
  {
    id: "cad-export-fabrication",
    title: "CAD-to-Export Steelwork (🇺🇸 Texas, USA & Global)",
    shortLabel: "Export & CAD",
    badge: "🇺🇸 Texas, USA",
    icon: ShieldCheck,
    summary: "Designed in CAD (D & K Scientific), fabricated with industrial finishes at MJ & exported to 🇺🇸 Texas, USA.",
    description:
      "Built for overseas OEMs, contractors, and engineering teams — especially buyers in Texas, USA (Houston, Dallas, Austin, San Antonio). Parts are modeled and detailed in CAD by our sister firm D & K Scientific, fabricated & industrial-finished in-house at MJ Fabrication, and crated for export. (Final local building-code PE stamps stay with a Texas-licensed engineer.)",
    image: "/images/dk-engineering-cad.webp",
    typicalTime: "Quoted per BOM & freight",
    materialSpec: "SS 304/316 & IS-grade MS brackets, flanges, embedded plates, racks & bolted kits",
    finishSpec: "Hot-dip galvanizing, industrial epoxy primer, or oven powder coating",
    bestFor: "Texas, USA & global engineering buyers, OEMs, food/pharma & industrial projects",
    highlights: [
      "ASME/ANSI & AISC/AWS 2D/3D CAD modeling & shop drawings",
      "CFD flow simulation, FEA checks & reverse engineering via D & K Scientific",
      "Custom steel brackets, flanges, fixtures, racks & bolted flat-pack modular kits",
      "ISPM-15 export crating & follow-the-sun turnaround from Ahmedabad",
    ],
  },
];

export interface VendorSupportItem {
  title: string;
  tag: string;
  statLabel: string;
  statDetail: string;
  desc: string;
  bullets: string[];
  image: string;
}

export const VENDOR_SUPPORT_PILLARS: VendorSupportItem[] = [
  {
    title: "In-House Workshop & Skilled Welding",
    tag: "Nava Naroda Workshop",
    statLabel: "20+ Yrs",
    statDetail: "Hands-on local team",
    desc: "Cutting, fit-up, MIG / Arc / TIG welding, grinding, primer painting, and full structural assembly done directly by our experienced workshop team.",
    bullets: [
      "Strong full-penetration welds on sheds & trusses",
      "Clean finishing on visible doors, grills & railings",
      "Dedicated fitting crew for site installation",
    ],
    image: "/assets/services/mj-custom-steel-channels.webp",
  },
  {
    title: "Trusted Local Partner Network (GIDC)",
    tag: "One Bill · Zero Hassle",
    statLabel: "All-in-One",
    statDetail: "Managed for you",
    desc: "When your project needs specialized steps beyond standard welding, we coordinate directly with vetted local vendor units in Naroda, Odhav & Vatva GIDC.",
    bullets: [
      "CNC laser cutting for decorative gates & precision plates",
      "Hydraulic sheet bending & heavy plate rolling",
      "Oven powder coating & hot-dip galvanizing",
    ],
    image: "/assets/projects/mj-geometric-compound-gate.webp",
  },
  {
    title: "Verified Local Steel & Sheet Vendors",
    tag: "Transparent Material",
    statLabel: "Exact Gauge",
    statDetail: "Weight & thickness checked",
    desc: "Through long-term relationships with Ahmedabad & Gujarat steel dealers, we source IS-standard pipes, channels, angles, and roofing sheets at honest market rates.",
    bullets: [
      "MS, SS 202/304, color-coated & polycarbonate sheets",
      "Right wall thickness matched to building/shed load",
      "Mill / purchase transparency available on request",
    ],
    image: "/assets/services/mj-warehouse-racks-india.webp",
  },
  {
    title: "Measurement, Quality Check & Site Fitting",
    tag: "Checked Before Dispatch",
    statLabel: "100%",
    statDetail: "Pre-delivery check",
    desc: "Every frame, grill, door, railing, and rack is double-checked for squareness, size accuracy, weld strength, and primer coverage before loading onto the transport vehicle.",
    bullets: [
      "Accurate on-site measurement before cutting starts",
      "Proper alignment & smooth door/gate operation check",
      "Neat final paint touch-up after installation",
    ],
    image: "/assets/manufacturing/mj-workshop-inspection.webp",
  },
];

export interface ProjectItem {
  id: number;
  title: string;
  category:
    | "Petrol Pump & Gazebo"
    | "AMC, GMC & School"
    | "Sheds & Shades"
    | "Doors, Windows & Gates"
    | "Railings & Racks"
    | "Custom Work";
  image: string;
  description: string;
  location: string;
  clientType: string;
  materialNote: string;
  featured: boolean;
  priorityOrder: number;
}

export const PORTFOLIO_PROJECTS: ProjectItem[] = [
  {
    id: 1,
    title: "Petrol Pump Canopy Steel Shade",
    category: "Petrol Pump & Gazebo",
    image: "/assets/hero/mj-petrol-pump-canopy.webp",
    description:
      "Wide-span cantilevered structural steel canopy roof with Royal Steel Blue and white fascia framing, heavy bolted columns, and intact ceiling deck sheeting.",
    location: "Ahmedabad Highway",
    clientType: "Fuel Station Project",
    materialNote: "Heavy MS Truss · Deck Roofing",
    featured: true,
    priorityOrder: 1,
  },
  {
    id: 2,
    title: "Farmhouse Gazebo & Garden Pergola",
    category: "Petrol Pump & Gazebo",
    image: "/assets/about/mj-farmhouse-gazebo.webp",
    description:
      "Complete matte powder-coated SHS steel pergola gazebo with split insulated/louvered roof and vertical privacy slat screen on stone patio pedestals.",
    location: "Gandhinagar Farm Belt",
    clientType: "Farmhouse / Villa",
    materialNote: "Powder-Coated SHS Steel",
    featured: true,
    priorityOrder: 2,
  },
  {
    id: 3,
    title: "AMC, GMC & School Walkway Canopy",
    category: "AMC, GMC & School",
    image: "/assets/hero/mj-campus-walkway-shade.webp",
    description:
      "Long cantilevered walkway and waiting shade canopy fabricated and installed by our safety-geared crew for civic and institutional campuses.",
    location: "Ahmedabad & Gandhinagar",
    clientType: "AMC / GMC / Campus",
    materialNote: "Heavy MS Cantilever Frame",
    featured: true,
    priorityOrder: 3,
  },
  {
    id: 4,
    title: "Balcony & Corridor MS Safety Railings",
    category: "Railings & Racks",
    image: "/assets/projects/mj-balcony-railings-detail.webp",
    description:
      "Matte-charcoal square hollow section balcony safety railings with face-mounted bolted flange brackets and crisp straight parallel balusters.",
    location: "Nikol, Ahmedabad",
    clientType: "Housing Society / Builder",
    materialNote: "SHS Box Steel · Bolted Plates",
    featured: true,
    priorityOrder: 4,
  },
  {
    id: 5,
    title: "Multi-Floor Tower Safety Railings",
    category: "Railings & Racks",
    image: "/assets/gallery/mj-ms-staircase-railing.webp",
    description:
      "Uniform multi-storey apartment and institutional corridor safety railing installation with clean corner welds and weather-sealed finish.",
    location: "Chandkheda, Ahmedabad",
    clientType: "Builder / Campus Block",
    materialNote: "MS SHS Frame · Matte Coat",
    featured: true,
    priorityOrder: 5,
  },
  {
    id: 6,
    title: "Industrial & Government Steel Shed",
    category: "Sheds & Shades",
    image: "/assets/hero/mj-industrial-shed.webp",
    description:
      "Open-span steel truss shed with heavy painted columns and insulated metal roofing built for industrial and government campus use.",
    location: "Ahmedabad GIDC",
    clientType: "Industrial / Govt Work",
    materialNote: "MS Truss · Color-Coated Sheet",
    featured: true,
    priorityOrder: 6,
  },
  {
    id: 7,
    title: "School & Multi-Floor Window Grill Facade",
    category: "AMC, GMC & School",
    image: "/assets/gallery/mj-school-window-grills.webp",
    description:
      "Uniform batch-fabricated safety window grills covering an entire multi-storey school, hostel, or apartment elevation.",
    location: "Ahmedabad",
    clientType: "School / Builder Contract",
    materialNote: "Batch MS Grid · Weather Paint",
    featured: false,
    priorityOrder: 7,
  },
  {
    id: 8,
    title: "Full Campus Grills, Doors & Canopy",
    category: "AMC, GMC & School",
    image: "/assets/about/mj-campus-steelwork.webp",
    description:
      "Complete 4-storey institutional package: uniform window safety grills, corridor railings, entrance canopy, and heavy main doors.",
    location: "Gandhinagar",
    clientType: "Govt / Campus Contract",
    materialNote: "MS Grills · Steel Doors · Canopy",
    featured: false,
    priorityOrder: 8,
  },
  {
    id: 9,
    title: "Steel I-Beam Portal Main Gate",
    category: "Doors, Windows & Gates",
    image: "/assets/projects/mj-indian-compound-gate.webp",
    description:
      "Heavy double-swing horizontal-slat compound gate framed inside structural steel I-beam columns for homes and industrial compounds.",
    location: "Bopal, Ahmedabad",
    clientType: "Bungalow / Compound",
    materialNote: "I-Beam Frame · MS Gate Leaves",
    featured: false,
    priorityOrder: 9,
  },
  {
    id: 10,
    title: "Geometric Square-Bar Compound Gate",
    category: "Doors, Windows & Gates",
    image: "/assets/projects/mj-geometric-compound-gate.webp",
    description:
      "Symmetrical blue-slate double entrance gate welded from hollow square steel sections with crisp alignment and lock box.",
    location: "Chandkheda, Ahmedabad",
    clientType: "Residential / Society",
    materialNote: "SHS Box Pipe · Matte Enamel",
    featured: false,
    priorityOrder: 10,
  },
  {
    id: 11,
    title: "Custom Steel Double Door Frame & Grid",
    category: "Doors, Windows & Gates",
    image: "/assets/projects/mj-ms-safety-door-chokhat.webp",
    description:
      "Wide architectural steel doorway surround with twin geometric security grill side panels tailored for modern bungalows and farmhouses.",
    location: "Sanand Road",
    clientType: "Farmhouse / Residence",
    materialNote: "Heavy MS Frame & Grid Bars",
    featured: false,
    priorityOrder: 11,
  },
  {
    id: 12,
    title: "Welded Entrance Canopy & Steel Doors",
    category: "Sheds & Shades",
    image: "/assets/hero/mj-entrance-canopies.webp",
    description:
      "Heavy matte-charcoal SHS entrance canopy with bolted diagonal support struts and tinted polycarbonate panels over double steel doors.",
    location: "Nava Naroda",
    clientType: "Office / Commercial",
    materialNote: "MS SHS Frame · Polycarbonate",
    featured: false,
    priorityOrder: 12,
  },
  {
    id: 13,
    title: "Open-Span Structural Truss Canopy Frame",
    category: "Sheds & Shades",
    image: "/assets/services/mj-gidc-shed-erection.webp",
    description:
      "Custom fabricated royal-blue-and-grey structural steel frame erected on site for parking bays and industrial shed roofing.",
    location: "Changodar, Gujarat",
    clientType: "Industrial Client",
    materialNote: "IS-Grade I-Beam & Purlins",
    featured: false,
    priorityOrder: 13,
  },
  {
    id: 14,
    title: "Pipe & Hollow Section Storage Racks",
    category: "Railings & Racks",
    image: "/assets/services/mj-warehouse-racks-india.webp",
    description:
      "Heavy braced warehouse racks organized for round MS pipes and SHS/RHS square hollow section bundles with safe forklift aisles.",
    location: "Naroda GIDC",
    clientType: "Steel Stockist / Factory",
    materialNote: "Structural Channel & Uprights",
    featured: false,
    priorityOrder: 14,
  },
  {
    id: 15,
    title: "Heavy Cantilever Steel Storage Racks",
    category: "Railings & Racks",
    image: "/assets/services/mj-raw-material-steel.webp",
    description:
      "High-capacity cantilever racks built for heavy steel lengths and stacked sheet bundles inside an industrial godown.",
    location: "Kathwada GIDC",
    clientType: "Warehouse / Factory",
    materialNote: "Heavy Structural Angle & Channel",
    featured: false,
    priorityOrder: 15,
  },
  {
    id: 16,
    title: "Campus Cantilever Gate & Louver Wall",
    category: "Doors, Windows & Gates",
    image: "/assets/projects/mj-indian-compound-gate.webp",
    description:
      "Heavy matte powder-coated structural steel sliding entrance gate and horizontal louver screen for a modern campus.",
    location: "GIFT City, Gandhinagar",
    clientType: "Commercial Campus",
    materialNote: "SHS/RHS Frame · Powder Coated",
    featured: false,
    priorityOrder: 16,
  },
  {
    id: 17,
    title: "Custom Structural Channels & Brackets",
    category: "Custom Work",
    image: "/assets/services/mj-custom-steel-channels.webp",
    description:
      "Custom slotted MS angles, channel rails, and drilled mounting assemblies prepared directly against client engineering drawings.",
    location: "Naroda Workshop",
    clientType: "Machinery / OEM Client",
    materialNote: "MS Channels & Slotted Plates",
    featured: false,
    priorityOrder: 17,
  },
  {
    id: 18,
    title: "Heavy Structural Welding & Frame Work",
    category: "Custom Work",
    image: "/assets/hero/mj-hero-welding.webp",
    description:
      "Custom structural I-beam girders, stiffener plates, and welded industrial assemblies fabricated in-house by our skilled welders.",
    location: "Sanand, Gujarat",
    clientType: "Engineering Contractor",
    materialNote: "MS Structural · MIG / Arc Welded",
    featured: false,
    priorityOrder: 18,
  },
  {
    id: 19,
    title: "Dimensional Checking & Export Packing",
    category: "Custom Work",
    image: "/assets/manufacturing/mj-workshop-inspection.webp",
    description:
      "Careful measurement checks before dispatch, plus protective ISPM-15 wooden crating for Gujarat, India, 🇺🇸 Texas (USA), Europe & Gulf deliveries.",
    location: "🇮🇳 Ahmedabad → 🇺🇸 Texas, USA",
    clientType: "OEM / Export Buyer",
    materialNote: "Verified Dimensions & Industrial Finish",
    featured: true,
    priorityOrder: 19,
  },
  {
    id: 21,
    title: "CAD-to-Export Flange & Bracket Assemblies",
    category: "Custom Work",
    image: "/images/dk-engineering-cad.webp",
    description:
      "End-to-end overseas workflow: 3D CAD modeling & ASME/AISC detailing by D & K Scientific, followed by SS 304/MS fabrication, industrial finishing, and export dispatch by MJ Fabrication.",
    location: "🇮🇳 Ahmedabad → 🇺🇸 Texas, USA",
    clientType: "Texas & Global Engineering Buyer",
    materialNote: "CAD (D & K) · Fabricated (MJ) · Export",
    featured: true,
    priorityOrder: 21,
  },
  {
    id: 20,
    title: "Apartment Tower Balcony Railings",
    category: "Railings & Racks",
    image: "/assets/hero/mj-balcony-railings.webp",
    description:
      "Multi-floor matte-charcoal mild steel balcony safety railings aligned flush along concrete slab edges with neat bolted base plates.",
    location: "Nava Naroda, Ahmedabad",
    clientType: "Residential Tower",
    materialNote: "MS SHS Box Frame · Powder Coated",
    featured: false,
    priorityOrder: 20,
  },
];

export const SIMPLE_STEPS = [
  {
    step: "1",
    title: "Share Your Requirement",
    description:
      "Call, WhatsApp a site photo, or send rough dimensions / drawings. No complicated forms needed.",
    icon: FileText,
  },
  {
    step: "2",
    title: "Site Check & Clear Quote",
    description:
      "We visit your Ahmedabad / Gandhinagar site and share a clear written rate (material, finishing & fitting included).",
    icon: Ruler,
  },
  {
    step: "3",
    title: "Workshop Build & Partner Finish",
    description:
      "Built by our skilled welders with local steel vendor supply, plus powder coating or CNC cutting through trusted GIDC partners if needed.",
    icon: Hammer,
  },
  {
    step: "4",
    title: "On-Time Delivery & Fitting",
    description:
      "Checked for squareness and strong welds, delivered safely, fitted neatly at your site, and finished with touch-up paint.",
    icon: CheckCircle2,
  },
];

export const WHY_CHOOSE_US = [
  {
    icon: Clock,
    title: "Fast 24-Hour Quote",
    description: "Send your site size or photo and receive a clear estimate within one working day.",
  },
  {
    icon: IndianRupee,
    title: "Honest Direct Pricing",
    description: "Direct local steel vendor rates and in-house welding keep costs transparent and fair.",
  },
  {
    icon: ShieldCheck,
    title: "Right-Gauge Steel & Strong Welds",
    description: "IS-standard MS & SS steel verified for thickness, proper primer, and clean finishing.",
  },
  {
    icon: Award,
    title: "20+ Years Experience",
    description: "Trusted since 2003 for government, builder, factory, and campus work across Gujarat.",
  },
];

export const CLIENT_REVIEWS = [
  {
    name: "Siddharth Mehta",
    role: "Site Director · Commercial & Campus Projects",
    location: "Gandhinagar",
    quote:
      "They handled our entire building package — window grills, corridor railings, main gate, and the entrance shade. Clean finishing, strong work, and zero coordination headache.",
  },
  {
    name: "Rajesh V. Patel",
    role: "Owner · Industrial Workshop",
    location: "Ahmedabad",
    quote:
      "MJ Fabrication built our storage racks and parking shed with genuine gauge steel and solid welding. Fair pricing and delivered right on the promised date.",
  },
  {
    name: "Arun K. Sharma",
    role: "Project Lead · Building Contractor",
    location: "Gujarat",
    quote:
      "Very dependable team for full-site builder contracts and government campus work. Having them manage local powder coating and laser-cut gate panels saved us a lot of time.",
  },
  {
    name: "Vikram Sengupta",
    role: "Operations Engineer · Machinery Works",
    location: "Vatva GIDC",
    quote:
      "Honest communication from start to finish. Our welded frames and brackets matched the exact measurements and arrived properly primed and checked.",
  },
  {
    name: "Anand M. Desai",
    role: "Supply Manager · Engineering Solutions",
    location: "Sanand",
    quote:
      "Prompt quotes, transparent material rates, and reliable team support across Ahmedabad and surrounding GIDC estates.",
  },
];

export const SERVICE_AREAS = [
  {
    title: "Ahmedabad City & GIDC",
    areas: ["Nava Naroda", "Naroda GIDC", "Odhav", "Kathwada", "Vatva", "Nikol"],
    note: "Fast local site visits, trusted partner support & quick delivery.",
  },
  {
    title: "Gandhinagar & GIFT City",
    areas: ["Gandhinagar", "GIFT City", "Kalol", "Adalaj", "Dehgam", "Mehsana"],
    note: "Campus buildings, government work, railings & parking shades.",
  },
  {
    title: "West Ahmedabad Belt",
    areas: ["Sanand GIDC", "Changodar", "Sarkhej", "Bavla", "Kadi"],
    note: "Factory sheds, storage racks, gates & welded structures.",
  },
  {
    title: "All Gujarat & Exports",
    areas: ["Vadodara", "Rajkot", "Surat", "Bharuch", "India", "Europe & Gulf"],
    note: "Large project dispatch & export timber crating on request.",
  },
];

export const QUICK_TRUST_STRIP = [
  "Petrol Pump Canopy Shades",
  "Parking & Carport Shades",
  "Farmhouse Gazebos & Pergolas",
  "AMC, GMC & Civic Steelwork",
  "School & Campus Fabrication",
  "Industrial & Govt Sheds",
  "Doors, Windows & Grills",
  "Heavy Railings & Stairs",
  "Warehouse Storage Racks",
  "CAD-to-Export · Houston & DFW, TX",
  "Serving Ahmedabad & Gujarat Since 2003",
];

export const SEO_FAQS = [
  {
    q: "What types of fabrication work does MJ Fabrication do?",
    a: "We specialize in industrial and government sheds, petrol pump canopy shades, car & bike parking shades, farmhouse gazebos & terrace pergolas, AMC / GMC municipal & school campus steelwork, full-building steel packages (MS safety window grills, steel doors, frames, main gates, railings, staircases), heavy warehouse storage racks, and custom welded frames or brackets.",
  },
  {
    q: "Do you take petrol pump shade, parking shade, farmhouse gazebo, AMC/GMC & school work?",
    a: "Yes. Beyond factory sheds and building grills, we build cantilevered petrol pump shades, polycarbonate/metal parking canopies, custom farmhouse gazebos & garden pergolas, and complete AMC, GMC & school fabrication packages (assembly shades, walkway canopies, safety window grills, corridor railings, staircases, and compound gates).",
  },
  {
    q: "How do you handle powder coating, galvanizing, or CNC laser-cut designs?",
    a: "We handle all cutting, welding, assembly, priming, and site fitting in-house at our Nava Naroda workshop. For specialized finishing like oven powder coating, hot-dip galvanizing, hydraulic bending, or CNC laser-cut gate patterns, we work seamlessly with long-standing trusted local partners in Naroda, Odhav, and Vatva GIDC — so you deal with one team and one clear bill.",
  },
  {
    q: "How is steel sourced and how do I know the thickness is genuine?",
    a: "We source IS-standard MS and SS pipes, tubes, angles, channels, plates, and roofing sheets through trusted local Ahmedabad & Gujarat steel dealers. Material gauge, wall thickness, and weight are checked before fabrication, and transparent billing details are shared with every project.",
  },
  {
    q: "Do you fabricate petrol pump canopy shades, CNG/EV station sheds, and large parking canopies?",
    a: "Yes. We design, fabricate, and erect wide-span cantilevered steel petrol pump canopies, fuel station forecourt shades, CNG and EV charging station shelters, and commercial car/two-wheeler parking shades across Ahmedabad, Gandhinagar, highways, and Gujarat.",
  },
  {
    q: "Can MJ Fabrication supply structural steelwork for large EPC, energy, infrastructure, and corporate contractors?",
    a: "Yes. As a GST-registered fabrication workshop (GSTIN: 24AFZPP4386C1ZY) operating since 2003 in Nava Naroda, Ahmedabad, we accept subcontract and vendor-empanelment enquiries for industrial sheds, canopies, pipe racks, staircases, gates, railings, and custom welded assemblies. Backed by trusted Naroda, Odhav, and Vatva GIDC vendor partners for CNC cutting, hydraulic bending, galvanizing, and powder coating, we coordinate execution under one clear GST invoice across Gujarat industrial belts including Sanand, Changodar, Vadodara, Bharuch, Surat, Rajkot, Dholera, and Kutch.",
  },
  {
    q: "Which industrial estates and cities do you serve for shed and structural steel fabrication?",
    a: "We regularly serve Nava Naroda, Naroda GIDC, Odhav, Kathwada, Vatva, Sanand, Changodar, Gandhinagar, GIFT City, and Mehsana — and dispatch fabricated steel structures and erection teams across Vadodara, Bharuch, Surat, Rajkot, and industrial corridors across Gujarat.",
  },
  {
    q: "Can I get a quote with just a photo or rough site measurements?",
    a: "Yes! WhatsApp us a photo and rough size at +91 97129 29748 (or email mjfabworld62@gmail.com). We are open Monday to Sunday, 9:00 AM to 7:00 PM, and GST registered (GSTIN: 24AFZPP4386C1ZY).",
  },
  {
    q: "Do you also offer 3D CAD design, CFD simulation, 5-axis CNC/VMC machining, or dairy/pharma SS equipment — including for Texas, USA?",
    a: "Yes — through our combined workflow with sister venture D & K Scientific (https://dandkscientific.com/), also based in Nava Naroda, Ahmedabad. D & K Scientific handles 2D/3D CAD modeling (AutoCAD, SolidWorks, CATIA, Creo, UG NX), ASME/ANSI & AISC/AWS shop drawings, CFD/FEA simulation, 5-axis CNC/VMC job work, tool & die design, and sanitary dairy/food/pharma SS equipment. For Texas, USA and global export buyers, products are designed in CAD by D & K Scientific, fabricated with industrial-grade finishes at MJ Fabrication, and packed for export (brackets, flanges, embedded plates, racks, fixtures, and bolted flat-pack modular kits). Final local code PE stamps remain with a Texas-licensed engineer.",
  },
];

export interface PickerItem {
  id: string;
  label: string;
  image: string;
  tag: string;
}

export const PROJECT_PICKER_ITEMS: PickerItem[] = [
  { id: "shed", label: "Factory / Govt Shed", image: "/assets/hero/mj-industrial-shed.webp", tag: "Sheds" },
  { id: "petrol", label: "Petrol Pump Shade", image: "/assets/hero/mj-petrol-pump-canopy.webp", tag: "Canopy" },
  { id: "parking", label: "Parking / Carport Shade", image: "/assets/hero/mj-entrance-canopies.webp", tag: "Shades" },
  { id: "gazebo", label: "Farmhouse Gazebo", image: "/assets/about/mj-farmhouse-gazebo.webp", tag: "Outdoor" },
  { id: "civic", label: "AMC / GMC Civic Work", image: "/assets/hero/mj-campus-walkway-shade.webp", tag: "Civic" },
  { id: "school", label: "School Campus Work", image: "/assets/gallery/mj-school-window-grills.webp", tag: "Campus" },
  { id: "canopy", label: "Door / Window Canopy", image: "/assets/about/mj-campus-steelwork.webp", tag: "Canopy" },
  { id: "doors", label: "Doors & Window Grills", image: "/assets/projects/mj-ms-safety-door-chokhat.webp", tag: "Building" },
  { id: "gate", label: "Main / Compound Gate", image: "/assets/projects/mj-geometric-compound-gate.webp", tag: "Entrance" },
  { id: "railings", label: "Railings & Staircase", image: "/assets/projects/mj-balcony-railings-detail.webp", tag: "Safety" },
  { id: "racks", label: "Warehouse Storage Racks", image: "/assets/services/mj-warehouse-racks-india.webp", tag: "Storage" },
  { id: "custom", label: "Custom Welded Work", image: "/assets/services/mj-custom-steel-channels.webp", tag: "Custom" },
];
