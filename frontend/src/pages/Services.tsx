import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, MessageCircle, Mail } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MachineryInfrastructure from "@/components/home/MachineryInfrastructure";
import { RFQScopeBuilder } from "@/components/home/RFQScopeBuilder";
import ProcessSection from "@/components/home/ProcessSection";
import SEO from "@/components/SEO";
import { COMPANY, CORE_SERVICES } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import {
  EASE_OUT,
  MagneticButton,
  SlidingTabs,
} from "@/components/motion/IndustrialMotion";
import { GlareHover } from "@/components/reactbits";
import { GsapPageBanner } from "@/components/motion/GsapPageBanner";
import { renderWithSvgFlags } from "@/components/ui/CountryFlag";

const Services = () => {
  const [filter, setFilter] = useState("all");

  const visible =
    filter === "all"
      ? CORE_SERVICES
      : CORE_SERVICES.filter((s) => s.id === filter);

  const servicesJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://mjfabrication.in/" },
        { "@type": "ListItem", position: 2, name: "Services", item: "https://mjfabrication.in/services" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Fabrication Services in Ahmedabad & Gujarat | MJ Fabrication",
      url: "https://mjfabrication.in/services",
      about: { "@id": "https://mjfabrication.in/#business" },
      mainEntity: {
        "@type": "OfferCatalog",
        name: "Steel Fabrication Services",
        itemListElement: CORE_SERVICES.map((s) => ({
          "@type": "Offer",
          url: `https://mjfabrication.in/services#${s.id}`,
          itemOffered: {
            "@type": "Service",
            name: s.title,
            description: s.summary,
            provider: { "@id": "https://mjfabrication.in/#business" },
            areaServed: ["Ahmedabad", "Gandhinagar", "Gujarat"],
          },
        })),
      },
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="Steel Fabrication Services in Ahmedabad | MJ Fab"
        description="Steel fabrication in Ahmedabad: industrial sheds, canopies, storage racks, railings, doors, gates and custom welded assemblies."
        keywords="steel fabrication services 2027, industrial shed fabrication 2027, petrol pump canopy rates 2027, warehouse storage racks 2027, metal building framing Texas, fabrication sale 2027 Gujarat, MJ Fabrication"
        canonicalUrl="https://mjfabrication.in/services"
        jsonLd={servicesJsonLd}
      />
      <Header />

      <main>
        {/* GSAP Diagonal-Bevel Banner */}
        <GsapPageBanner
          imageSrc="/assets/hero/mj-entrance-canopies.webp"
          imageAlt="Heavy bolted matte-charcoal steel entrance canopy with translucent polycarbonate panels by MJ Fabrication"
          imageWidth={1344}
          imageHeight={756}
          imageOpacityClass="opacity-40"
          badge="D&K Scientific CAD → MJ Fabrication Manufacturing (India)"
          title="Steel Fabrication & Manufacturing Services"
          description="From industrial sheds, metal building framing, commercial canopies, and storage racks to custom welded brackets and assemblies — engineered in CAD by D&K Scientific and manufactured in India by MJ Fabrication for Houston, Dallas–Fort Worth, and global inquiries."
          preset="bevel-diagonal"
        />

        {/* Filter Bar — wraps cleanly with zero horizontal scrollbar */}
        <section className="py-4 bg-white/95 backdrop-blur-md border-b border-[#DDE5F0] lg:sticky lg:top-[78px] z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SlidingTabs
              items={[
                { id: "all", label: "All Services" },
                ...CORE_SERVICES.map((s) => ({ id: s.id, label: s.shortLabel })),
              ]}
              activeId={filter}
              onChange={setFilter}
              layoutId="services-page-tabs"
              variant="light"
              ariaLabel="Filter services"
            />
          </div>
        </section>

        {/* Spacious Alternating Cards */}
        <section className="py-20 lg:py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {visible.map((service, idx) => {
              const Icon = service.icon;
              const reverse = idx % 2 === 1;

              return (
                <motion.article
                  key={service.id}
                  id={service.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 scroll-mt-36"
                >
                  <GlareHover
                    className={`lg:col-span-5 h-64 sm:h-80 lg:h-full lg:min-h-[320px] ${
                      reverse ? "lg:order-2" : ""
                    }`}
                  >
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-[#1558B0] text-xs font-bold shadow-sm">
                      {renderWithSvgFlags(service.badge)}
                    </span>
                  </GlareHover>

                  <div
                    className={`lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between gap-6 ${
                      reverse ? "lg:order-1" : ""
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#1558B0] text-white flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-bold text-[#C2410C] bg-[#FFF3EB] px-3 py-1 rounded-full">
                          Typical time: {service.typicalTime}
                        </span>
                      </div>

                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                        {renderWithSvgFlags(service.title)}
                      </h2>

                      <p className="text-base text-[#475569] leading-relaxed">
                        {renderWithSvgFlags(service.description)}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        {service.highlights.map((h) => (
                          <div
                            key={h}
                            className="flex items-start gap-2.5 text-sm text-[#0F172A]"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#1558B0] shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                        <div className="bg-white border border-[#DDE5F0] rounded-2xl p-4 space-y-1">
                          <div className="text-[11px] font-bold text-[#1558B0] uppercase tracking-wider">
                            Materials Used
                          </div>
                          <div className="text-xs text-[#334155] leading-relaxed">
                            {service.materialSpec}
                          </div>
                        </div>
                        <div className="bg-white border border-[#DDE5F0] rounded-2xl p-4 space-y-1">
                          <div className="text-[11px] font-bold text-[#1558B0] uppercase tracking-wider">
                            Finishing Options
                          </div>
                          <div className="text-xs text-[#334155] leading-relaxed">
                            {service.finishSpec}
                          </div>
                        </div>
                        <div className="bg-white border border-[#DDE5F0] rounded-2xl p-4 space-y-1">
                          <div className="text-[11px] font-bold text-[#C2410C] uppercase tracking-wider">
                            Best Suited For
                          </div>
                          <div className="text-xs text-[#334155] leading-relaxed">
                            {service.bestFor}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-5 border-t border-[#DDE5F0] flex flex-wrap items-center gap-4">
                      <MagneticButton>
                        <Link
                          to={`/contact?scope=${encodeURIComponent(service.shortLabel)}`}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1558B0] hover:bg-[#0F448B] text-white text-sm font-bold shadow-sm transition-colors"
                        >
                          Get Quote <ArrowRight className="w-4 h-4" />
                        </Link>
                      </MagneticButton>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>

        <RFQScopeBuilder />
        <ProcessSection />
        <MachineryInfrastructure topColor="#FFFFFF" bottomColor="#1558B0" />

        {/* Friendly Bottom CTA */}
        <section className="py-20 bg-[#1558B0] text-white text-center">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
              Ready to Start Your Project?
            </h2>
            <p className="text-base text-[#DBEAFE] leading-relaxed">
              Send a site photo, measurement, or drawing on WhatsApp or Email. We reply within 24 hours.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <MagneticButton>
                <a
                  href={COMPANY.buildWhatsAppUrl(
                    "Hello MJ Fabrication, I would like a quote."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("click_whatsapp", { source: "services_cta" })}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#15803D] hover:bg-[#116932] text-white font-bold text-sm shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Quote
                </a>
              </MagneticButton>
              <a
                href={COMPANY.buildMailtoUrl("Quote Request - MJ Fabrication")}
                onClick={() => trackEvent("click_email", { source: "services_cta" })}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#1558B0] hover:bg-[#EAF2FD] font-bold text-sm shadow-md"
              >
                <Mail className="w-4 h-4" />
                Email Us
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Services;
