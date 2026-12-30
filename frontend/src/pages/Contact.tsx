import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LocationSection from "@/components/LocationSection";
import ContactHero from "@/components/contact/ContactHero";
import ContactInfo from "@/components/contact/ContactInfo";
import ContactForm from "@/components/contact/ContactForm";
import WhyChooseUs from "@/components/contact/WhyChooseUs";
import SisterContactRouting from "@/components/contact/SisterContactRouting";
import FAQSection from "@/components/home/FAQSection";
import SEO from "@/components/SEO";
import { COMPANY } from "@/data/companyData";

const Contact = () => {
  const contactJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://mjfabrication.in/" },
        { "@type": "ListItem", position: 2, name: "Contact", item: "https://mjfabrication.in/contact" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: "Contact MJ Fabrication | Steel Fabrication Quotes for Houston & DFW",
      url: "https://mjfabrication.in/contact",
      mainEntity: { "@id": "https://mjfabrication.in/#business" },
      mentions: [{ "@id": "https://dandkscientific.com/#organization" }],
      relatedLink: ["https://dandkscientific.com/"],
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="Get 2027 Steel Fabrication Quote & Year-End Offers | MJ Fabrication"
        description="Claim New Year 2027 early-booking offers! Send drawings or RFQs for custom steel fabrication, structural steel components, metal buildings & canopies. Houston, DFW & India quotes within 24 hours."
        keywords="steel fabrication quote 2027, new year 2027 fabrication offer, year end discount steelwork Ahmedabad, request RFQ structural steel Texas, WhatsApp steel fabrication quote"
        canonicalUrl="https://mjfabrication.in/contact"
        jsonLd={contactJsonLd}
      />
      <Header />

      <main>
        <ContactHero />

        <section className="py-20 lg:py-24 bg-[#F4F7FC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5">
                <ContactInfo />
              </div>
              <div className="lg:col-span-7">
                <ContactForm />
              </div>
            </div>
          </div>
        </section>

        <LocationSection />
        <SisterContactRouting />
        <WhyChooseUs />
        <FAQSection />
      </main>

      <Footer />
    </div>
  );
};

export default Contact;
