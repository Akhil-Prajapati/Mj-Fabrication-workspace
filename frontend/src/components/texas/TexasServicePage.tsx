import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Compass,
  Factory,
  FileCode2,
  Layers,
  Mail,
  MessageCircle,
  Package,
  PaintBucket,
  Ruler,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { GsapPageBanner } from "@/components/motion/GsapPageBanner";
import { COMPANY } from "@/data/companyData";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { trackEvent } from "@/lib/analytics";

export interface TexasMarketConfig {
  slug: string;
  regionShort: string;
  regionFull: string;
  seoTitle: string;
  seoDescription: string;
  heroBadge: string;
  heroTitle: string;
  heroDescription: string;
  heroImage: string;
  heroImageAlt: string;
  introHeading: string;
  introParagraphs: string[];
  applicationsHeading: string;
  applications: Array<{
    title: string;
    description: string;
    image: string;
    alt: string;
  }>;
  areasCovered: string[];
  faqs: Array<{ q: string; a: string }>;
  siblingLink: {
    label: string;
    to: string;
    description: string;
  };
}

export const TexasServicePage = ({ config }: { config: TexasMarketConfig }) => {
  const canonicalUrl = `https://mjfabrication.in/${config.slug}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://mjfabrication.in/" },
        { "@type": "ListItem", position: 2, name: "Services", item: "https://mjfabrication.in/services" },
        { "@type": "ListItem", position: 3, name: `${config.regionShort} Steel Fabrication`, item: canonicalUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: `${config.regionFull} Custom Steel Fabrication & Engineering Support`,
      serviceType: "Custom Steel Fabrication and Structural Steel Components",
      description: config.seoDescription,
      url: canonicalUrl,
      provider: { "@id": "https://mjfabrication.in/#business" },
      areaServed: {
        "@type": "AdministrativeArea",
        name: `${config.regionFull}`,
        containedInPlace: { "@type": "State", name: "Texas" },
      },
      mentions: [{ "@id": "https://dandkscientific.com/#organization" }],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: config.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title={`${config.seoTitle.replace(" | MJ Fabrication", "")} (2027) | MJ Fabrication`}
        description={`${config.seoDescription} Q1 2027 CAD-to-fabrication slots and complimentary drawing review open.`}
        keywords={`${config.regionFull} steel fabrication 2027, Q1 2027 offshore steel fabrication India, structural steel ${config.regionShort} 2027, custom weldments export Texas, metal building framing 2027, D&K Scientific CAD`}
        canonicalUrl={canonicalUrl}
        jsonLd={jsonLd}
      />
      <Header />

      <main>
        <GsapPageBanner
          imageSrc={config.heroImage}
          imageAlt={config.heroImageAlt}
          imageWidth={1344}
          imageHeight={756}
          imageOpacityClass="opacity-70"
          badge={config.heroBadge}
          title={config.heroTitle}
          description={config.heroDescription}
          preset="bevel-diagonal"
        />

        {/* Clear, transparent manufacturing base & workflow notice */}
        <section className="py-4 sm:py-5 bg-[#F4F7FC] border-b border-[#DDE5F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[#EAF2FD] border border-[#CFE0F7] text-[#1558B0] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                <strong className="text-[#0F172A]">Manufactured in India (Ahmedabad, Gujarat):</strong>{" "}
                We serve {config.regionShort} buyers remotely for export fabrication inquiries. No local Texas office or warehouse is maintained.
              </p>
            </div>
            <Link
              to={`/contact?region=${config.slug.includes("houston") ? "houston" : "dfw"}&unit=imperial`}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1558B0] hover:bg-[#10468E] text-white text-xs sm:text-sm font-bold shadow-sm whitespace-nowrap shrink-0 transition-colors self-start sm:self-center"
            >
              <span>Request an Export Quote</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Market Overview & 2-Step Workflow */}
        <section className="py-16 lg:py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold flex-wrap">
                <CountryFlag code="IN" className="w-[16px] h-[11px]" />
                <span>India Manufacturing Base ·</span>
                <CountryFlag code="US" className="w-[16px] h-[11px]" />
                <span>{config.regionShort} Inquiries</span>
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
                {config.introHeading}
              </h2>
              {config.introParagraphs.map((para) => (
                <p
                  key={para.slice(0, 32)}
                  className="text-sm sm:text-base text-[#475569] leading-relaxed"
                >
                  {para}
                </p>
              ))}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to={`/contact?region=${config.slug.includes("houston") ? "houston" : "dfw"}&unit=imperial`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold transition-colors"
                >
                  Send Drawings for Quote
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={`mailto:${COMPANY.email}`}
                  onClick={() => trackEvent("click_email", { source: config.slug })}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#DDE5F0] bg-white hover:bg-[#F4F7FC] text-[#0F172A] text-sm font-semibold transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#1558B0]" />
                  {COMPANY.email}
                </a>
              </div>
            </div>

            {/* Workflow Card: D&K Scientific -> MJ Fabrication */}
            <div className="lg:col-span-5 rounded-3xl bg-[#0F172A] text-white p-7 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#93C5FD]">
                  Two-Company Workflow
                </span>
                <h3 className="font-display text-2xl font-extrabold">
                  From Engineering CAD to Fabricated Steel
                </h3>
              </div>

              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/10 text-[#FDBA74] flex items-center justify-center shrink-0">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[#FDBA74]">
                      Step 1 · Engineering Design &amp; CAD
                    </div>
                    <h4 className="font-display text-base font-bold">
                      D&amp;K Scientific
                    </h4>
                    <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                      Handles 2D/3D CAD modeling, technical development, drafting, and simulation preparation before steel cutting begins.
                    </p>
                    <a
                      href="https://dandkscientific.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#93C5FD] hover:text-white underline underline-offset-4 pt-0.5"
                    >
                      Visit dandkscientific.com
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="h-px bg-white/15" />

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#1558B0] text-white flex items-center justify-center shrink-0">
                    <Factory className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[#93C5FD]">
                      Step 2 · Steel Fabrication &amp; Finishing
                    </div>
                    <h4 className="font-display text-base font-bold">
                      MJ Fabrication (India)
                    </h4>
                    <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                      Manufactures the final welded steelwork, hardware, modular assemblies, and protective coatings at our Ahmedabad workshop, packed for export inquiry requirements.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Relevant Steel Fabrication Capabilities */}
        <section className="py-16 lg:py-24 bg-[#F4F7FC] border-y border-[#DDE5F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12 space-y-2.5">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-[#DDE5F0] text-[#1558B0] text-xs font-bold">
                What We Manufacture
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
                {config.applicationsHeading}
              </h2>
              <p className="text-sm sm:text-base text-[#475569]">
                Representative workshop capabilities manufactured in India. Final US local engineering stamps and site installation remain with your local Texas-licensed engineer and contractor.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {config.applications.map((app) => (
                <article
                  key={app.title}
                  className="bg-white rounded-2xl border border-[#DDE5F0] overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] bg-[#E2E8F0] overflow-hidden">
                    <img
                      src={app.image}
                      alt={app.alt}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-2 flex-1">
                    <h3 className="font-display text-lg font-bold text-[#0F172A]">
                      {app.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {app.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1558B0] hover:text-[#C2410C] transition-colors"
              >
                Explore All Fabrication Services <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F172A] hover:text-[#1558B0] transition-colors"
              >
                View Workshop Gallery &amp; 3D Studio <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Technical Fabrication Specifications & Export Readiness */}
        <section className="py-16 lg:py-20 bg-white border-b border-[#DDE5F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl space-y-2">
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFF3EB] text-[#C2410C] text-xs font-bold">
                  Technical Specifications
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                  Materials, Finishes &amp; Drawing Standards for {config.regionShort}
                </h2>
                <p className="text-sm text-[#475569]">
                  Practical workshop capabilities confirmed against your project drawings prior to quoting. No local US certifications or PE stamps are claimed — final compliance review stays with your Texas engineer of record.
                </p>
              </div>
              <Link
                to={`/contact?region=${config.slug.includes("houston") ? "houston" : "dfw"}&unit=imperial`}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#1558B0] hover:text-[#C2410C] whitespace-nowrap shrink-0 transition-colors"
              >
                Start Imperial RFQ <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  icon: Layers,
                  label: "Steel & Structural Sections",
                  value:
                    "Mild steel plates, angles, channels, I-beams, hollow square/rectangular tubes, checkered plates, and base plates matched to drawing specs.",
                },
                {
                  icon: Wrench,
                  label: "Fabrication Processes",
                  value:
                    "Cutting, drilling, fit-up, MIG/SMAW welding, sub-assembly alignment, and partner CNC laser or plasma cutting when required by your drawing.",
                },
                {
                  icon: PaintBucket,
                  label: "Surface Preparation & Coatings",
                  value:
                    "Wire brushing, red-oxide or zinc-rich primer, industrial spray paint, and partner powder coating or hot-dip galvanizing on request.",
                },
                {
                  icon: FileCode2,
                  label: "Supported CAD Formats",
                  value:
                    "STEP / STP, DWG, DXF, IGES, PDF engineering drawings, or sketches. 2D/3D CAD preparation available through D&K Scientific.",
                },
                {
                  icon: Ruler,
                  label: "Imperial & Metric Drawings",
                  value:
                    "We review both US Imperial (in / ft) and Metric (mm / m) drawings and confirm dimensions and material grades before fabrication starts.",
                },
                {
                  icon: Package,
                  label: "Export Packing & Coordination",
                  value:
                    "Bolted flat-pack or crated sub-assemblies prepared for shipping through your nominated freight forwarder. Commercial terms agreed per RFQ.",
                },
              ].map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-2xl border border-[#DDE5F0] bg-[#F8FAFC] p-5 space-y-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-[#EAF2FD] text-[#1558B0] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <h3 className="font-display text-sm font-bold text-[#0F172A]">
                        {spec.label}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {spec.value}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Regional Scope + FAQs */}
        <section className="py-16 lg:py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1558B0] uppercase tracking-wider">
                <Building2 className="w-4 h-4" />
                Inquiry Coverage
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                Serving Buyers Across {config.regionFull}
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                We welcome B2B RFQ inquiries from general contractors, industrial facility teams, equipment OEMs, and procurement managers across these areas (fulfilled remotely from our manufacturing base in India):
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {config.areasCovered.map((area) => (
                  <li
                    key={area}
                    className="flex items-center gap-2 text-sm font-medium text-[#0F172A]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                    {area}
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-[#E5ECF5]">
                <Link
                  to={config.siblingLink.to}
                  className="block rounded-2xl border border-[#DDE5F0] bg-[#F4F7FC] hover:bg-[#EAF2FD] p-5 transition-colors"
                >
                  <div className="text-xs font-bold text-[#1558B0] uppercase tracking-wider">
                    Related Texas Region
                  </div>
                  <div className="font-display text-lg font-bold text-[#0F172A] mt-1 flex items-center justify-between gap-2">
                    <span>{config.siblingLink.label}</span>
                    <ArrowRight className="w-4 h-4 text-[#1558B0]" />
                  </div>
                  <p className="text-xs text-[#475569] mt-1">
                    {config.siblingLink.description}
                  </p>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                Frequently Asked Questions for {config.regionShort} Buyers
              </h2>
              <div className="divide-y divide-[#DDE5F0] border-y border-[#DDE5F0]">
                {config.faqs.map((faq) => (
                  <div key={faq.q} className="py-5 space-y-2">
                    <h3 className="font-display text-base font-bold text-[#0F172A]">
                      {faq.q}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom US Buyer CTA */}
        <section className="py-16 bg-[#0F172A] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
              Have Drawings or a Fabrication RFQ in {config.regionShort}?
            </h2>
            <p className="text-sm sm:text-base text-[#CBD5E1] max-w-2xl mx-auto leading-relaxed">
              Send your scope, sketches, or CAD files to review engineering support with D&amp;K Scientific and manufacturing with MJ Fabrication in India.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to={`/contact?region=${config.slug.includes("houston") ? "houston" : "dfw"}&unit=imperial`}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold transition-colors"
              >
                Request an Imperial Quote
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={COMPANY.buildWhatsAppUrl(
                  `Hello MJ Fabrication, I am inquiring from ${config.regionFull} about custom steel fabrication.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("click_whatsapp", { source: config.slug })}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/30 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#4ADE80]" />
                WhatsApp Inquiry
              </a>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#93C5FD] hover:text-white transition-colors"
              >
                About Our India Workshop
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
