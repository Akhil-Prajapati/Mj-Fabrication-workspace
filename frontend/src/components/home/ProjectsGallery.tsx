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

const CATEGORIES = [
  "All",
  "Sheds & Shades",
  "Doors, Windows & Grills",
  "Railings & Staircases",
  "Industrial Racks",
  "Custom Work",
];

const ProjectsGallery = () => {
  const [category, setCategory] = useState("All");

  const items = useMemo(() => {
    const filtered =
      category === "All"
        ? PORTFOLIO_PROJECTS
        : PORTFOLIO_PROJECTS.filter((p) => p.category === category);
    return filtered.slice(0, 6);
  }, [category]);

  return (
    <section className="py-20 lg:py-28 bg-[#F4F7FC] border-t border-[#DDE5F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
            Our Completed Work
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight">
            <RevealHeading>Real Projects Across Gujarat</RevealHeading>
          </h2>
          <p className="text-base text-[#475569] leading-relaxed">
            Industrial sheds, full building steel packages, railings, racks, and custom parts delivered on schedule.
          </p>
        </div>

        {/* Rule 02 Sliding Filter Tabs */}
        <div className="mb-12 overflow-x-auto pb-1">
          <SlidingTabs
            items={CATEGORIES.map((c) => ({ id: c, label: c }))}
            activeId={category}
            onChange={setCategory}
            layoutId="home-work-filter"
            variant="light"
          />
        </div>

        {/* Rule 10 Animated Layout Sorting / Filtering Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {items.map((project) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={SMOOTH_SPRING}
                className="group bg-white border border-[#DDE5F0] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow flex flex-col"
              >
                <div className="relative h-56 overflow-hidden bg-[#EAF2FD]">
                  <img
                    src={project.image}
                    alt={`${project.title} in ${project.location}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 text-[#1558B0] text-xs font-bold shadow-sm">
                    {project.category}
                  </span>
                </div>

                <div className="p-7 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <h3 className="font-display text-lg font-bold text-[#0F172A] leading-snug group-hover:text-[#1558B0] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#EDF2F7] flex items-center justify-between text-xs font-medium text-[#64748B]">
                    <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
                      <MapPin className="w-3.5 h-3.5 text-[#EA6A1A]" />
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
