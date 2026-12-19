import { SplitText } from "@/components/reactbits";

const ContactHero = () => (
  <section className="relative bg-[#0F172A] text-white overflow-hidden">
    <img
      src="/assets/projects/mj-geometric-compound-gate.webp"
      alt="Custom welded steel compound gate by MJ Fabrication, Ahmedabad"
      width={1360}
      height={768}
      loading="eager"
      className="absolute inset-0 w-full h-full object-cover object-center opacity-30"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/90 via-[#0F172A]/70 to-[#0F172A]/45" />

    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-28">
      <div className="max-w-3xl space-y-5">
        <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold">
          Free Quotes · Reply Within 24 Hours
        </span>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
          <SplitText text="Contact MJ Fabrication" mode="mount" delay={0.05} />
        </h1>
        <p className="text-base sm:text-lg text-[#E2E8F0] leading-relaxed">
          Call, WhatsApp a site photo, or fill the quick form below. We serve Ahmedabad, Gandhinagar, GIFT City, and all of Gujarat.
        </p>
      </div>
    </div>
  </section>
);

export default ContactHero;
