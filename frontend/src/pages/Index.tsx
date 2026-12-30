import HeroCarousel from "@/components/home/HeroCarousel";
import { NewYear2027Section } from "@/components/home/NewYear2027";
import AboutSummary from "@/components/home/AboutSummary";
import { BlueprintTransformSequence } from "@/components/home/BlueprintTransformSequence";
import MachineryInfrastructure from "@/components/home/MachineryInfrastructure";
import CustomerReviews from "@/components/home/CustomerReviews";
import SisterHomeSpotlight from "@/components/home/SisterHomeSpotlight";
import {
  HomeCoreServices,
  HomeFeaturedProjects,
  HomeFinalCTA,
} from "@/components/home/HomeCompactSections";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { CinematicLoader } from "@/components/motion/CinematicLoader";
import { SEO_FAQS } from "@/data/companyData";

const Index = () => {
  const homeJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": "https://mjfabrication.in/#webpage",
      name: "Custom Steel Fabrication for Houston, DFW & India (2027) | MJ Fabrication",
      description:
        "Custom steel fabrication, structural steel components, industrial sheds, and commercial steelwork for Houston, Dallas–Fort Worth & India buyers. Year-End 2026 & New Year 2027 Q1 booking offers now open.",
      url: "https://mjfabrication.in/",
      inLanguage: "en-US",
      dateModified: "2026-12-30",
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
      about: { "@id": "https://mjfabrication.in/#business" },
      mentions: [{ "@id": "https://dandkscientific.com/#organization" }],
      relatedLink: ["https://dandkscientific.com/"],
    },
    {
      "@context": "https://schema.org",
      "@type": "Offer",
      name: "New Year 2027 Early Booking & Year-End Steel Fabrication Offer",
      description:
        "Lock 2026 fabrication rates, get complimentary site measurement in Ahmedabad/Gujarat, or receive free CAD review via D&K Scientific for Q1 2027 Houston & Dallas–Fort Worth export orders booked through Jan 31, 2027.",
      url: "https://mjfabrication.in/contact?campaign=new-year-2027",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      validFrom: "2026-12-20",
      validThrough: "2027-01-31",
      category: "Year-End Sale & 2027 Fabrication Booking",
      offeredBy: { "@id": "https://mjfabrication.in/#business" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: SEO_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="Custom Steel Fabrication 2027 | Year-End Offers · Houston, DFW & India | MJ Fabrication"
        description="Book Q1 2027 custom steel fabrication, structural steel, industrial sheds, canopies & metal buildings. Year-End 2026 & New Year 2027 early-booking offers open! CAD by D&K Scientific; manufactured in India by MJ Fabrication."
        keywords="steel fabrication 2027, new year 2027 fabrication offer, year end steel fabrication sale, industrial shed price 2027 Ahmedabad, Q1 2027 structural steel Houston, Dallas Fort Worth steel fabrication 2027, custom metal fabrication India, parking shade offer 2027, MJ Fabrication"
        canonicalUrl="https://mjfabrication.in/"
        jsonLd={homeJsonLd}
      />
      <CinematicLoader />
      <Header />
      <main>
        <HeroCarousel />
        <NewYear2027Section />
        <AboutSummary />
        <BlueprintTransformSequence />
        <HomeCoreServices />
        <MachineryInfrastructure topColor="#F4F7FC" bottomColor="#F4F7FC" />
        <HomeFeaturedProjects />
        <SisterHomeSpotlight />
        <CustomerReviews />
        <HomeFinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
