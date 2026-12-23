import HeroCarousel from "@/components/home/HeroCarousel";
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
      name: "Custom Steel Fabrication for Houston & Dallas–Fort Worth | MJ Fabrication",
      description:
        "Custom steel fabrication, structural steel components, industrial sheds, and commercial steelwork for Houston and Dallas–Fort Worth, Texas buyers. Design & CAD by D&K Scientific; manufactured in India by MJ Fabrication.",
      url: "https://mjfabrication.in/",
      inLanguage: "en-US",
      isPartOf: { "@id": "https://mjfabrication.in/#website" },
      about: { "@id": "https://mjfabrication.in/#business" },
      mentions: [{ "@id": "https://dandkscientific.com/#organization" }],
      relatedLink: ["https://dandkscientific.com/"],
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
        title="Custom Steel Fabrication for Houston & Dallas–Fort Worth | MJ Fabrication"
        description="Custom steel fabrication, structural steel components, industrial sheds, metal buildings & commercial steelwork for Houston and Dallas–Fort Worth, Texas buyers. Design & CAD by D&K Scientific; manufactured in India by MJ Fabrication."
        canonicalUrl="https://mjfabrication.in/"
        jsonLd={homeJsonLd}
      />
      <CinematicLoader />
      <Header />
      <main>
        <HeroCarousel />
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
