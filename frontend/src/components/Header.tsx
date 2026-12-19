import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Phone } from "lucide-react";
import { COMPANY } from "@/data/companyData";
import {
  ExpandingActionButton,
  MorphMenuIcon,
  ScrollProgressRule,
  SMOOTH_SPRING,
  TACTILE_SPRING,
} from "./motion/IndustrialMotion";

const NAV_ITEMS = [
  { name: "Home", path: "/" },
  { name: "Services", path: "/services" },
  { name: "Our Work", path: "/gallery" },
  { name: "About", path: "/about" },
  { name: "Contact", path: "/contact" },
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-[#DDE5F0]"
          : "bg-white border-b border-[#E5ECF5]"
      }`}
    >
      {/* Main Clean White Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-[74px] gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <motion.div
              whileTap={{ scale: 0.94 }}
              transition={TACTILE_SPRING}
              className="w-11 h-11 rounded-xl bg-[#1558B0] flex items-center justify-center shadow-sm relative overflow-hidden"
            >
              <span className="font-display font-extrabold text-white text-lg tracking-tight">
                MJ
              </span>
              <span className="absolute bottom-0 inset-x-0 h-[3px] bg-[#EA6A1A]" />
            </motion.div>
            <div className="leading-tight">
              <div className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A] tracking-tight">
                MJ Fabrication
              </div>
              <div className="text-[11px] font-medium text-[#64748B] hidden sm:block">
                Ahmedabad · Est. {COMPANY.established}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation with Sliding Indicator (Rule 02) */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                    active
                      ? "text-[#1558B0]"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="main-nav-pill"
                      transition={SMOOTH_SPRING}
                      className="absolute inset-0 rounded-full bg-[#EAF2FD]"
                    />
                  )}
                  <span className="relative z-10">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Clear Actions (Rule 08 Expanding Buttons + Primary Quote CTA) */}
          <div className="hidden md:flex items-center gap-2.5">
            <ExpandingActionButton
              href={`tel:+${COMPANY.phoneRaw}`}
              icon={<Phone className="w-4 h-4" />}
              label={COMPANY.phoneDisplay}
              ariaLabel="Call MJ Fabrication"
              className="bg-[#F4F7FC] border border-[#DDE5F0] text-[#0F172A] hover:bg-[#EAF2FD] hover:text-[#1558B0]"
            />
            <ExpandingActionButton
              href={COMPANY.buildWhatsAppUrl(
                "Hello MJ Fabrication, I would like a quote for fabrication work."
              )}
              external
              icon={<MessageCircle className="w-4 h-4" />}
              label="WhatsApp"
              ariaLabel="Chat on WhatsApp"
              className="bg-[#ECFDF3] border border-[#BBF7D0] text-[#15803D] hover:bg-[#15803D] hover:text-white"
            />
            <motion.div whileTap={{ scale: 0.96 }} transition={TACTILE_SPRING}>
              <Link
                to="/contact"
                className="inline-flex items-center h-10 px-5 rounded-full bg-[#EA6A1A] hover:bg-[#CF5810] text-white text-sm font-bold shadow-sm transition-colors"
              >
                Get Free Quote
              </Link>
            </motion.div>
          </div>

          {/* Mobile Menu Trigger (Rule 07 Morphing Icon) */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={TACTILE_SPRING}
            onClick={() => setIsMenuOpen((v) => !v)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-[#0F172A] bg-[#F4F7FC] border border-[#DDE5F0]"
          >
            <MorphMenuIcon open={isMenuOpen} />
          </motion.button>
        </div>
      </div>

      <ScrollProgressRule />

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden bg-white border-b border-[#DDE5F0]"
          >
            <div className="px-4 py-5 space-y-4">
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`block px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                        active
                          ? "bg-[#EAF2FD] text-[#1558B0]"
                          : "text-[#334155] hover:bg-[#F4F7FC]"
                      }`}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#EDF2F7] space-y-2.5">
                <a
                  href={COMPANY.buildWhatsAppUrl(
                    "Hello MJ Fabrication, I would like a quote."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#15803D] text-white font-semibold text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp · {COMPANY.phoneDisplay}
                </a>
                <a
                  href={`tel:+${COMPANY.phoneRaw}`}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#1558B0] text-white font-semibold text-sm"
                >
                  <Phone className="w-4 h-4" />
                  Call Now
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
