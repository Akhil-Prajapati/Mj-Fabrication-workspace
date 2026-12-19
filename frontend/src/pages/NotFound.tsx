import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft, MessageCircle, Phone } from "lucide-react";
import SEO from "@/components/SEO";
import { COMPANY } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F7FC] px-4 py-12">
      <SEO
        title="Page Not Found | MJ Fabrication"
        description="This page could not be found on MJ Fabrication."
        canonicalUrl={`https://mjfabrication.in${location.pathname}`}
        noIndex
      />
      <div className="text-center p-10 bg-white border border-[#DDE5F0] rounded-3xl shadow-sm max-w-md w-full space-y-5">
        <div className="font-display text-7xl font-extrabold text-[#1558B0] tabular-nums">
          404
        </div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">
          Page Not Found
        </h1>
        <p className="text-sm text-[#64748B]">
          Sorry, we couldn’t find that page. Explore our services or contact our Ahmedabad workshop directly.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1558B0] hover:bg-[#0F448B] text-white font-bold text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Home
          </Link>
          <Link
            to="/services"
            className="inline-flex items-center px-4 py-2.5 rounded-full bg-[#EAF2FD] hover:bg-[#DBEAFE] text-[#1558B0] font-semibold text-sm transition-colors"
          >
            Services
          </Link>
          <Link
            to="/gallery"
            className="inline-flex items-center px-4 py-2.5 rounded-full bg-[#EAF2FD] hover:bg-[#DBEAFE] text-[#1558B0] font-semibold text-sm transition-colors"
          >
            Our Work
          </Link>
        </div>
        <div className="pt-4 border-t border-[#EDF2F7] flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
          <a
            href={`tel:+${COMPANY.phoneRaw}`}
            onClick={() => trackEvent("click_phone", { source: "not_found" })}
            className="inline-flex items-center gap-1.5 text-[#0F172A] hover:text-[#1558B0]"
          >
            <Phone className="w-3.5 h-3.5" />
            {COMPANY.phoneDisplay}
          </a>
          <a
            href={COMPANY.buildWhatsAppUrl("Hello MJ Fabrication, I would like a quote.")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("click_whatsapp", { source: "not_found" })}
            className="inline-flex items-center gap-1.5 text-[#15803D] hover:underline"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
