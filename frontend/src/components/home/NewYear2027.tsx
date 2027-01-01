import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  MessageCircle,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { COMPANY } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";

/** Target: Jan 1, 2027 00:00:00 IST (UTC+5:30) */
const NEW_YEAR_2027_MS = Date.parse("2027-01-01T00:00:00+05:30");
/** Keep festive New Year 2027 mode active through Jan 31, 2027 */
const CAMPAIGN_END_MS = Date.parse("2027-01-31T23:59:59+05:30");

const DISMISS_STORAGE_KEY = "mj_ny2027_banner_dismissed";

interface CountdownState {
  phase: "countdown" | "celebration" | "ended";
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(nowMs: number): CountdownState {
  if (nowMs >= CAMPAIGN_END_MS) {
    return { phase: "ended", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  if (nowMs >= NEW_YEAR_2027_MS) {
    const remaining = Math.max(0, CAMPAIGN_END_MS - nowMs);
    return {
      phase: "celebration",
      days: Math.floor(remaining / 86_400_000),
      hours: Math.floor((remaining % 86_400_000) / 3_600_000),
      minutes: Math.floor((remaining % 3_600_000) / 60_000),
      seconds: Math.floor((remaining % 60_000) / 1000),
    };
  }
  const diff = Math.max(0, NEW_YEAR_2027_MS - nowMs);
  return {
    phase: "countdown",
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  };
}

function useNewYearCountdown(): CountdownState {
  const [state, setState] = useState<CountdownState>(() =>
    computeCountdown(Date.now())
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setState(computeCountdown(Date.now()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return state;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Slim dismissible announcement bar pinned inside Header */
export const NewYear2027TopBar = () => {
  const countdown = useNewYearCountdown();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });

  if (dismissed || countdown.phase === "ended") return null;

  const isCelebration = countdown.phase === "celebration";

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // Ignore storage failures
    }
    trackEvent("dismiss_new_year_banner", { source: "header_top_bar" });
  };

  return (
    <div
      role="region"
      aria-label={
        isCelebration
          ? "Happy New Year 2027 Offers"
          : "Year-End 2026 Countdown to 2027"
      }
      className="relative bg-gradient-to-r from-[#0F172A] via-[#133B78] to-[#0F172A] text-white border-b border-[#F59E0B]/30"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 pr-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11.5px] sm:text-xs">
        <div className="inline-flex items-center gap-2 font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
          <span className="text-[#FEF3C7] font-bold tracking-wide uppercase">
            {isCelebration ? "Happy New Year 2027" : "Countdown to 2027"}
          </span>
          <span className="hidden sm:inline text-[#CBD5E1]">
            {isCelebration
              ? "Q1 2027 fabrication bookings open — Year-Start offers live!"
              : "Lock Year-End 2026 rates & priority Q1 2027 dispatch"}
          </span>
        </div>

        {/* Compact live countdown */}
        <div
          aria-live="off"
          className="inline-flex items-center gap-1 font-mono font-bold tabular-nums text-[11px] bg-white/10 border border-[#FBBF24]/35 rounded-full px-2.5 py-0.5 text-[#FDE68A]"
        >
          <span>{pad2(countdown.days)}d</span>
          <span className="opacity-60">:</span>
          <span>{pad2(countdown.hours)}h</span>
          <span className="opacity-60">:</span>
          <span>{pad2(countdown.minutes)}m</span>
          <span className="opacity-60">:</span>
          <span>{pad2(countdown.seconds)}s</span>
          <span className="ml-1 font-sans text-[10px] font-semibold text-white/80 hidden md:inline">
            {isCelebration ? "left in offer" : "to 2027"}
          </span>
        </div>

        <Link
          to="/contact?campaign=new-year-2027&offer=Early-2027-Booking#quote-form"
          onClick={() => {
            trackEvent("click_new_year_banner", {
              source: "header_top_bar",
              phase: countdown.phase,
            });
            if (window.location.pathname === "/contact") {
              window.setTimeout(() => {
                document
                  .getElementById("quote-form")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }, 60);
            }
          }}
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EA6A1A] hover:bg-[#C2410C] text-white font-bold transition-colors whitespace-nowrap"
        >
          <span>Claim 2027 Offer</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss New Year banner"
        className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

const YEAR_END_OFFERS = [
  {
    id: "sheds-2027",
    tag: "2027 Year-End Sale",
    title: "Industrial Sheds & Pre-Bookings",
    highlight: "Priority Q1 2027 Slot",
    description:
      "Lock 2026 steel fabrication labour rates for factory sheds, warehouses & portal frames booked before January 31, 2027.",
    scope: "Industrial Shed Q1 2027 Pre-Booking",
    offerParam: "Sheds-2027-Rate-Lock",
    points: [
      "GST billing with material gauge verification",
      "Fast dispatch planning across Gujarat & India",
      "Site layout & structural estimation included",
    ],
  },
  {
    id: "canopies-2027",
    tag: "Limited-Time Offer",
    title: "Petrol Pump, Parking & Gazebos",
    highlight: "Free Site Measurement",
    description:
      "Upgrade forecourts, commercial parking bays, school walkways & farmhouse gazebos for the 2027 season with complimentary assessment.",
    scope: "Petrol Pump / Parking Shade 2027 Offer",
    offerParam: "Canopies-Free-Site-Visit",
    points: [
      "Wide-span cantilevered & polycarbonate options",
      "Anti-rust primer + powder-coat ready finish",
      "Clean on-site erection & alignment guarantee",
    ],
  },
  {
    id: "export-cad-2027",
    tag: "2027 B2B Export Offer",
    title: "Houston & DFW CAD-to-Fab Slots",
    highlight: "Complimentary CAD Review",
    description:
      "Reserve Q1 2027 offshore steel fabrication capacity via D&K Scientific (CAD & engineering) → MJ Fabrication (India manufacturing).",
    scope: "Export Structural Steel & CAD Review 2027",
    offerParam: "Texas-2027-CAD-Review",
    points: [
      "2D/3D CAD & DFM review before cutting starts",
      "SS 304/316, hot-dip galv. & export crating",
      "Ideal for brackets, racks & bolted steel kits",
    ],
  },
];

/** Featured Year-End 2026 / New Year 2027 Countdown & Offers Homepage Section */
export const NewYear2027Section = () => {
  const countdown = useNewYearCountdown();

  if (countdown.phase === "ended") return null;

  const isCelebration = countdown.phase === "celebration";

  const timeUnits = [
    { label: "Days", value: pad2(countdown.days) },
    { label: "Hours", value: pad2(countdown.hours) },
    { label: "Minutes", value: pad2(countdown.minutes) },
    { label: "Seconds", value: pad2(countdown.seconds) },
  ];

  return (
    <section
      id="new-year-2027"
      data-track-section="new_year_2027_section"
      aria-labelledby="ny2027-heading"
      className="relative overflow-hidden bg-[#0F172A] text-white py-16 lg:py-20 border-y border-[#F59E0B]/25"
    >
      {/* Subtle welding-spark gold & industrial-blue atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-[#1558B0]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-20 w-96 h-96 rounded-full bg-[#EA6A1A]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(#FBBF24 1px, transparent 1px), radial-gradient(#93C5FD 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          backgroundPosition: "0 0, 24px 24px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Top Row: Heading + Live Countdown Tiles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F59E0B]/15 border border-[#FBBF24]/45 text-[#FDE68A] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#FBBF24]" />
                {isCelebration
                  ? "Happy New Year 2027"
                  : "Year-End 2026 → New Year 2027"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1558B0]/25 border border-[#60A5FA]/40 text-[#DBEAFE] text-xs font-semibold">
                <Tag className="w-3.5 h-3.5 text-[#93C5FD]" />
                Valid Through Jan 31, 2027
              </span>
            </div>

            <h2
              id="ny2027-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-[1.12] tracking-tight"
            >
              {isCelebration
                ? "Start 2027 Strong With Locked Fabrication Rates"
                : "Countdown to 2027 — Lock Year-End Steel Fabrication Deals"}
            </h2>

            <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed max-w-2xl">
              {isCelebration
                ? "Wishing our clients in Ahmedabad, Gujarat, Houston & Dallas–Fort Worth a prosperous 2027! Book your Q1 2027 industrial shed, canopy, rack, or CAD-to-export steelwork now to secure priority workshop slots."
                : "Closing out 2026? Reserve your Q1 2027 workshop production slot before New Year’s Day to lock current fabrication rates, get complimentary drawing review via D&K Scientific, and fast-track dispatch."}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                to="/contact?campaign=new-year-2027&offer=2027-Launch-Special#quote-form"
                onClick={() => {
                  trackEvent("click_offer_cta", {
                    source: "new_year_2027_hero_cta",
                    offer: "2027-Launch-Special",
                  });
                  if (window.location.pathname === "/contact") {
                    window.setTimeout(() => {
                      document
                        .getElementById("quote-form")
                        ?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }, 60);
                  }
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#EA6A1A] hover:bg-[#C2410C] text-white text-sm font-bold shadow-lg shadow-[#EA6A1A]/20 transition-colors"
              >
                Book 2027 Slot Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={COMPANY.buildWhatsAppUrl(
                  "Hello MJ Fabrication! I'd like to claim the New Year 2027 steel fabrication offer and discuss my upcoming project."
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("click_whatsapp", {
                    source: "new_year_2027_section",
                    campaign: "new-year-2027",
                  })
                }
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#15803D] hover:bg-[#116932] text-white text-sm font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp 2027 Offer
              </a>
            </div>
          </div>

          {/* Live Countdown Timer Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/[0.06] backdrop-blur-sm border border-white/15 p-6 sm:p-7 shadow-2xl space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
                  <CalendarClock className="w-4 h-4 text-[#FBBF24]" />
                  {isCelebration
                    ? "New Year 2027 Offer Ends In"
                    : "New Year 2027 Countdown (IST)"}
                </div>
                <span className="text-[11px] font-semibold text-[#94A3B8]">
                  2027
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                {timeUnits.map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-2xl bg-[#0B1220]/85 border border-[#FBBF24]/25 py-3.5 px-2 text-center shadow-inner"
                  >
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums leading-none">
                      {unit.value}
                    </div>
                    <div className="text-[10.5px] sm:text-[11px] font-semibold text-[#FDE68A]/85 uppercase tracking-wider mt-1.5">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-xs text-[#CBD5E1] text-center leading-relaxed">
                {isCelebration
                  ? "New Year 2027 booking benefits apply to quotes requested online, by email, or via WhatsApp."
                  : "Countdown runs to January 1, 2027 · 00:00 IST. Year-End & New Year offers stay open through Jan 31, 2027."}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Row: 3 Year-End / 2027 Sale Offer Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {YEAR_END_OFFERS.map((offer, idx) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="rounded-2xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/15 hover:border-[#FBBF24]/45 p-6 flex flex-col transition-all"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EA6A1A]/20 border border-[#F97316]/45 text-[#FED7AA] text-[10.5px] font-bold uppercase tracking-wider">
                  <Tag className="w-3 h-3" />
                  {offer.tag}
                </span>
                <span className="text-[11px] font-semibold text-[#93C5FD]">
                  {offer.highlight}
                </span>
              </div>

              <h3 className="font-display text-lg font-extrabold text-white leading-snug">
                {offer.title}
              </h3>

              <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed mt-2 flex-1">
                {offer.description}
              </p>

              <ul className="mt-4 pt-4 border-t border-white/10 space-y-2 text-xs text-[#E2E8F0]">
                {offer.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <Link
                to={`/contact?campaign=new-year-2027&offer=${encodeURIComponent(
                  offer.offerParam
                )}&scope=${encodeURIComponent(offer.scope)}`}
                onClick={() =>
                  trackEvent("click_offer_cta", {
                    source: "new_year_2027_card",
                    offer: offer.offerParam,
                  })
                }
                className="mt-5 inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-full bg-white text-[#0F172A] hover:bg-[#FEF3C7] text-xs font-bold transition-colors"
              >
                <span>Claim This 2027 Offer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
