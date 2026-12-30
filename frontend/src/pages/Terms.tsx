import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { COMPANY } from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const Terms = () => (
  <div className="min-h-screen bg-white flex flex-col">
    <SEO
      title="Terms of Service & Privacy Policy | MJ Fabrication"
      description="Terms of service, quotation guidelines, GST billing details, and privacy practices for MJ Fabrication, Nava Naroda, Ahmedabad, Gujarat."
      canonicalUrl="https://mjfabrication.in/terms"
    />
    <Header />
    <main className="flex-1 py-16 lg:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1558B0] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Terms of Service &amp; Privacy Policy
          </h1>
          <p className="text-sm text-[#64748B]">
            Last updated: December 20, 2026 · {COMPANY.name} · GSTIN: {COMPANY.gstin}
          </p>
        </div>

        <section className="space-y-3 text-sm sm:text-base text-[#334155] leading-relaxed">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            1. Quotations &amp; Scope of Work
          </h2>
          <p>
            Estimates shared via WhatsApp, phone, or email based on rough dimensions or photos are indicative. Final pricing, steel gauge, finish, delivery schedule, and site installation scope are confirmed in a written quotation after site measurement or drawing review.
          </p>
        </section>

        <section className="space-y-3 text-sm sm:text-base text-[#334155] leading-relaxed">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            2. Materials, Finishing &amp; Partner Services
          </h2>
          <p>
            Fabrication, cutting, welding, priming, and on-site installation are executed by our Nava Naroda, Ahmedabad workshop team. Specialized processes such as CNC laser cutting, hydraulic bending, hot-dip galvanizing, or oven powder coating may be coordinated through vetted local GIDC vendor partners under one GST invoice.
          </p>
        </section>

        <section className="space-y-3 text-sm sm:text-base text-[#334155] leading-relaxed">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            3. Privacy &amp; Inquiry Data
          </h2>
          <p>
            Information you submit through our contact form, email, phone, or WhatsApp (such as name, phone number, email address, project location, and site photos) is used solely to prepare your quotation, coordinate site visits, and fulfill your order. We do not sell or rent customer contact details to third parties.
          </p>
        </section>

        <section className="space-y-3 text-sm sm:text-base text-[#334155] leading-relaxed">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            4. Contact Details
          </h2>
          <p>
            For questions regarding these terms, billing, or your submitted information, please reach us at:
          </p>
          <ul className="space-y-1.5 text-sm text-[#475569] pl-4 list-disc">
            <li>
              <strong className="text-[#0F172A]">Business:</strong> {COMPANY.name} (Est. {COMPANY.established})
            </li>
            <li>
              <strong className="text-[#0F172A]">Address:</strong> {COMPANY.address.full}
            </li>
            <li>
              <strong className="text-[#0F172A]">Phone / WhatsApp:</strong>{" "}
              <a
                href={`tel:+${COMPANY.phoneRaw}`}
                onClick={() => trackEvent("click_phone", { source: "terms_page" })}
                className="text-[#1558B0] hover:underline"
              >
                {COMPANY.phoneDisplay}
              </a>
            </li>
            <li>
              <strong className="text-[#0F172A]">Email:</strong>{" "}
              <a
                href={`mailto:${COMPANY.email}`}
                onClick={() => trackEvent("click_email", { source: "terms_page" })}
                className="text-[#1558B0] hover:underline"
              >
                {COMPANY.email}
              </a>
            </li>
          </ul>
        </section>
      </div>
    </main>
    <Footer />
  </div>
);

export default Terms;
