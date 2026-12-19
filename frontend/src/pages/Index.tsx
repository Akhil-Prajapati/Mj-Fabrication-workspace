import HeroCarousel from "@/components/home/HeroCarousel";
import AboutSummary from "@/components/home/AboutSummary";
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
import { COMPANY, SEO_FAQS } from "@/data/companyData";

const Index = () => {
  const homeJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "MJ Fabrication - Industrial Sheds, Shades, Railings, Doors, Windows, Grills & Racks in Ahmedabad, Gandhinagar & Gujarat",
      description:
        "MJ Fabrication (Est. 2003, Nava Naroda, Ahmedabad) builds industrial & government sheds, parking shades, doors, window grills, heavy railings, staircases, storage racks, and custom steelwork backed by trusted local Ahmedabad & Gujarat vendor partners.",
      url: "https://mjfabrication.in/",
      mainEntity: {
        "@type": ["LocalBusiness", "ManufacturingBusiness"],
        name: COMPANY.name,
        telephone: `+${COMPANY.phoneRaw}`,
        email: COMPANY.email,
        foundingDate: COMPANY.established,
        taxID: COMPANY.gstin,
        address: {
          "@type": "PostalAddress",
          streetAddress: `${COMPANY.address.line1}, ${COMPANY.address.line2}`,
          addressLocality: COMPANY.address.city,
          addressRegion: COMPANY.address.state,
          postalCode: COMPANY.address.postalCode,
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: String(COMPANY.coordinates.lat),
          longitude: String(COMPANY.coordinates.lng),
        },
        areaServed: [
          { "@type": "City", name: "Ahmedabad" },
          { "@type": "City", name: "Gandhinagar" },
          { "@type": "State", name: "Gujarat" },
          { "@type": "Place", name: "GIFT City, Gandhinagar" },
          { "@type": "Place", name: "Naroda, Odhav, Vatva, Kathwada, Sanand & Changodar GIDC" },
          { "@type": "Country", name: "India" },
          { "@type": "Place", name: "Europe" },
          { "@type": "Place", name: "Gulf and Middle East" },
        ],
      },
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
      <SEO jsonLd={homeJsonLd} />
      <Header />
      <main>
        <HeroCarousel />
        <AboutSummary />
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
