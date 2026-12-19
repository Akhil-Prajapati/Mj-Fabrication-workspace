import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ScrollExpand, ShinyText } from "@/components/reactbits";
import { MagneticButton } from "@/components/motion/IndustrialMotion";

/**
 * Full-scale architectural scroll-expand showcase featuring MJ Fabrication's
 * wide-span petrol pump steel canopy work. Bridges ServiceStories -> ProcessSection.
 */
const CanopyScrollShowcase = () => {
  return (
    <section className="py-16 lg:py-24 bg-white overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollExpand
          imageSrc="/assets/hero/mj-petrol-pump-canopy.webp"
          imageAlt="Wide-span daylight petrol pump steel canopy shade in Royal Steel Blue and white fascia with structural columns"
          aspectClassName="min-h-[430px] sm:min-h-[440px] lg:h-[520px]"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0F172A]/65 backdrop-blur-md border border-white/25 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-[#EA6A1A]" />
                <ShinyText
                  text="Wide-Span Structural Canopies"
                  baseColor="rgba(255,255,255,0.92)"
                  shineColor="#FFFFFF"
                />
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Petrol Pump Shades, Parking Bays &amp; Farmhouse Gazebos
              </h2>
              <p className="text-sm sm:text-base text-[#E2E8F0] leading-relaxed">
                Clean column-free steel spans engineered for Gujarat heat, monsoon winds, and long-term low maintenance — built and erected by our Nava Naroda team.
              </p>
            </div>

            <MagneticButton className="self-start lg:self-end shrink-0">
              <Link
                to="/contact?scope=Petrol%20Pump%20%2F%20Parking%20Shade"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm shadow-lg transition-colors"
              >
                Get Canopy Estimate
                <ArrowRight className="w-4 h-4" />
              </Link>
            </MagneticButton>
          </div>
        </ScrollExpand>
      </div>
    </section>
  );
};

export default CanopyScrollShowcase;
