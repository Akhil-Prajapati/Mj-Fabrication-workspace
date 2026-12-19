import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { SERVICE_AREAS } from "@/data/companyData";
import { EASE_OUT, RevealHeading } from "../motion/IndustrialMotion";

const GlobalReach = () => {
  return (
    <section className="py-20 lg:py-28 bg-[#1558B0] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold">
            <MapPin className="w-3.5 h-3.5" />
            Ahmedabad · Gandhinagar · Gujarat
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            <RevealHeading>Where We Work &amp; Deliver</RevealHeading>
          </h2>
          <p className="text-base text-[#DBEAFE] leading-relaxed">
            Based in Nava Naroda, Ahmedabad — delivering sheds, shades, grills, railings, racks, and custom steelwork across Gujarat, India, and export markets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SERVICE_AREAS.map((area, idx) => (
            <motion.div
              key={area.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_OUT }}
              className="bg-white/10 border border-white/20 rounded-2xl p-7 flex flex-col justify-between gap-6"
            >
              <div className="space-y-2">
                <h3 className="font-display text-lg font-bold text-white">
                  {area.title}
                </h3>
                <p className="text-sm text-[#DBEAFE] leading-relaxed">
                  {area.note}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {area.areas.map((place) => (
                  <span
                    key={place}
                    className="px-2.5 py-1 rounded-full bg-white/15 text-xs font-medium text-white"
                  >
                    {place}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GlobalReach;
