import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LocationSection from "@/components/LocationSection";
import ContactHero from "@/components/contact/ContactHero";
import ContactInfo from "@/components/contact/ContactInfo";
import ContactForm from "@/components/contact/ContactForm";
import WhyChooseUs from "@/components/contact/WhyChooseUs";
import SEO from "@/components/SEO";
import { COMPANY } from "@/data/companyData";

const Contact = () => {
  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact MJ Fabrication - Free Quote in Ahmedabad, Gandhinagar & Gujarat",
    url: "https://mjfabrication.in/contact",
    mainEntity: {
      "@type": ["LocalBusiness", "ManufacturingBusiness"],
      name: COMPANY.name,
      telephone: `+${COMPANY.phoneRaw}`,
      email: COMPANY.email,
      taxID: COMPANY.gstin,
      address: {
        "@type": "PostalAddress",
        streetAddress: `${COMPANY.address.line1}, ${COMPANY.address.line2}`,
        addressLocality: COMPANY.address.city,
        addressRegion: COMPANY.address.state,
        postalCode: COMPANY.address.postalCode,
        addressCountry: "IN",
      },
    },
  };

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="Contact MJ Fabrication | Get a Free Quote in Ahmedabad, Gandhinagar & Gujarat"
        description="Call or WhatsApp MJ Fabrication (+91 97129 29748) for sheds, shades, window grills, doors, railings, racks & custom steelwork in Nava Naroda, Ahmedabad, Gujarat."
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
        <WhyChooseUs />
      </main>

      <Footer />
    </div>
  );
};

export default Contact;
