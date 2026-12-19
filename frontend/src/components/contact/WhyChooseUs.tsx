import { WHY_CHOOSE_US } from "@/data/companyData";

const WhyChooseUs = () => (
  <section className="py-20 bg-white border-t border-[#DDE5F0]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
          Why Choose Us
        </span>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
          Dependable Work, Every Time
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {WHY_CHOOSE_US.map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.title}
              className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl p-7 space-y-4"
            >
              <div className="w-11 h-11 rounded-xl bg-[#1558B0] text-white flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                {f.title}
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                {f.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

export default WhyChooseUs;
