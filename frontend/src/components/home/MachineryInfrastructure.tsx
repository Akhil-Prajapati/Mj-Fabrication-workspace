import { useLayoutEffect, useRef } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Hammer, Handshake, ShieldCheck, Truck } from "lucide-react";
import { VENDOR_SUPPORT_PILLARS } from "@/data/companyData";
import {
  ensureGsapRegistered,
  gsap,
  GSAP_EASE,
  GSAP_MEDIA,
} from "@/lib/gsapSetup";
import {
  EASE_OUT,
  RevealHeading,
  SpotlightSurface,
} from "../motion/IndustrialMotion";
import { ArchitecturalDivider } from "../motion/SectionTransitions";
import { Noise, ShinyText, TiltedCard } from "../reactbits";

const ICONS = [Hammer, Handshake, Truck, ShieldCheck];

const MachineryInfrastructure = ({
  topColor = "#FFFFFF",
  bottomColor = "#F4F7FC",
}: {
  topColor?: string;
  bottomColor?: string;
}) => {
  const reticleRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    ensureGsapRegistered();
    const el = reticleRef.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(GSAP_MEDIA.motionOk, () => {
      gsap.fromTo(
        el.children,
        { scale: 0.55, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: GSAP_EASE.draft,
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            once: true,
          },
        }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="relative bg-[#0F172A] text-white overflow-x-clip">
      <Noise opacity={0.045} />
      <ArchitecturalDivider
        topColor={topColor}
        bottomColor="#0F172A"
        variant="slant-left"
        accentLine
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-16 lg:mb-20">
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#1558B0]/40 border border-[#60A5FA]/35 text-xs font-bold">
              <ShinyText
                text="Quality & Local Ahmedabad Vendor Support"
                baseColor="rgba(147, 197, 253, 0.9)"
                shineColor="#FFFFFF"
                speedSeconds={6.5}
              />
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              <RevealHeading>Measured Carefully. Built With Trusted Local Partners.</RevealHeading>
            </h2>
            <p className="text-base text-[#CBD5E1] leading-relaxed">
              Every project is welded, aligned, and checked in our Nava Naroda workshop — backed by reliable Ahmedabad &amp; Gujarat vendor partners for steel sourcing, powder coating, galvanizing, bending, and laser-cut designs.
            </p>
          </div>

          <div className="lg:col-span-6">
            <TiltedCard maxTilt={4} className="rounded-3xl">
              <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl">
                <img
                  src="/assets/manufacturing/mj-workshop-inspection.webp"
                  alt="Fabrication supervisor checking dimensions and fillet weld on steel gusset bracket"
                  width={1344}
                  height={756}
                  loading="lazy"
                  className="w-full h-64 sm:h-72 object-cover"
                />
                {/* Crisp aspect-ratio-independent corner reticle brackets animated by GSAP */}
                <div
                  ref={reticleRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4"
                >
                  <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#FDBA74] rounded-tl-sm" />
                  <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#FDBA74] rounded-tr-sm" />
                  <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#FDBA74] rounded-bl-sm" />
                  <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#FDBA74] rounded-br-sm" />
                </div>
                <div className="bg-[#172033] border-t border-white/10 px-5 py-3.5 flex flex-wrap gap-2">
                  {["Exact Site Size", "Clean Welds", "Primer & Finish Check"].map((t) => (
                    <span
                      key={t}
                      className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </TiltedCard>
          </div>
        </div>

        {/* Equal-height 4-pillar grid with forwarded flex wrapper */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {VENDOR_SUPPORT_PILLARS.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_OUT }}
                className="h-full"
              >
                <SpotlightSurface
                  spotlightColor="rgba(96, 165, 250, 0.14)"
                  className="bg-[#172033] border border-white/10 rounded-2xl p-7 sm:p-8 h-full"
                  innerClassName="flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#1558B0] text-white flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-3 py-1 rounded-full bg-white/10 text-[#93C5FD] text-xs font-semibold">
                        {item.tag}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-white leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-sm text-[#CBD5E1] leading-relaxed">
                      {item.desc}
                    </p>

                    <ul className="space-y-2 pt-1">
                      {item.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5 text-sm text-[#E2E8F0]">
                          <CheckCircle2 className="w-4 h-4 text-[#FDBA74] shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-5 border-t border-white/10 flex items-baseline gap-2.5">
                    <span className="font-display text-2xl font-extrabold text-[#FDBA74]">
                      {item.statLabel}
                    </span>
                    <span className="text-xs text-[#94A3B8]">
                      {item.statDetail}
                    </span>
                  </div>
                </SpotlightSurface>
              </motion.div>
            );
          })}
        </div>
      </div>

      <ArchitecturalDivider
        topColor="#0F172A"
        bottomColor={bottomColor}
        variant="slant-right"
      />
    </section>
  );
};

export default MachineryInfrastructure;
