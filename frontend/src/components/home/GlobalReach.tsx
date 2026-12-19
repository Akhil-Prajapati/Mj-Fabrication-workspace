import { MapPin } from "lucide-react";
import { SERVICE_AREAS } from "@/data/companyData";
import { RevealHeading, SpotlightSurface } from "../motion/IndustrialMotion";
import { ArchitecturalDivider } from "../motion/SectionTransitions";
import { AnimatedContent, Noise } from "../reactbits";

const GlobalReach = ({
  topColor = "#FFFFFF",
  bottomColor = "#F4F7FC",
}: {
  topColor?: string;
  bottomColor?: string;
}) => {
  return (
    <section className="relative bg-[#1558B0] text-white overflow-x-clip">
      <Noise opacity={0.032} />
      <ArchitecturalDivider
        topColor={topColor}
        bottomColor="#1558B0"
        variant="slant-left"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="max-w-2xl mb-14 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold">
            <MapPin className="w-3.5 h-3.5" />
            Ahmedabad · Gandhinagar · Gujarat
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            <RevealHeading>Where We Work &amp; Deliver</RevealHeading>
          </h2>
          <p className="text-base text-[#DBEAFE] leading-relaxed">
            Based in Nava Naroda, Ahmedabad — delivering sheds, petrol pump &amp; parking shades, farm gazebos, AMC/GMC &amp; school steelwork across Gujarat, India, and export markets.
          </p>
        </div>

        {/* Restrained Magic-Bento-inspired Spotlight Grid (zero neon/rainbow) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
          {SERVICE_AREAS.map((area, idx) => (
            <AnimatedContent key={area.title} delay={idx * 0.06} className="h-full">
              <SpotlightSurface
                spotlightColor="rgba(255, 255, 255, 0.14)"
                className="bg-white/10 border border-white/20 hover:border-white/40 rounded-3xl p-7 sm:p-8 h-full transition-colors"
                innerClassName="flex flex-col justify-between gap-6"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-xl font-bold text-white">
                      {area.title}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#0F172A]/35 text-[#FDBA74] text-xs font-bold tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="text-sm text-white/95 leading-relaxed">
                    {area.note}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-white/15">
                  {area.areas.map((place) => (
                    <span
                      key={place}
                      className="px-3 py-1 rounded-full bg-white/15 text-xs font-medium text-white"
                    >
                      {place}
                    </span>
                  ))}
                </div>
              </SpotlightSurface>
            </AnimatedContent>
          ))}
        </div>
      </div>

      <ArchitecturalDivider
        topColor="#1558B0"
        bottomColor={bottomColor}
        variant="slant-right"
      />
    </section>
  );
};

export default GlobalReach;
