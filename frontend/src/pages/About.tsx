import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MachineryInfrastructure from "@/components/home/MachineryInfrastructure";
import GlobalReach from "@/components/home/GlobalReach";
import SEO from "@/components/SEO";
import { COMPANY, WHY_CHOOSE_US } from "@/data/companyData";
import {
  AnimatedCounter,
  EASE_OUT,
  MagneticButton,
} from "@/components/motion/IndustrialMotion";
import { AnimatedContent, SplitText, TiltedCard } from "@/components/reactbits";

const About = () => {
  const aboutJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://mjfabrication.in/" },
        { "@type": "ListItem", position: 2, name: "About", item: "https://mjfabrication.in/about" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "About MJ Fabrication | Nava Naroda, Ahmedabad Since 2003",
      url: "https://mjfabrication.in/about",
      about: { "@id": "https://mjfabrication.in/#business" },
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="About MJ Fabrication | Nava Naroda, Ahmedabad Since 2003"
        description="Learn about MJ Fabrication in Nava Naroda, Ahmedabad (est. 2003): skilled steelwork, right-gauge checks & local GIDC partner support across Gujarat."
        canonicalUrl="https://mjfabrication.in/about"
        jsonLd={aboutJsonLd}
      />
      <Header />

      <main>
        {/* Clean Daylight-Blue Page Hero */}
        <section className="relative bg-[#0F172A] text-white overflow-hidden">
          <img
            src="/assets/hero/mj-balcony-railings.webp"
            alt="Multi-floor matte-charcoal steel balcony safety railings by MJ Fabrication"
            width={1344}
            height={756}
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/90 via-[#0F172A]/70 to-[#0F172A]/40" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-28">
            <div className="max-w-3xl space-y-5">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold">
                Established {COMPANY.established} · Nava Naroda, Ahmedabad
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                <SplitText text="20+ Years of Honest, Strong Steelwork" mode="mount" delay={0.05} />
              </h1>
              <p className="text-base sm:text-lg text-[#E2E8F0] leading-relaxed">
                From government &amp; factory sheds to complete building doors, window grills, heavy railings, and warehouse racks — we deliver reliable work you can trust for decades.
              </p>
            </div>
          </div>
        </section>

        {/* Our Story */}
        <section className="py-20 lg:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.5, ease: EASE_OUT }}
                className="lg:col-span-6 space-y-6"
              >
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
                  Our Story
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] leading-tight">
                  Built in Ahmedabad for Builders, Factories &amp; Campuses
                </h2>
                <p className="text-base text-[#334155] leading-relaxed">
                  Since 2003, MJ Fabrication has grown from a dedicated local workshop in Nava Naroda into a full-scale steel fabrication partner serving Ahmedabad, Gandhinagar, GIFT City, and all of Gujarat.
                </p>
                <p className="text-base text-[#475569] leading-relaxed">
                  We handle everyday essential work like industrial sheds, parking shades, full building window grills, doors, railings, and warehouse racks — alongside custom welded frames and brackets. Whenever a project needs specialized processes like powder coating, galvanizing, bending, or CNC laser-cut designs, we coordinate everything seamlessly through trusted local Ahmedabad GIDC vendor partners.
                </p>

                <ul className="space-y-3 pt-2">
                  {[
                    "IS-grade MS & SS steel sourced from verified local dealers",
                    "Dedicated team for site measurement, fabrication & fitting",
                    "Trusted local GIDC partner network under one clear GST bill",
                  ].map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-3 text-sm font-medium text-[#0F172A]"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#1558B0] shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 flex flex-wrap items-center gap-5">
                  <MagneticButton>
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1558B0] hover:bg-[#0F448B] text-white font-bold text-sm shadow-sm transition-colors"
                    >
                      Talk to Our Team <ArrowRight className="w-4 h-4" />
                    </Link>
                  </MagneticButton>
                  <span className="inline-flex items-center gap-1.5 text-sm text-[#475569]">
                    <MapPin className="w-4 h-4 text-[#EA6A1A]" />
                    Nava Naroda, Ahmedabad
                  </span>
                </div>
              </motion.div>

              <div className="lg:col-span-6 space-y-6">
                <TiltedCard maxTilt={4.5} className="rounded-3xl">
                  <div className="rounded-3xl overflow-hidden shadow-lg border border-[#DDE5F0] aspect-[16/10]">
                    <img
                      src="/assets/about/mj-farmhouse-gazebo.webp"
                      alt="Matte-charcoal steel farmhouse gazebo and pergola canopy on stone patio"
                      width={1152}
                      height={864}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </TiltedCard>

                <div className="grid grid-cols-3 gap-5">
                  <div className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl p-6 text-center">
                    <div className="font-display text-3xl font-extrabold text-[#1558B0]">
                      <AnimatedCounter value={20} suffix="+" />
                    </div>
                    <div className="text-xs font-medium text-[#475569] mt-1">
                      Years Est. 2003
                    </div>
                  </div>
                  <div className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl p-6 text-center">
                    <div className="font-display text-3xl font-extrabold text-[#1558B0]">
                      <AnimatedCounter value={1500} suffix="+" />
                    </div>
                    <div className="text-xs font-medium text-[#475569] mt-1">
                      Projects Done
                    </div>
                  </div>
                  <div className="bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl p-6 text-center">
                    <div className="font-display text-3xl font-extrabold text-[#EA6A1A]">
                      <AnimatedCounter value={100} suffix="%" />
                    </div>
                    <div className="text-xs font-medium text-[#475569] mt-1">
                      Right-Gauge Steel
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Journey Timeline (2003 – Today) */}
        <section className="py-20 lg:py-28 bg-white border-t border-[#DDE5F0]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFF3EB] text-[#C2410C] text-xs font-bold">
                Our Journey
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
                Two Decades of Steady Growth in Ahmedabad
              </h2>
              <p className="text-sm sm:text-base text-[#475569]">
                From a focused local workshop in Nava Naroda to completing 1,500+ projects across Gujarat.
              </p>
            </div>

            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute left-5 sm:left-1/2 sm:-translate-x-px top-4 bottom-4 w-[3px] bg-gradient-to-b from-[#1558B0] via-[#2B7AE4] to-[#EA6A1A] rounded-full"
              />

              <div className="space-y-10">
                {[
                  {
                    year: "2003",
                    title: "Started in Nava Naroda, Ahmedabad",
                    text: "Began with a dedicated welding workshop crafting durable doors, window grills, main gates, and everyday fabrication for local homes and shops.",
                  },
                  {
                    year: "2008",
                    title: "Sheds, Petrol Pump & Parking Shades",
                    text: "Expanded into industrial factory sheds, petrol pump canopies, parking shades, and government or institutional structures.",
                  },
                  {
                    year: "2013",
                    title: "AMC, GMC, School & Builder Contracts",
                    text: "Partnered with civic agencies, schools, builders, and contractors across Ahmedabad & Gandhinagar to deliver walkway shades, grills, doors, railings, and entrance canopies.",
                  },
                  {
                    year: "2018",
                    title: "Heavy Railings, Stairs & Storage Racks",
                    text: "Added custom staircases, safety railings, and heavy-duty godown/warehouse racks tailored to factory layouts across GIDC estates.",
                  },
                  {
                    year: "2021",
                    title: "Strong Local GIDC Vendor Network",
                    text: "Built dependable partnerships across Naroda, Odhav, and Vatva GIDC for steel sourcing, powder coating, galvanizing, bending, and laser-cut designs — giving clients one clear bill.",
                  },
                  {
                    year: "Today",
                    title: "1,500+ Completed Projects & Growing",
                    text: "Serving Ahmedabad, Gandhinagar, GIFT City, and all of Gujarat — plus safe export packing for India, Gulf, and Europe orders.",
                  },
                ].map((milestone, idx) => {
                  const isLeft = idx % 2 === 0;
                  return (
                    <motion.div
                      key={milestone.year}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_OUT }}
                      className={`relative flex items-start sm:items-center ${
                        isLeft ? "sm:flex-row" : "sm:flex-row-reverse"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-[#1558B0] border-4 border-white shadow-md flex items-center justify-center shrink-0 z-10 sm:absolute sm:left-1/2 sm:-translate-x-1/2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FDBA74]" />
                      </div>

                      <div
                        className={`ml-5 sm:ml-0 w-full sm:w-[45%] bg-[#F4F7FC] border border-[#DDE5F0] rounded-2xl p-6 shadow-sm ${
                          isLeft ? "sm:mr-auto sm:text-right" : "sm:ml-auto sm:text-left"
                        }`}
                      >
                        <span className="inline-block px-3 py-1 rounded-full bg-[#1558B0] text-white text-xs font-bold mb-2.5 tabular-nums">
                          {milestone.year}
                        </span>
                        <h3 className="font-display text-lg font-bold text-[#0F172A] mb-1.5">
                          {milestone.title}
                        </h3>
                        <p className="text-sm text-[#475569] leading-relaxed">
                          {milestone.text}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-20 lg:py-24 bg-[#F4F7FC] border-t border-[#DDE5F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold">
                Why Customers Trust Us
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
                Simple Values That Keep Clients Coming Back
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {WHY_CHOOSE_US.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <AnimatedContent key={item.title} delay={idx * 0.06} className="h-full">
                    <div className="bg-white border border-[#DDE5F0] rounded-2xl p-7 space-y-4 shadow-sm h-full">
                      <div className="w-11 h-11 rounded-xl bg-[#EAF2FD] text-[#1558B0] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0F172A]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </AnimatedContent>
                );
              })}
            </div>
          </div>
        </section>

        <MachineryInfrastructure topColor="#F4F7FC" bottomColor="#1558B0" />
        <GlobalReach topColor="#1558B0" bottomColor="#0F172A" />
      </main>

      <Footer />
    </div>
  );
};

export default About;
