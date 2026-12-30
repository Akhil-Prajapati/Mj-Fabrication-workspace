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

const Index = () => {
  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="Custom Steel Fabrication 2027 | Year-End Offers · Houston, DFW & India | MJ Fabrication"
        description="Book Q1 2027 custom steel fabrication, structural steel, industrial sheds, canopies & metal buildings. Year-End 2026 & New Year 2027 early-booking offers open! CAD by D&K Scientific; manufactured in India by MJ Fabrication."
        keywords="steel fabrication 2027, new year 2027 fabrication offer, year end steel fabrication sale, industrial shed price 2027 Ahmedabad, Q1 2027 structural steel Houston, Dallas Fort Worth steel fabrication 2027, custom metal fabrication India, parking shade offer 2027, MJ Fabrication"
        canonicalUrl="https://mjfabrication.in/"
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
