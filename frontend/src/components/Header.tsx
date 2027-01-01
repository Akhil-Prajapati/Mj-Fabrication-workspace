import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Factory, Globe, Mail, MapPin, MessageCircle, Warehouse, Wrench } from "lucide-react";
import { COMPANY } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import { NewYear2027TopBar } from "./home/NewYear2027";
import { scrollToQuoteForm } from "@/lib/scrollToQuoteForm";
import {
  ExpandingActionButton,
  MorphMenuIcon,
  ScrollProgressRule,
  SMOOTH_SPRING,
  TACTILE_SPRING,
} from "./motion/IndustrialMotion";

const SERVICE_SUBLINKS = [
  {
    name: "All Fabrication Services",
    desc: "Sheds, canopies, racks, doors & custom steelwork",
    path: "/services",
    icon: Wrench,
    iconBg: "bg-[#EDE9FE] text-[#6D28D9]",
  },
  {
    name: "Houston, TX Steel Fabrication",
    desc: "Industrial & structural steel inquiries (Made in India)",
    path: "/houston-texas-steel-fabrication",
    icon: MapPin,
    iconBg: "bg-[#FFF1E8] text-[#EA580C]",
  },
  {
    name: "Dallas–Fort Worth, TX",
    desc: "Commercial canopies, metal buildings & racks (Made in India)",
    path: "/dallas-fort-worth-steel-fabrication",
    icon: Warehouse,
    iconBg: "bg-[#CCFBF1] text-[#0F766E]",
  },
  {
    name: "India Manufacturing",
    desc: "Ahmedabad workshop, Gujarat services & local projects",
    path: "/india",
    icon: Factory,
    iconBg: "bg-[#DCFCE7] text-[#15803D]",
  },
  {
    name: "USA Export Inquiries",
    desc: "Remote B2B fabrication support for US buyers",
    path: "/usa",
    icon: Globe,
    iconBg: "bg-[#DBEAFE] text-[#1D4ED8]",
  },
];

