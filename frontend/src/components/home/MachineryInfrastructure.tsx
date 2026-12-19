import { motion } from "framer-motion";
import { CheckCircle2, Hammer, Handshake, ShieldCheck, Truck } from "lucide-react";
import { VENDOR_SUPPORT_PILLARS } from "@/data/companyData";
import {
  EASE_OUT,
  RevealHeading,
  SpotlightSurface,
} from "../motion/IndustrialMotion";

const ICONS = [Hammer, Handshake, Truck, ShieldCheck];

const MachineryInfrastructure = () => {
  return (
    <section className="py-20 lg:py-28 bg-[#0F172A] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-16 space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#1558B0]/35 border border-[#60A5FA]/35 text-[#93C5FD] text-xs font-bold">
            Workshop + Local Ahmedabad Vendor Network
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            <RevealHeading>How We Deliver Strong, Complete Work</RevealHeading>
          </h2>
          <p className="text-base text-[#CBD5E1] leading-relaxed">
            Our Nava Naroda workshop handles cutting, welding, assembly, and site fitting in-house — supported by trusted local Ahmedabad &amp; Gujarat vendor partners for raw steel, coating, bending, and laser-cut designs. One team, one clear bill.
          </p>
        </div>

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
              >
                <SpotlightSurface
                  spotlightColor="rgba(96, 165, 250, 0.14)"
                  className="bg-[#172033] border border-white/10 rounded-2xl overflow-hidden h-full group"
                >
                  <div className="flex flex-col h-full">
                    <div className="relative h-52 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#172033] via-[#172033]/25 to-transparent" />
                      <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#1558B0]/90 text-white text-xs font-bold backdrop-blur-sm">
                        {item.tag}
                      </span>
                    </div>

                    <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#1558B0] text-white flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5" />
                          </div>
                          <h3 className="font-display text-xl font-bold text-white leading-snug">
                            {item.title}
                          </h3>
                        </div>

                        <p className="text-sm text-[#CBD5E1] leading-relaxed">
                          {item.desc}
                        </p>

                        <ul className="space-y-2.5 pt-2">
                          {item.bullets.map((b) => (
                            <li
                              key={b}
                              className="flex items-start gap-2.5 text-sm text-[#E2E8F0]"
                            >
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
                    </div>
                  </div>
                </SpotlightSurface>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MachineryInfrastructure;
