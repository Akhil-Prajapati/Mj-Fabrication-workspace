import { MapPin, Phone, Mail, Clock, Navigation } from "lucide-react";
import { COMPANY } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import { MagneticButton } from "./motion/IndustrialMotion";
import { ReactBitsDispatchDeck } from "./motion/ReactBitsDispatchDeck";

const LocationSection = () => {
  return (
    <section className="py-20 lg:py-28 bg-[#F4F7FC] border-t border-[#DDE5F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14 space-y-3">
          <span className="inline-block px-3 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
            Workshop Location
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Visit Us in Nava Naroda, Ahmedabad
          </h2>
          <p className="text-base text-[#475569] leading-relaxed">
            Easy access from Naroda, Odhav, Vatva, Gandhinagar, and GIFT City. Walk in anytime during working hours.
          </p>
        </div>

        <div className="mb-12">
          <ReactBitsDispatchDeck />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white border border-[#DDE5F0] rounded-2xl overflow-hidden shadow-sm min-h-[380px]">
            <iframe
              src={COMPANY.mapsEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: "380px" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="MJ Fabrication Location - Nava Naroda, Ahmedabad, Gujarat"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-white border border-[#DDE5F0] rounded-2xl p-8 shadow-sm flex-1 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-[#EAF2FD] text-[#1558B0] flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0F172A] mb-2">
                    MJ Fabrication
                  </h3>
                  <div className="text-sm text-[#475569] space-y-1 leading-relaxed">
                    <p>{COMPANY.address.line1}</p>
                    <p>{COMPANY.address.line2}</p>
                    <p>
                      {COMPANY.address.city}, {COMPANY.address.state} –{" "}
                      {COMPANY.address.postalCode}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <MagneticButton>
                  <a
                    href={COMPANY.mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent("click_directions", { source: "location_section" })}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1558B0] hover:bg-[#0F448B] text-white text-sm font-bold shadow-sm transition-colors"
                  >
                    <Navigation className="w-4 h-4" />
                    Get Directions
                  </a>
                </MagneticButton>
              </div>
            </div>

            <div className="bg-white border border-[#DDE5F0] rounded-2xl p-7 shadow-sm space-y-3.5 text-sm">
              <a
                href={`tel:+${COMPANY.phoneRaw}`}
                onClick={() => trackEvent("click_phone", { source: "location_section" })}
                className="flex items-center gap-3 text-[#0F172A] font-semibold hover:text-[#1558B0] tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#1558B0]" />
                {COMPANY.phoneDisplay}
              </a>
              <a
                href={`mailto:${COMPANY.email}`}
                onClick={() => trackEvent("click_email", { source: "location_section" })}
                className="flex items-center gap-3 text-[#475569] hover:text-[#1558B0]"
              >
                <Mail className="w-4 h-4 text-[#1558B0]" />
                {COMPANY.email}
              </a>
              <div className="flex items-center gap-3 text-[#475569]">
                <Clock className="w-4 h-4 text-[#EA6A1A]" />
                {COMPANY.hours}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LocationSection;
