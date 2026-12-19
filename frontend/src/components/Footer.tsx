import { Link } from "react-router-dom";
import { Mail, MapPin, MessageCircle, Phone, Lock, Copy, Check } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { COMPANY } from "@/data/companyData";
import { TACTILE_SPRING } from "./motion/IndustrialMotion";

const Footer = () => {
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
    <footer className="bg-[#0F172A] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-white/10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#1558B0] flex items-center justify-center relative overflow-hidden">
                <span className="font-display font-extrabold text-white text-lg">
                  MJ
                </span>
                <span className="absolute bottom-0 inset-x-0 h-[3px] bg-[#EA6A1A]" />
              </div>
              <div>
                <div className="font-display text-xl font-extrabold text-white">
                  MJ Fabrication
                </div>
                <div className="text-xs text-[#93C5FD]">
                  Est. {COMPANY.established} · Nava Naroda, Ahmedabad
                </div>
              </div>
            </div>

            <p className="text-sm text-[#CBD5E1] leading-relaxed max-w-sm">
              Trusted steel fabrication workshop for industrial &amp; government sheds, parking shades, doors, window grills, heavy railings, storage racks, and custom steelwork — backed by local Ahmedabad vendor partners.
            </p>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={TACTILE_SPRING}
              onClick={copyGst}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-[#E2E8F0] transition-colors"
            >
              <span className="text-[#94A3B8]">GSTIN:</span>
              <span className="font-semibold tabular-nums">{COMPANY.gstin}</span>
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#4ADE80]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#94A3B8]" />
              )}
            </motion.button>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-bold text-white mb-5">Pages</h4>
            <ul className="space-y-3 text-sm text-[#CBD5E1]">
              {[
                { label: "Home", to: "/" },
                { label: "Services", to: "/services" },
                { label: "Our Work", to: "/gallery" },
                { label: "About Us", to: "/about" },
                { label: "Contact", to: "/contact" },
              ].map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="hover:text-[#60A5FA] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* What We Make */}
          <div className="lg:col-span-3">
            <h4 className="text-sm font-bold text-white mb-5">What We Make</h4>
            <ul className="space-y-3 text-sm text-[#CBD5E1]">
              <li>Industrial &amp; Government Sheds</li>
              <li>Parking &amp; Terrace Shades</li>
              <li>Doors, Windows &amp; Safety Grills</li>
              <li>Balcony &amp; Safety Railings</li>
              <li>Warehouse Storage Racks</li>
              <li>Custom Frames &amp; Local Partner Support</li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-sm font-bold text-white mb-5">Contact Us</h4>

            <a
              href={COMPANY.buildWhatsAppUrl(
                "Hello MJ Fabrication, I would like a quote."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3.5 rounded-xl bg-[#15803D]/20 hover:bg-[#15803D]/30 border border-[#22C55E]/30 transition-colors"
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
              className="flex items-center gap-3 text-sm text-[#CBD5E1] hover:text-white pt-1 tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#60A5FA] shrink-0" />
              <span>{COMPANY.phoneDisplay}</span>
            </a>

            <a
              href={`mailto:${COMPANY.email}`}
              className="flex items-center gap-3 text-sm text-[#CBD5E1] hover:text-white"
            >
              <Mail className="w-4 h-4 text-[#60A5FA] shrink-0" />
              <span className="truncate">{COMPANY.email}</span>
            </a>

            <div className="flex items-start gap-3 text-sm text-[#94A3B8] pt-1 leading-relaxed">
              <MapPin className="w-4 h-4 text-[#EA6A1A] shrink-0 mt-1" />
              <span>{COMPANY.address.full}</span>
            </div>
          </div>
        </div>

        {/* Service Areas Line */}
        <div className="py-6 border-b border-white/10 text-xs text-[#94A3B8] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            Serving: Ahmedabad · Naroda · Odhav · Vatva · Changodar · Sanand · Gandhinagar · GIFT City · Vadodara · Rajkot · Surat · Gujarat
          </span>
          <span className="text-[#CBD5E1] shrink-0">India · Europe · Gulf Export</span>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <p>© {new Date().getFullYear()} MJ Fabrication. All rights reserved.</p>
          <div className="flex items-center gap-5">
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
