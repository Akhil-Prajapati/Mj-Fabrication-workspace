import HeroCarousel from "@/components/home/HeroCarousel";
import AboutSummary from "@/components/home/AboutSummary";
import { BlueprintTransformSequence } from "@/components/home/BlueprintTransformSequence";
import { ServiceStories } from "@/components/home/ServiceStories";
import CanopyScrollShowcase from "@/components/home/CanopyScrollShowcase";
import ProcessSection from "@/components/home/ProcessSection";
import MachineryInfrastructure from "@/components/home/MachineryInfrastructure";
import ProjectsGallery from "@/components/home/ProjectsGallery";
import { RFQScopeBuilder } from "@/components/home/RFQScopeBuilder";
import GlobalReach from "@/components/home/GlobalReach";
import CustomerReviews from "@/components/home/CustomerReviews";
import FAQSection from "@/components/home/FAQSection";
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
        title="MJ Fabrication | Sheds, Shades & Steelwork in Ahmedabad"
        description="MJ Fabrication (Est. 2003, Nava Naroda, Ahmedabad): sheds, parking & petrol pump shades, gazebos, grills, doors, railings & racks across Gujarat."
        canonicalUrl="https://mjfabrication.in/"
        jsonLd={homeJsonLd}
      />
      <CinematicLoader />
      <Header />
      <main>
        <HeroCarousel />
        <AboutSummary />
        <BlueprintTransformSequence />
        <ServiceStories />
        <CanopyScrollShowcase />
        <ProcessSection />
        <MachineryInfrastructure />
        <ProjectsGallery />
        <RFQScopeBuilder />
        <GlobalReach />
        <CustomerReviews />
        <FAQSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
