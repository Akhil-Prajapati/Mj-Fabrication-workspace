import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpDown,
  Bookmark,
  BookmarkCheck,
  MapPin,
  MessageCircle,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { COMPANY, PORTFOLIO_PROJECTS } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import {
  AnimatedCounter,
  MagneticButton,
  SlidingTabs,
  SMOOTH_SPRING,
  TACTILE_SPRING,
  UndoToast,
} from "@/components/motion/IndustrialMotion";
import { SteelCADViewer } from "@/components/motion/SteelCADViewer";
import { ChromaGrid, GlareHover, SplitText } from "@/components/reactbits";

const CATEGORIES = [
  "All",
  "Petrol Pump & Gazebo",
  "AMC, GMC & School",
  "Sheds & Shades",
  "Doors, Windows & Gates",
  "Railings & Racks",
  "Custom Work",
];

type SortKey = "featured" | "alpha";
type ViewMode = "grid" | "chroma";

const Gallery = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("featured");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [undoInfo, setUndoInfo] = useState<{
    id: number;
    message: string;
    removedId: number;
  } | null>(null);

  const toggleSave = (id: number, title: string) => {
    if (savedIds.includes(id)) {
      const shortTitle = title.length > 28 ? `${title.slice(0, 28)}…` : title;
      setSavedIds((prev) => prev.filter((item) => item !== id));
      setUndoInfo({
        id: Date.now(),
        message: `Removed "${shortTitle}"`,
        removedId: id,
      });
    } else {
      setSavedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  const filtered = useMemo(() => {
    const base =
      selectedCategory === "All"
        ? PORTFOLIO_PROJECTS
        : PORTFOLIO_PROJECTS.filter((p) => p.category === selectedCategory);
    const list = [...base];
    if (sortKey === "alpha") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      list.sort((a, b) => a.priorityOrder - b.priorityOrder);
    }
    return list;
  }, [selectedCategory, sortKey]);

  const savedText = PORTFOLIO_PROJECTS.filter((p) => savedIds.includes(p.id))
    .map((p, i) => `${i + 1}. ${p.title} (${p.category})`)
    .join("\n");

  const galleryJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://mjfabrication.in/" },
        { "@type": "ListItem", position: 2, name: "Our Work", item: "https://mjfabrication.in/gallery" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Completed Steelwork Projects | MJ Fabrication Ahmedabad",
      url: "https://mjfabrication.in/gallery",
      about: { "@id": "https://mjfabrication.in/#business" },
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="Completed Steelwork Projects | MJ Fabrication Ahmedabad"
        description="View 20 completed sheds, petrol pump canopies, farmhouse gazebos, campus walkway shades, railings, gates & storage racks in Ahmedabad & Gujarat."
        canonicalUrl="https://mjfabrication.in/gallery"
        jsonLd={galleryJsonLd}
      />
      <Header />

      <main>
        {/* Hero */}
        <section className="relative bg-[#0F172A] text-white overflow-hidden">
          <img
            src="/assets/projects/mj-steel-door-frame.webp"
            alt="Custom steel double door frame and security grill entryway by MJ Fabrication"
            width={1168}
            height={880}
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/90 via-[#0F172A]/70 to-[#0F172A]/40" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-28">
            <div className="max-w-3xl space-y-5">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold">
                1,500+ Completed Projects Since 2003
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                <SplitText text="Our Completed Work" mode="mount" delay={0.05} />
              </h1>
              <p className="text-base sm:text-lg text-[#E2E8F0] leading-relaxed">
                Tap the bookmark icon on any photo you like, then send your saved ideas to us on WhatsApp for a quick estimate.
              </p>
            </div>
          </div>
        </section>

        {/* Animated 3D Models & Mimic Worker Showcase inside Our Work */}
        <section className="py-16 lg:py-20 bg-[#F4F7FC] border-b border-[#DDE5F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10 space-y-2.5">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFF3EB] text-[#C2410C] text-xs font-bold">
                Live 3D Demos · 8 Structures
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
                Explore Our Work in Animated 3D
              </h2>
              <p className="text-sm sm:text-base text-[#475569]">
                Watch our safety-geared worker weld, measure, walk railings, climb stairs, inspect racks, and test our sliding gate.
              </p>
            </div>
            <SteelCADViewer layoutId="gallery-3d-tabs" />
          </div>
        </section>

        {/* Filter + Sort Bar — clean wrapping pills with zero horizontal scrollbar */}
        <section className="py-4 bg-white/95 backdrop-blur-md border-b border-[#DDE5F0] lg:sticky lg:top-[78px] z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-3">
            <SlidingTabs
              items={CATEGORIES.map((c) => ({
                id: c,
                label: c,
                count:
                  c === "All"
                    ? PORTFOLIO_PROJECTS.length
                    : PORTFOLIO_PROJECTS.filter((p) => p.category === c).length,
              }))}
              activeId={selectedCategory}
              onChange={setSelectedCategory}
              layoutId="gallery-filter-pills"
              variant="light"
              ariaLabel="Filter gallery by work type"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="w-4 h-4 text-[#475569] shrink-0" />
                {(
                  [
                    { id: "featured", label: "Recommended" },
                    { id: "alpha", label: "A–Z" },
                  ] as const
                ).map((opt) => (
                  <motion.button
                    key={opt.id}
                    type="button"
                    aria-pressed={sortKey === opt.id}
                    whileTap={{ scale: 0.94 }}
                    transition={TACTILE_SPRING}
                    onClick={() => setSortKey(opt.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0] ${
                      sortKey === opt.id
                        ? "bg-[#1558B0] border-[#1558B0] text-white"
                        : "bg-[#EAF2FD] border-[#CFE0F7] text-[#334155] hover:border-[#1558B0]"
                    }`}
                  >
                    {opt.label}
                  </motion.button>
                ))}
              </div>

              <SlidingTabs
                items={[
                  { id: "grid", label: "Grid" },
                  { id: "chroma", label: "Spotlight" },
                ]}
                activeId={viewMode}
                onChange={(id) => setViewMode(id as ViewMode)}
                layoutId="gallery-view-mode"
                variant="light"
                ariaLabel="Switch gallery view mode"
              />
            </div>
          </div>
        </section>

        {/* Saved Ideas Banner */}
        <AnimatePresence>
          {savedIds.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-[#1558B0] text-white overflow-hidden"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold">
                  {savedIds.length} saved idea{savedIds.length > 1 ? "s" : ""} ready to share
                </span>
                <a
                  href={COMPANY.buildWhatsAppUrl(
                    `Hello MJ Fabrication, I liked these photos and want a similar quote:\n\n${savedText}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("gallery_saved_share", { item_count: savedIds.length })
                  }
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#15803D] hover:bg-[#116932] text-white text-xs font-bold shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send on WhatsApp
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Spacious Project Grid or React Bits ChromaGrid Spotlight Wall */}
        <section className="py-16 lg:py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {viewMode === "chroma" ? (
              <div className="space-y-4">
                <p className="text-xs text-[#475569] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
                  Move your cursor over the wall to reveal full daylight color inside the spotlight — tap any bookmark to save ideas.
                </p>
                <ChromaGrid
                  savedIds={savedIds}
                  onToggleSave={toggleSave}
                  items={filtered.map((p) => ({
                    id: p.id,
                    title: p.title,
                    description: p.description,
                    subtitle: p.materialNote,
                    category: p.category,
                    clientType: p.clientType,
                    location: p.location,
                    image: p.image,
                    alt: `${p.title} in ${p.location}`,
                  }))}
                />
              </div>
            ) : (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              <AnimatePresence mode="popLayout">
                {filtered.map((project) => {
                  const isSaved = savedIds.includes(project.id);
                  return (
                    <motion.article
                      key={project.id}
                      layout="position"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={SMOOTH_SPRING}
                      className="group bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow flex flex-col"
                    >
                      <GlareHover className="h-56">
                        <img
                          src={project.image}
                          alt={`${project.title} in ${project.location}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                          loading="lazy"
                        />
                        <span className="absolute top-4 left-4 z-10 max-w-[calc(100%-76px)] truncate px-3 py-1 rounded-full bg-white/95 text-[#1558B0] text-xs font-bold shadow-sm">
                          {project.category}
                        </span>
                        <motion.button
                          type="button"
                          aria-pressed={isSaved}
                          whileTap={{ scale: 0.88 }}
                          transition={TACTILE_SPRING}
                          onClick={() => toggleSave(project.id, project.title)}
                          aria-label={isSaved ? "Remove saved idea" : "Save idea"}
                          className={`absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0] ${
                            isSaved
                              ? "bg-[#C2410C] text-white"
                              : "bg-white/95 text-[#0F172A] hover:bg-[#1558B0] hover:text-white"
                          }`}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </motion.button>
                      </GlareHover>

                      <div className="p-7 flex-1 flex flex-col justify-between bg-white">
                        <div className="space-y-2.5">
                          <h2 className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                            {project.title}
                          </h2>
                          <p className="text-sm text-[#475569] leading-relaxed">
                            {project.description}
                          </p>
                          <div className="pt-1 text-xs font-semibold text-[#1558B0]">
                            {project.materialNote}
                          </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-[#EDF2F7] flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#64748B]">
                          <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
                            <MapPin className="w-3.5 h-3.5 text-[#EA6A1A] shrink-0" />
                            {project.location}
                          </span>
                          <span>{project.clientType}</span>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
            )}
          </div>
        </section>

        {/* Simple Numbers Band */}
        <section className="py-16 bg-[#F4F7FC] border-t border-[#DDE5F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-center">
            <div className="bg-white border border-[#DDE5F0] rounded-2xl p-5 sm:p-7">
              <div className="font-display text-2xl sm:text-4xl font-extrabold text-[#1558B0]">
                <AnimatedCounter value={1500} suffix="+" />
              </div>
              <div className="text-xs sm:text-sm text-[#475569] mt-1">Projects Completed</div>
            </div>
            <div className="bg-white border border-[#DDE5F0] rounded-2xl p-5 sm:p-7">
              <div className="font-display text-2xl sm:text-4xl font-extrabold text-[#1558B0]">
                <AnimatedCounter value={20} suffix="+" />
              </div>
              <div className="text-xs sm:text-sm text-[#475569] mt-1">Years Experience</div>
            </div>
            <div className="bg-white border border-[#DDE5F0] rounded-2xl p-5 sm:p-7">
              <div className="font-display text-2xl sm:text-4xl font-extrabold text-[#C2410C]">
                Naroda
              </div>
              <div className="text-xs sm:text-sm text-[#475569] mt-1">Ahmedabad Workshop</div>
            </div>
            <div className="bg-white border border-[#DDE5F0] rounded-2xl p-5 sm:p-7">
              <div className="font-display text-2xl sm:text-4xl font-extrabold text-[#1558B0]">
                <AnimatedCounter value={100} suffix="%" />
              </div>
              <div className="text-xs sm:text-sm text-[#475569] mt-1">Right-Gauge Steel</div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-20 bg-[#1558B0] text-white text-center">
          <div className="max-w-2xl mx-auto px-4 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
              Want Something Similar Built?
            </h2>
            <p className="text-base text-[#DBEAFE]">
              Share your photo or rough measurement on WhatsApp — we’ll guide you clearly.
            </p>
            <MagneticButton>
              <a
                href={COMPANY.buildWhatsAppUrl(
                  "Hello MJ Fabrication, I saw your work online and want a quote."
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("click_whatsapp", { source: "gallery_bottom" })}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#15803D] hover:bg-[#116932] text-white font-bold text-sm shadow-lg"
              >
                <MessageCircle className="w-5 h-5" />
                Chat on WhatsApp ({COMPANY.phoneDisplay})
              </a>
            </MagneticButton>
          </div>
        </section>
      </main>

      <UndoToast
        visible={!!undoInfo}
        toastId={undoInfo?.id ?? 0}
        message={undoInfo?.message || ""}
        onUndo={() => {
          if (undoInfo) {
            setSavedIds((prev) =>
              prev.includes(undoInfo.removedId)
                ? prev
                : [...prev, undoInfo.removedId]
            );
          }
          setUndoInfo(null);
        }}
        onDismiss={() => setUndoInfo(null)}
      />

      <Footer />
    </div>
  );
};

export default Gallery;
