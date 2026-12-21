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
  WhyMJBand,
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
      name: "MJ Fabrication | Sheds, Shades & Steelwork in Ahmedabad",
      description:
        "MJ Fabrication (Est. 2003, Nava Naroda, Ahmedabad): sheds, parking & petrol pump shades, gazebos, grills, doors, railings & racks across Gujarat.",
      url: "https://mjfabrication.in/",
      inLanguage: "en-IN",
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
        title="MJ Fabrication | Petrol Pump Shades, Industrial Sheds & Steelwork in Gujarat"
        description="GST-registered steel fabrication vendor in Nava Naroda, Ahmedabad (Est. 2003). Petrol pump canopy shades, industrial & PEB sheds, EV parking shades, EPC site steelwork, AMC/GMC canopies, racks & gates across Gujarat."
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
        <WhyMJBand />
        <CustomerReviews />
        <HomeFinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
