import { GsapPageBanner } from "@/components/motion/GsapPageBanner";

const ContactHero = () => (
  <GsapPageBanner
    imageSrc="/assets/projects/mj-geometric-compound-gate.webp"
    imageAlt="Custom welded steel compound gate by MJ Fabrication, Ahmedabad"
    imageWidth={1360}
    imageHeight={768}
    imageOpacityClass="opacity-30"
    badge="Free Quotes · Reply Within 24 Hours"
    title="Contact MJ Fabrication"
    description="Call, WhatsApp a site photo, or fill the quick form below. We serve Ahmedabad, Gandhinagar, GIFT City, and all of Gujarat."
    preset="curtain-left"
  />
);

export default ContactHero;
