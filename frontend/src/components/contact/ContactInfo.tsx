import { useState } from "react";
import { motion } from "framer-motion";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  MessageCircle,
  Copy,
  Check,
  BadgeCheck,
  Building2,
  ExternalLink,
  Star,
} from "lucide-react";
import { COMPANY } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import { TACTILE_SPRING } from "@/components/motion/IndustrialMotion";

const ContactInfo = () => {
  const [copied, setCopied] = useState(false);

  const copyGst = async () => {
    try {
      await navigator.clipboard.writeText(COMPANY.gstin);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <span className="inline-block px-3 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
          Direct Contact
        </span>
        <h2 className="font-display text-3xl font-extrabold text-[#0F172A]">
          Speak Directly With Our Team
        </h2>
        <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
          No call centers. Talk directly to our workshop in Nava Naroda, Ahmedabad for honest prices and site visits.
        </p>
      </div>

      <div className="space-y-4">
        <div className="bg-white border border-[#DDE5F0] rounded-2xl p-6 flex items-start gap-4 shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-[#EAF2FD] text-[#1558B0] flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5" />
          </div>
          <div className="space-y-2 flex-1">
            <div className="text-xs font-bold text-[#64748B]">Phone &amp; WhatsApp</div>
            <a
              href={`tel:+${COMPANY.phoneRaw}`}
              onClick={() => trackEvent("click_phone", { source: "contact_info" })}
              className="font-display text-2xl font-extrabold text-[#0F172A] hover:text-[#1558B0] block tabular-nums"
            >
              {COMPANY.phoneDisplay}
            </a>
            <motion.a
              whileTap={{ scale: 0.96 }}
              transition={TACTILE_SPRING}
              href={COMPANY.buildWhatsAppUrl(
                "Hello MJ Fabrication, I would like a quote for fabrication work."
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("click_whatsapp", { source: "contact_info" })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#15803D] hover:bg-[#116932] text-white text-xs font-bold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Chat on WhatsApp
            </motion.a>
          </div>
        </div>

        <div className="bg-white border border-[#DDE5F0] rounded-2xl p-6 flex items-start gap-4 shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-[#EAF2FD] text-[#1558B0] flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#64748B] mb-1">Email</div>
            <a
              href={`mailto:${COMPANY.email}`}
              onClick={() => trackEvent("click_email", { source: "contact_info" })}
              className="text-base font-bold text-[#1558B0] hover:underline break-all"
            >
              {COMPANY.email}
            </a>
            <p className="text-xs text-[#64748B] mt-1">
              You can attach photos, PDFs, or CAD drawings here.
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#DDE5F0] rounded-2xl p-6 flex items-start gap-4 shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-[#EAF2FD] text-[#1558B0] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#64748B] mb-1">Workshop Address</div>
            <div className="text-sm text-[#334155] leading-relaxed space-y-0.5">
              <p className="font-bold text-[#0F172A]">MJ Fabrication</p>
              <p>{COMPANY.address.line1}</p>
              <p>{COMPANY.address.line2}</p>
              <p>
                {COMPANY.address.city}, {COMPANY.address.state} –{" "}
                {COMPANY.address.postalCode}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#DDE5F0] rounded-2xl p-6 flex items-start gap-4 shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-[#FFF3EB] text-[#EA6A1A] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#64748B] mb-1">Working Hours</div>
            <div className="text-sm font-bold text-[#0F172A]">{COMPANY.hours}</div>
          </div>
        </div>

        <div className="bg-white border border-[#DDE5F0] rounded-2xl p-6 flex items-start gap-4 shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-[#EAF2FD] text-[#1558B0] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#64748B] mb-1">GST Registered</div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                {COMPANY.gstin}
              </span>
              <button
                type="button"
                onClick={copyGst}
                aria-label="Copy GSTIN"
                className="p-1.5 rounded-lg bg-[#F4F7FC] hover:bg-[#EAF2FD] text-[#1558B0]"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#DDE5F0] rounded-2xl p-6 space-y-3 shadow-sm">
          <div className="text-xs font-bold text-[#64748B]">Verified Business Listings</div>
          <div className="flex flex-wrap gap-2">
            {[
              {
                label: "Google Business",
                href: COMPANY.profiles.googleBusiness,
                icon: MapPin,
                iconClass: "text-[#1558B0]",
              },
              {
                label: "Leave a Google Review",
                href: COMPANY.profiles.googleReview,
                icon: Star,
                iconClass: "text-[#F59E0B]",
              },
              {
                label: "IndiaMART",
                href: COMPANY.profiles.indiamart,
                icon: BadgeCheck,
                iconClass: "text-[#15803D]",
              },
              {
                label: "Justdial",
                href: COMPANY.profiles.justdial,
                icon: Building2,
                iconClass: "text-[#EA6A1A]",
              },
            ].map((profile) => {
              const Icon = profile.icon;
              return (
                <a
                  key={profile.label}
                  href={profile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EAF2FD] border border-[#DDE5F0] hover:border-[#1558B0]/40 text-xs font-semibold text-[#0F172A] hover:text-[#1558B0] transition-colors"
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${profile.iconClass}`} />
                  <span>{profile.label}</span>
                  <ExternalLink className="w-3 h-3 text-[#64748B]" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactInfo;
