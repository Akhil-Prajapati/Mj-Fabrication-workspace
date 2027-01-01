import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Hammer,
  MapPin,
  MessageCircle,
  Phone,
  Ruler,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { COMPANY } from "@/data/companyData";
import { renderWithSvgFlags } from "@/components/ui/CountryFlag";
import { trackEvent } from "@/lib/analytics";
import {
  ensureGsapRegistered,
  gsap,
  GSAP_EASE,
  GSAP_MEDIA,
} from "@/lib/gsapSetup";
import { RevealHeading } from "../motion/IndustrialMotion";

const CORE_SERVICES = [
  {
    title: "Industrial & Government Sheds",
    desc: "Wide-span factory sheds, truss roofing structures, and AMC/GMC civic steelwork engineered for Gujarat weather.",
    image: "/assets/services/mj-gidc-shed-erection.webp",
    alt: "Mild steel industrial shed portal frame erected on concrete plinth under clear daylight",
    href: "/services",
  },
  {
    title: "Canopies, Shades & Gazebos",
    desc: "Petrol pump canopies, car parking shades, terrace pergolas, and custom farmhouse gazebos built to size.",
    image: "/assets/about/mj-farmhouse-gazebo.webp",
    alt: "Custom mild steel farmhouse gazebo pergola with louvered roof in garden",
    href: "/services",
  },
  {
    title: "Doors, Grills & Staircases",
    desc: "Fabricated MS safety doors, chokhat frames, institutional window grills, balcony railings, and heavy staircases.",
    image: "/assets/gallery/mj-ms-staircase-railing.webp",
    alt: "Exterior powder-coated mild steel staircase with tubular handrails on institutional building",
    href: "/services",
  },
  {
    title: "Racks, Custom & Export Steel",
    desc: "Heavy-duty pipe storage racks, brackets, channels, and CAD-to-export industrial-grade hardware for 🇮🇳 Gujarat & 🇺🇸 Texas, USA.",
    image: "/assets/services/mj-warehouse-racks-india.webp",
    alt: "Cantilevered mild steel storage racks inside ventilated Indian industrial shed",
    href: "/services",
  },
];

const FEATURED_PROJECTS = [
  {
    title: "Campus Walkway Canopy",
    category: "Civic & School",
    desc: "Cantilevered steel walkway shade fabricated and installed with full safety-geared crew.",
    image: "/assets/hero/mj-campus-walkway-shade.webp",
    alt: "Institutional walkway steel canopy with safety-geared crew",
  },
  {
    title: "Commercial Entrance Canopy",
    category: "Canopies & Shades",
    desc: "Bolted mild steel and glass entrance overhang designed for clean commercial frontage.",
    image: "/assets/hero/mj-entrance-canopies.webp",
    alt: "Cantilevered mild steel and glass commercial entrance canopy",
  },
  {
    title: "Heavy Sliding Main Gate",
    category: "Gates & Entrances",
    desc: "Matte charcoal rectangular-tube sliding gate mounted cleanly between compound walls.",
    image: "/assets/projects/mj-indian-compound-gate.webp",
    alt: "Dark charcoal mild steel sliding compound gate on ground track",
  },
  {
    title: "MS Safety Door & Chokhat",
    category: "Doors & Frames",
    desc: "Pressed-steel door frame with geometric ventilation grille in powder-coated finish.",
    image: "/assets/projects/mj-ms-safety-door-chokhat.webp",
    alt: "Fabricated mild steel safety door and pressed-steel chokhat frame in corridor",
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Inquiry & Site Photo",
    desc: "Share your requirement, photo, or rough size on WhatsApp, call, or email.",
    icon: FileText,
  },
  {
    step: "02",
    title: "Site Measure & Quote",
    desc: "On-site measurement with a clear written estimate covering steel gauge and finish.",
    icon: Ruler,
  },
  {
    step: "03",
    title: "Fabrication & Coating",
    desc: "In-house welding in Nava Naroda with trusted local GIDC partners for CNC, bending, or coating.",
    icon: Hammer,
  },
  {
    step: "04",
    title: "Quality Check & Delivery",
    desc: "Weld and dimension check followed by safe delivery and neat on-site installation.",
    icon: ClipboardCheck,
  },
];

const WHY_PILLARS = [
  {
    title: "Right-Gauge Steel",
    desc: "Specified pipe and plate thickness verified before cutting and welding.",
    icon: ShieldCheck,
  },
  {
    title: "Single-Bill Coordination",
    desc: "In-house fabrication paired with vetted Ahmedabad partners for coating and CNC work.",
    icon: CheckCircle2,
  },
  {
    title: "24-Hour Quote Reply",
    desc: "Direct communication from workshop team with honest pricing and timelines.",
    icon: Clock,
  },
  {
    title: "Gujarat-Wide Delivery",
    desc: "Serving Nava Naroda, Ahmedabad, Gandhinagar, GIDC belts, and across Gujarat.",
    icon: Truck,
  },
];