const NAV_ITEMS = [
  { name: "Home", path: "/" },
  { name: "Services", path: "/services", hasDropdown: true },
  { name: "Our Work", path: "/gallery" },
  { name: "Blog", path: "/blog" },
  { name: "About", path: "/about" },
  { name: "Contact", path: "/contact" },
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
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
    setServicesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMenuOpen]);

  const isActive = (path: string) => {
    if (path === "/services") {
      return (
        location.pathname === "/services" ||
        location.pathname === "/houston-texas-steel-fabrication" ||
        location.pathname === "/dallas-fort-worth-steel-fabrication" ||
        location.pathname === "/india" ||
        location.pathname === "/india/ahmedabad" ||
        location.pathname === "/usa"
      );
    }
    return location.pathname === path;
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-[#DDE5F0]"
          : "bg-white border-b border-[#E5ECF5]"
      }`}
    >
      <NewYear2027TopBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-[74px] gap-4">
          {/* Original MJ Logo — transparent background, taller & crisp */}
          <Link to="/" className="flex items-center gap-3.5 shrink-0 whitespace-nowrap">
            <motion.img
              whileTap={{ scale: 0.95 }}
              transition={TACTILE_SPRING}
              src="/images/mj-logo-clean.webp"
              alt="MJ Fabrication Logo"
              width={381}
              height={131}
              className="h-7 sm:h-8 w-auto shrink-0 object-contain"
            />
            <div className="leading-tight border-l border-[#DDE5F0] pl-3.5">
              <div className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A] tracking-tight whitespace-nowrap">
                MJ Fabrication
              </div>
              <div className="text-[11px] font-medium text-[#475569] hidden xl:block whitespace-nowrap">
                Ahmedabad · Est. {COMPANY.established}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation — switches cleanly at lg (1024px) to prevent 768px overflow */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.path);
              if (item.hasDropdown) {
                return (
                  <div
                    key={item.path}
                    className="relative"
                    onMouseEnter={() => setServicesOpen(true)}
                    onMouseLeave={() => setServicesOpen(false)}
                  >
                    <Link
                      to={item.path}
                      onFocus={() => setServicesOpen(true)}
                      aria-expanded={servicesOpen}
                      aria-haspopup="menu"
                      className={`relative inline-flex items-center gap-1 px-3 xl:px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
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
                      <ChevronDown
                        className={`relative z-10 w-3.5 h-3.5 transition-transform duration-200 ${
                          servicesOpen ? "rotate-180" : ""
                        }`}
                      />
                    </Link>

                    <AnimatePresence>
                      {servicesOpen && (
                        <motion.div
                          role="menu"
                          initial={{ opacity: 0, y: 8, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.98 }}
                          transition={{ duration: 0.16, ease: "easeOut" }}
                          className="absolute left-0 top-full pt-2 w-80 z-50"
                        >
                          <div className="rounded-2xl bg-white border border-[#DDE5F0] shadow-[0_14px_34px_rgba(15,23,42,0.12)] p-2 space-y-1">
                            {SERVICE_SUBLINKS.map((sub) => {
                              const subActive = location.pathname === sub.path;
                              const SubIcon = sub.icon;
                              return (
                                <Link
                                  key={sub.path}
                                  role="menuitem"
                                  to={sub.path}
                                  onClick={() => setServicesOpen(false)}
                                  className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                                    subActive
                                      ? "bg-[#EAF2FD] text-[#1558B0]"
                                      : "hover:bg-[#F4F7FC] text-[#0F172A]"
                                  }`}
                                >
                                  <span
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${sub.iconBg}`}
                                  >
                                    <SubIcon className="w-4 h-4" />
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-sm font-bold leading-snug">
                                      {sub.name}
                                    </div>
                                    <div className="text-xs text-[#64748B] mt-0.5 leading-snug">
                                      {sub.desc}
                                    </div>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }
              return (
                <Link
                  key={item.path}
                  to={item.path === "/contact" ? "/contact#quote-form" : item.path}
                  onClick={(e) => {
                    if (item.path === "/contact" && location.pathname === "/contact") {
                      e.preventDefault();
                      scrollToQuoteForm(true);
                    }
                  }}
                  className={`relative px-3 xl:px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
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

          {/* Desktop Actions — expansion only at xl+ so 1024px never overflows */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <ExpandingActionButton
              href={`mailto:${COMPANY.email}`}
              onClick={() => trackEvent("click_email", { source: "header" })}
              icon={<Mail className="w-4 h-4" />}
              label={COMPANY.email}
              ariaLabel="Email MJ Fabrication"
              className="bg-[#F4F7FC] border border-[#DDE5F0] text-[#0F172A] hover:bg-[#EAF2FD] hover:text-[#1558B0]"
            />
            <ExpandingActionButton
              href={COMPANY.buildWhatsAppUrl(
                "Hello MJ Fabrication, I would like a quote for fabrication work."
              )}
              external
              onClick={() => trackEvent("click_whatsapp", { source: "header" })}
              icon={<MessageCircle className="w-4 h-4" />}
              label="WhatsApp"
              ariaLabel="Chat on WhatsApp"
              className="bg-[#ECFDF3] border border-[#BBF7D0] text-[#15803D] hover:bg-[#15803D] hover:text-white"
            />
            <motion.div whileTap={{ scale: 0.96 }} transition={TACTILE_SPRING}>
              <Link
                to="/contact#quote-form"
                onClick={(e) => {
                  if (location.pathname === "/contact") {
                    e.preventDefault();
                    scrollToQuoteForm(true);
                  }
                }}
                className="inline-flex items-center h-10 px-5 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold whitespace-nowrap shadow-sm transition-colors"
              >
                Get Free Quote
              </Link>
            </motion.div>
          </div>

          {/* Mobile / Tablet Menu Trigger */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={TACTILE_SPRING}
            onClick={() => setIsMenuOpen((v) => !v)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="lg:hidden w-11 h-11 rounded-xl flex items-center justify-center text-[#0F172A] bg-[#F4F7FC] border border-[#DDE5F0]"
          >
            <MorphMenuIcon open={isMenuOpen} />
          </motion.button>
        </div>
      </div>

      <ScrollProgressRule />

      {/* Mobile / Tablet Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden bg-white border-b border-[#DDE5F0]"
          >
            <div className="px-4 py-5 space-y-4">
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <div key={item.path}>
                      <Link
                        to={item.path === "/contact" ? "/contact#quote-form" : item.path}
                        onClick={(e) => {
                          if (item.path === "/contact" && location.pathname === "/contact") {
                            e.preventDefault();
                            setIsMenuOpen(false);
                            window.setTimeout(() => scrollToQuoteForm(true), 120);
                          }
                        }}
                        className={`block px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                          active
                            ? "bg-[#EAF2FD] text-[#1558B0]"
                            : "text-[#334155] hover:bg-[#F4F7FC]"
                        }`}
                      >
                        {item.name}
                      </Link>
                      {item.hasDropdown && (
                        <div className="pl-5 mt-1 space-y-1 border-l-2 border-[#E5ECF5] ml-4">
                          {SERVICE_SUBLINKS.slice(1).map((sub) => {
                            const SubIcon = sub.icon;
                            return (
                              <Link
                                key={sub.path}
                                to={sub.path}
                                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                                  location.pathname === sub.path
                                    ? "bg-[#EAF2FD] text-[#1558B0]"
                                    : "text-[#475569] hover:bg-[#F4F7FC]"
                                }`}
                              >
                                <span
                                  className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${sub.iconBg}`}
                                >
                                  <SubIcon className="w-3.5 h-3.5" />
                                </span>
                                <span>{sub.name}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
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
                  onClick={() => trackEvent("click_whatsapp", { source: "mobile_menu" })}
                  className="flex items-center justify-center gap-2 py-3 rounded-full bg-[#15803D] text-white font-semibold text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp · {COMPANY.phoneDisplay}
                </a>
                <a
                  href={`mailto:${COMPANY.email}`}
                  onClick={() => trackEvent("click_email", { source: "mobile_menu" })}
                  className="flex items-center justify-center gap-2 py-3 rounded-full bg-[#1558B0] text-white font-semibold text-sm"
                >
                  <Mail className="w-4 h-4" />
                  Email Us · {COMPANY.email}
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
