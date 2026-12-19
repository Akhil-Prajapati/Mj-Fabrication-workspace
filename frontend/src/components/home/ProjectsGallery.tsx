import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { PORTFOLIO_PROJECTS } from "@/data/companyData";
import {
  MagneticButton,
  RevealHeading,
  SlidingTabs,
  SMOOTH_SPRING,
} from "../motion/IndustrialMotion";
import {
  AccordionGallery,
  GlareHover,
  type AccordionGalleryItem,
} from "../reactbits";

const SIGNATURE_PANELS: AccordionGalleryItem[] = [
  {
    id: "parking-panel",
    eyebrow: "Entrance & Parking",
    title: "Steel & Polycarbonate Canopies",
    description:
      "Heavy welded steel canopy frames with bolted brackets and tinted polycarbonate panels for offices, societies, and homes.",
    image: "/assets/hero/mj-entrance-canopies.webp",
    alt: "Heavy bolted matte-charcoal steel entrance canopy with translucent polycarbonate roof panels",
    location: "Ahmedabad",
    href: "/contact?scope=Parking%20Shade",
  },
  {
    id: "gazebo-panel",
    eyebrow: "Farmhouse Gazebo",
    title: "Farmhouse Gazebos & Pergolas",
    description:
      "Clean powder-coated steel sit-outs and terrace pergolas tailored for Gujarat farmhouses, bungalow gardens, and rooftops.",
    image: "/assets/about/mj-farmhouse-gazebo.webp",
    alt: "Powder-coated matte-charcoal steel farmhouse gazebo and pergola structure on stone patio",
    location: "Gandhinagar",
    href: "/contact?scope=Farmhouse%20Gazebo",
  },
  {
    id: "civic-panel",
    eyebrow: "AMC / GMC & School",
    title: "Walkway & Campus Canopies",
    description:
      "Sturdy cantilevered walkway shades, school assembly sheds, and public civic steelwork fitted by our safety-geared crew.",
    image: "/assets/hero/mj-campus-walkway-shade.webp",
    alt: "AMC GMC school walkway steel shade canopy with safety-geared installers",
    location: "Ahmedabad & Gandhinagar",
    href: "/contact?scope=AMC%2C%20GMC%20%26%20School%20Work",
  },
  {
    id: "stairs-panel",
    eyebrow: "Staircases & Railings",
    title: "Heavy MS Staircases & Handrails",
    description:
      "Powder-coated exterior steel staircases, stringer beams, and tubular handrails built for campuses, factories, and commercial buildings.",
    image: "/assets/gallery/mj-ms-staircase-railing.webp",
    alt: "Fabricated exterior mild steel staircase with charcoal tubular handrails mounted on building wall",
    location: "Chandkheda",
    href: "/contact?scope=Railings%20%26%20Staircases",
  },
  {
    id: "doors-panel",
    eyebrow: "Steel Doors & Frames",
    title: "MS Safety Doors & Chokhat Frames",
    description:
      "Clean fabricated pressed-steel door frames and geometric ventilation grill safety doors built for homes, offices, and industrial units.",
    image: "/assets/projects/mj-ms-safety-door-chokhat.webp",
    alt: "Fabricated charcoal-grey mild steel safety door and pressed-steel chokhat frame in building corridor",
    location: "Sanand Road",
    href: "/contact?scope=Doors%20%26%20Window%20Grills",
  },
];

// Default "All" grid shows 6 distinct, approved project photos not repeated in the panels above
const HOME_DEFAULT_IDS = [4, 9, 10, 16, 15, 17];

const CATEGORIES = [
  "All",
  "Petrol Pump & Gazebo",
  "AMC, GMC & School",
  "Sheds & Shades",
  "Doors, Windows & Gates",
  "Railings & Racks",
  "Custom Work",
];

const ProjectsGallery = () => {
  const [category, setCategory] = useState("All");

  const items = useMemo(() => {
    if (category === "All") {
      return PORTFOLIO_PROJECTS.filter((p) => HOME_DEFAULT_IDS.includes(p.id));
    }
    return PORTFOLIO_PROJECTS.filter((p) => p.category === category).slice(0, 6);
  }, [category]);

  return (
    <section className="py-20 lg:py-28 bg-[#F4F7FC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
            Our Completed Work
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight">
            <RevealHeading>Real Projects Across Gujarat</RevealHeading>
          </h2>
          <p className="text-base text-[#475569] leading-relaxed">
            Hover or tap any panel below to explore our signature work — then filter more projects across Ahmedabad, Gandhinagar &amp; Gujarat.
          </p>
        </div>

        {/* React Bits AccordionGallery — 5 expanding signature work panels */}
        <AccordionGallery items={SIGNATURE_PANELS} className="mb-14" />

        {/* Rule 02 Wrapping Pill Filter Tabs — zero scrollbars on every screen size */}
        <div className="mb-12">
          <SlidingTabs
            items={CATEGORIES.map((c) => ({ id: c, label: c }))}
            activeId={category}
            onChange={setCategory}
            layoutId="home-work-filter"
            variant="light"
            ariaLabel="Filter completed work by category"
          />
        </div>

        {/* Rule 10 Animated Layout Sorting / Filtering Grid */}
        <span className="sr-only" aria-live="polite">
          {`Showing ${items.length} project${items.length === 1 ? "" : "s"} in ${category}`}
        </span>
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {items.map((project) => (
              <motion.article
                key={project.id}
                layout="position"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={SMOOTH_SPRING}
                className="group bg-white border border-[#DDE5F0] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow flex flex-col"
              >
                <GlareHover className="h-56 bg-[#EAF2FD]">
                  <img
                    src={project.image}
                    alt={`${project.title} in ${project.location}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    loading="lazy"
                  />
                  <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-white/95 text-[#1558B0] text-xs font-bold shadow-sm">
                    {project.category}
                  </span>
                </GlareHover>

                <div className="p-7 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <h3 className="font-display text-lg font-bold text-[#0F172A] leading-snug group-hover:text-[#1558B0] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#EDF2F7] flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#475569]">
                    <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
                      <MapPin className="w-3.5 h-3.5 text-[#EA6A1A] shrink-0" />
                      {project.location}
                    </span>
                    <span>{project.clientType}</span>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="text-center mt-14">
          <MagneticButton>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#1558B0] hover:bg-[#0F448B] text-white font-bold text-sm shadow-md transition-colors"
            >
              View All {PORTFOLIO_PROJECTS.length} Projects
              <ArrowRight className="w-4 h-4" />
            </Link>
          </MagneticButton>
        </div>
      </div>
    </section>
  );
};

export default ProjectsGallery;
