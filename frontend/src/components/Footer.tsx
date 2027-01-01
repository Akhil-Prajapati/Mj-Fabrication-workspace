import { Link } from "react-router-dom";
import { Mail, MapPin, MessageCircle, Phone, Lock, Copy, Check, BadgeCheck, Building2, ExternalLink } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { COMPANY } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import { scrollToQuoteForm } from "@/lib/scrollToQuoteForm";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { TACTILE_SPRING } from "./motion/IndustrialMotion";

const Footer = () => {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");

  const copyGst = async () => {
    try {
      await navigator.clipboard.writeText(COMPANY.gstin);
      trackEvent("click_copy_gst", { source: "footer" });
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 1800);
    } catch {
      setCopyStatus("failed");
      window.setTimeout(() => setCopyStatus("idle"), 2400);
    }
  };

  return (
    <footer className="bg-[#0F172A] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 sm:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 xl:gap-12 pb-16 border-b border-white/10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-5 min-w-0">
            <div className="flex items-center gap-3">
              <img
                src="/images/mj-logo-clean.webp"
                alt="MJ Fabrication Logo"
                width={381}
                height={131}
                className="h-8 w-auto shrink-0 object-contain brightness-110"
              />
              <div>
                <div className="font-display text-xl font-extrabold text-white">
                  MJ Fabrication
                </div>
                <div className="text-xs text-[#93C5FD]">
                  Est. {COMPANY.established} · Nava Naroda, Ahmedabad
                </div>
              </div>
            </div>

            <nav aria-label="Regional fabrication pages" className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#BFDBFE]">
              <Link to="/india" className="hover:text-white">India manufacturing</Link>
              <Link to="/india/ahmedabad" className="hover:text-white">Ahmedabad workshop</Link>
              <Link to="/usa" className="hover:text-white">US export inquiries</Link>
            </nav>

            <p className="text-sm text-[#CBD5E1] leading-relaxed max-w-sm">
              India-based steel fabrication manufacturer paired with <strong className="text-white">D&amp;K Scientific</strong> (engineering design &amp; CAD). Serving industrial sheds, metal buildings, canopies, racks, and custom steelwork inquiries for <strong className="text-white">Houston</strong> &amp; <strong className="text-white">Dallas–Fort Worth, Texas</strong>.
            </p>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={TACTILE_SPRING}
              onClick={copyGst}
              aria-label="Copy GSTIN number"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-[#E2E8F0] transition-colors"
            >
              <span className="text-[#94A3B8]">GSTIN:</span>
              <span className="font-semibold tabular-nums select-all">
                {copyStatus === "failed" ? "Copy manually" : COMPANY.gstin}
              </span>
              {copyStatus === "copied" ? (
                <Check className="w-3.5 h-3.5 text-[#4ADE80]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#94A3B8]" />
              )}
            </motion.button>

            <div className="pt-1 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Verified Profiles
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  {
                    label: "Google Business",
                    href: COMPANY.profiles.googleBusiness,
                    icon: MapPin,
                    iconClass: "text-[#60A5FA]",
                  },
                  {
                    label: "IndiaMART",
                    href: COMPANY.profiles.indiamart,
                    icon: BadgeCheck,
                    iconClass: "text-[#4ADE80]",
                  },
                  {
                    label: "Justdial",
                    href: COMPANY.profiles.justdial,
                    icon: Building2,
                    iconClass: "text-[#FDBA74]",
                  },
                ].map((profile) => {
                  const Icon = profile.icon;
                  return (
                    <a
                      key={profile.label}
                      href={profile.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("click_social_profile", {
                          source: "footer",
                          label: profile.label,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[#E2E8F0] hover:text-white transition-colors"
                    >
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${profile.iconClass}`} />
                      <span>{profile.label}</span>
                      <ExternalLink className="w-3 h-3 text-[#94A3B8]" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 min-w-0">
            <h3 className="text-sm font-bold text-white mb-5">Pages</h3>
            <ul className="space-y-3 text-sm text-[#CBD5E1]">
              {[
                { label: "Home", to: "/" },
                { label: "Services", to: "/services" },
                { label: "Houston, TX", to: "/houston-texas-steel-fabrication" },
                { label: "Dallas–Fort Worth, TX", to: "/dallas-fort-worth-steel-fabrication" },
                { label: "Our Work", to: "/gallery" },
                { label: "Blog & Updates", to: "/blog" },
                { label: "About Us", to: "/about" },
                { label: "Contact", to: "/contact#quote-form" },
                { label: "Terms & Privacy", to: "/terms" },
              ].map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    onClick={(e) => {
                      if (
                        l.to === "/contact#quote-form" &&
                        window.location.pathname === "/contact"
                      ) {
                        e.preventDefault();
                        scrollToQuoteForm(true);
                      }
                    }}
                    className="hover:text-[#60A5FA] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* What We Make */}
          <div className="lg:col-span-2 xl:col-span-3 min-w-0">
            <h3 className="text-sm font-bold text-white mb-5">What We Make</h3>
            <ul className="space-y-3 text-sm text-[#CBD5E1]">
              <li><Link to="/services#sheds-shades" className="hover:text-[#60A5FA] transition-colors">Industrial &amp; Govt Sheds</Link></li>
              <li><Link to="/services#petrol-parking-gazebo" className="hover:text-[#60A5FA] transition-colors">Petrol Pump, Parking &amp; Gazebos</Link></li>
              <li><Link to="/services#amc-gmc-school" className="hover:text-[#60A5FA] transition-colors">AMC, GMC &amp; School Work</Link></li>
              <li><Link to="/services#doors-windows-grills" className="hover:text-[#60A5FA] transition-colors">Doors, Windows &amp; Grills</Link></li>
              <li><Link to="/services#railings-staircases" className="hover:text-[#60A5FA] transition-colors">Heavy Railings &amp; Stairs</Link></li>
              <li><Link to="/services#industrial-racks" className="hover:text-[#60A5FA] transition-colors">Warehouse Storage Racks</Link></li>
              <li><Link to="/services#custom-production" className="hover:text-[#60A5FA] transition-colors">Custom Work &amp; Support</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-3.5 min-w-0">
            <h3 className="text-sm font-bold text-white mb-5">Contact Us</h3>

            <a
              href={COMPANY.buildWhatsAppUrl(
                "Hello MJ Fabrication, I would like a quote."
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("click_whatsapp", { source: "footer" })}
              className="flex items-center gap-3 p-3.5 rounded-full bg-[#15803D]/20 hover:bg-[#15803D]/30 border border-[#22C55E]/30 transition-colors"
            >
              <MessageCircle className="w-5 h-5 text-[#4ADE80] shrink-0" />
              <div>
                <div className="text-[11px] text-[#BBF7D0]">WhatsApp</div>
                <div className="text-sm font-bold text-white tabular-nums">
                  {COMPANY.phoneDisplay}
                </div>
              </div>
            </a>

            <a
              href={`tel:+${COMPANY.phoneRaw}`}
              onClick={() => trackEvent("click_phone", { source: "footer" })}
              className="flex items-center gap-3 text-sm text-[#CBD5E1] hover:text-white pt-1 tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#60A5FA] shrink-0" />
              <span>{COMPANY.phoneDisplay}</span>
            </a>

            <a
              href={`mailto:${COMPANY.email}`}
              onClick={() => trackEvent("click_email", { source: "footer" })}
              className="flex items-center gap-3 text-sm text-[#CBD5E1] hover:text-white min-w-0"
            >
              <Mail className="w-4 h-4 text-[#60A5FA] shrink-0" />
              <span className="break-all">{COMPANY.email}</span>
            </a>

            <div className="flex items-start gap-3 text-sm text-[#94A3B8] pt-1 leading-relaxed">
              <MapPin className="w-4 h-4 text-[#EA6A1A] shrink-0 mt-1" />
              <span>{COMPANY.address.full}</span>
            </div>
          </div>
        </div>

        <div className="py-6 border-b border-white/10 text-xs text-[#94A3B8] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            Manufacturing Base: Nava Naroda, Ahmedabad, Gujarat, India · No Texas office or warehouse claimed
          </span>
          <span className="text-[#CBD5E1] shrink-0 inline-flex items-center gap-1.5 flex-wrap">
            <CountryFlag code="US" className="w-[16px] h-[11px]" />
            <span>Houston &amp; Dallas–Fort Worth, TX Inquiries ·</span>
            <CountryFlag code="IN" className="w-[16px] h-[11px]" />
            <span>Made in India</span>
          </span>
        </div>

        <div className="pt-8 pr-0 sm:pr-16 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <p>© {new Date().getFullYear()} MJ Fabrication. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-5">
            <a
              href="https://dandkscientific.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#93C5FD] hover:text-white transition-colors"
            >
              Sister Venture: D &amp; K Scientific ↗
            </a>
            <Link to="/terms" className="text-[#CBD5E1] hover:text-[#60A5FA] transition-colors">
              Terms &amp; Privacy
            </Link>
            <span>{COMPANY.hoursShort}</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-[#CBD5E1] hover:text-[#60A5FA] transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
