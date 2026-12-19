import { QUICK_TRUST_STRIP } from "@/data/companyData";

export const SteelMaterialMarquee = () => (
  <div className="bg-[#1558B0] text-white py-3.5 overflow-hidden marquee-track">
    <div className="flex w-max animate-marquee">
      {[...QUICK_TRUST_STRIP, ...QUICK_TRUST_STRIP].map((label, idx) => (
        <div
          key={`${label}-${idx}`}
          className="flex items-center gap-3 pr-10 text-sm font-semibold whitespace-nowrap"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#FDBA74]" />
          <span>{label}</span>
        </div>
      ))}
    </div>
  </div>
);

export default SteelMaterialMarquee;