export const HomeCoreServices = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    ensureGsapRegistered();
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add(
      { isDesktop: GSAP_MEDIA.desktop, reduced: GSAP_MEDIA.reduced },
      (ctx) => {
        const { isDesktop, reduced } = ctx.conditions as {
          isDesktop: boolean;
          reduced: boolean;
        };
        if (reduced) return;

        const cards = section.querySelectorAll<HTMLElement>(".gsap-service-card");
        const imgs = section.querySelectorAll<HTMLElement>(".gsap-service-img");

        gsap.fromTo(
          cards,
          { clipPath: "inset(10% 0% 0% 0%)", y: isDesktop ? 28 : 16, opacity: 0.25 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            opacity: 1,
            stagger: 0.08,
            ease: GSAP_EASE.shutter,
            duration: 0.75,
            clearProps: "transform",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              once: true,
            },
          }
        );

        // Subtle continuous zoom-out scrub across the card photography
        imgs.forEach((img) => {
          gsap.fromTo(
            img,
            { scale: isDesktop ? 1.12 : 1.06 },
            {
              scale: 1.0,
              ease: "none",
              scrollTrigger: {
                trigger: img,
                start: "top bottom",
                end: "bottom 35%",
                scrub: 0.6,
              },
            }
          );
        });
      },
      section
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-14 lg:py-20 bg-[#F4F7FC] border-t border-[#DDE5F0] overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
              Core Services · B2B, Fuel Stations &amp; EPC
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              <RevealHeading>Steel Fabrication Built for Real Sites</RevealHeading>
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              GST-ready fabrication partner for petrol pump canopy shades, industrial sheds, EV/parking structures, civic campuses, and corporate or EPC infrastructure contractors across Gujarat.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1558B0] hover:text-[#0F448B] transition-colors shrink-0"
          >
            View all services <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CORE_SERVICES.map((item) => (
            <Link
              key={item.title}
              to={item.href}
              className="gsap-service-card group bg-white border border-[#DDE5F0] rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-[#1558B0]/40 transition-all flex flex-col will-change-[transform,clip-path]"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#EAF2FD]">
                <img
                  src={item.image}
                  alt={item.alt}
                  width={1344}
                  height={756}
                  loading="lazy"
                  className="gsap-service-img w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 will-change-transform"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <h3 className="font-display text-base font-bold text-[#0F172A] group-hover:text-[#1558B0] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {renderWithSvgFlags(item.desc)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1558B0]">
                  Learn more <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export const HomeFeaturedProjects = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    ensureGsapRegistered();
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add(
      { isDesktop: GSAP_MEDIA.desktop, reduced: GSAP_MEDIA.reduced },
      (ctx) => {
        const { isDesktop, reduced } = ctx.conditions as {
          isDesktop: boolean;
          reduced: boolean;
        };
        if (reduced) return;

        const cards = section.querySelectorAll<HTMLElement>(".gsap-project-card");
        cards.forEach((card, i) => {
          // Alternating subtle opposing parallax on desktop while scrolling past
          if (isDesktop) {
            gsap.fromTo(
              card,
              { y: i % 2 === 0 ? 22 : -8 },
              {
                y: i % 2 === 0 ? -12 : 12,
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top bottom",
                  end: "center 35%",
                  scrub: 0.7,
                },
              }
            );
          }

          gsap.fromTo(
            card,
            { clipPath: "inset(0% 10% 0% 0%)", opacity: 0.3 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: 0.75,
              delay: i * 0.06,
              ease: GSAP_EASE.shutter,
              scrollTrigger: {
                trigger: section,
                start: "top 82%",
                once: true,
              },
            }
          );
        });
      },
      section
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-14 lg:py-20 bg-[#F4F7FC] overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-[#FFF3EB] text-[#C2410C] text-xs font-bold">
              Selected Work
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              <RevealHeading>Featured Fabrication Categories</RevealHeading>
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1558B0] hover:text-[#0F448B] transition-colors shrink-0"
          >
            Browse full portfolio &amp; 3D studio <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURED_PROJECTS.map((project) => (
            <Link
              key={project.title}
              to="/gallery"
              className="gsap-project-card group bg-white border border-[#DDE5F0] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col will-change-[transform,clip-path]"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#0F172A]">
                <img
                  src={project.image}
                  alt={project.alt}
                  width={1344}
                  height={756}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#1558B0]">
                  {project.category}
                </div>
                <h3 className="font-display text-base font-bold text-[#0F172A] group-hover:text-[#1558B0] transition-colors">
                  {project.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {project.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export const HomeProcessStrip = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    ensureGsapRegistered();
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add(
      { isDesktop: GSAP_MEDIA.desktop, reduced: GSAP_MEDIA.reduced },
      (ctx) => {
        const { isDesktop, reduced } = ctx.conditions as {
          isDesktop: boolean;
          reduced: boolean;
        };
        if (reduced) return;

        // Scrubbed horizontal steel beam connector linking steps 01 -> 04
        if (beamRef.current && isDesktop) {
          gsap.fromTo(
            beamRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top 78%",
                end: "center 52%",
                scrub: 0.55,
              },
            }
          );
        }

        const steps = section.querySelectorAll<HTMLElement>(".gsap-step-card");
        gsap.fromTo(
          steps,
          { y: 18, opacity: 0.9 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            duration: 0.6,
            ease: GSAP_EASE.draft,
            clearProps: "transform",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              once: true,
            },
          }
        );
      },
      section
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-14 lg:py-20 bg-white border-t border-[#DDE5F0] overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
              How We Work
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              <RevealHeading>Simple 4-Step Delivery Process</RevealHeading>
            </h2>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1558B0] hover:text-[#0F448B] transition-colors shrink-0"
          >
            See full workflow <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Scrubbed steel connector track (desktop) */}
        <div
          aria-hidden="true"
          className="hidden lg:block w-full h-[2px] bg-[#E2E8F0] rounded-full mb-5 overflow-hidden"
        >
          <div
            ref={beamRef}
            className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#1558B0] via-[#0077E6] to-[#EA6A1A]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROCESS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="gsap-step-card rounded-2xl bg-[#F4F7FC] border border-[#DDE5F0] p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-[#1558B0] text-white flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="font-display text-sm font-extrabold text-[#1558B0]/60 tabular-nums">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#0F172A]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const WhyMJBand = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    ensureGsapRegistered();
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add(GSAP_MEDIA.motionOk, () => {
      if (ruleRef.current) {
        gsap.fromTo(
          ruleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 86%",
              end: "top 48%",
              scrub: 0.6,
            },
          }
        );
      }

      gsap.fromTo(
        section.querySelectorAll(".gsap-why-card"),
        { y: 16, opacity: 0.9 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.06,
          duration: 0.55,
          ease: GSAP_EASE.draft,
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 82%",
            once: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-12 lg:py-16 bg-[#0F172A] text-white overflow-x-clip"
    >
      <div
        ref={ruleRef}
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[2px] origin-left bg-gradient-to-r from-[#1558B0] via-[#0077E6] to-[#EA6A1A]"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-[#93C5FD]">
              <MapPin className="w-3.5 h-3.5" />
              Nava Naroda · Ahmedabad · Gandhinagar · Gujarat
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Why Choose MJ Fabrication
            </h2>
          </div>
          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#93C5FD] hover:text-white transition-colors shrink-0"
          >
            About &amp; service areas <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WHY_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="gsap-why-card rounded-2xl bg-white/5 border border-white/10 p-5 space-y-2"
              >
                <Icon className="w-5 h-5 text-[#EA6A1A]" />
                <h3 className="font-display text-base font-bold text-white">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#CBD5E1] leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const HomeFinalCTA = () => {
  const cardRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    ensureGsapRegistered();
    const card = cardRef.current;
    if (!card) return;

    const mm = gsap.matchMedia();
    mm.add(GSAP_MEDIA.motionOk, () => {
      gsap.fromTo(
        card,
        { scale: 0.96, y: 18 },
        {
          scale: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: card,
            start: "top 92%",
            end: "top 58%",
            scrub: 0.6,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section className="py-12 lg:py-16 bg-white border-t border-[#DDE5F0] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={cardRef}
          className="rounded-3xl bg-[#1558B0] text-white p-8 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md will-change-transform"
        >
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready for a Clear, Honest Steelwork Quote?
            </h2>
            <p className="text-sm sm:text-base text-[#DBEAFE] leading-relaxed">
              Visit or contact our Nava Naroda, Ahmedabad workshop — share a photo or rough size and we reply within 24 hours.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-xs text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Nava Naroda, Ahmedabad, Gujarat
              </span>
              <a
                href={`tel:+${COMPANY.phoneRaw}`}
                onClick={() => trackEvent("click_phone", { source: "home_cta" })}
                className="inline-flex items-center gap-1.5 hover:text-white underline-offset-2 hover:underline"
              >
                <Phone className="w-3.5 h-3.5" /> {COMPANY.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
            <Link
              to="/contact#quote-form"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#1558B0] hover:bg-[#EAF2FD] font-bold text-sm transition-colors"
            >
              Request a Quote <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={COMPANY.buildWhatsAppUrl(
                "Hello MJ Fabrication, I would like a free quote for my project."
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("click_whatsapp", { source: "home_cta" })}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#15803D] hover:bg-[#116932] text-white font-bold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
