import { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
  jsonLd?: object | object[];
}

const SEO = ({
  title = "MJ Fabrication | Industrial Sheds, Shades, Railings, Doors, Windows, Grills & Racks in Ahmedabad, Gandhinagar & Gujarat",
  description = "MJ Fabrication (Est. 2003, Nava Naroda, Ahmedabad) builds industrial & government sheds, parking shades, doors, window grills, heavy railings, staircases, warehouse racks, and custom steelwork supported by trusted local Ahmedabad & Gujarat vendor partners.",
  keywords = "fabrication Ahmedabad, industrial shed manufacturer Ahmedabad, parking shade fabrication Gujarat, steel railing Gandhinagar, MS door window grill Ahmedabad, industrial rack manufacturer Ahmedabad, government fabrication contractor Gujarat, builder site fabrication work Ahmedabad, Naroda GIDC fabrication, Vatva Odhav Kathwada steel work, GIFT City fabrication, local steel fabrication support Gujarat, MJ Fabrication",
  ogTitle,
  ogDescription,
  ogImage = "https://mjfabrication.in/images/mj-fabrication-og.jpg",
  canonicalUrl = "https://mjfabrication.in/",
  jsonLd,
}: SEOProps) => {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute("content", content);
    };

    setMeta('meta[name="description"]', description);
    setMeta('meta[name="keywords"]', keywords);
    setMeta('meta[property="og:title"]', ogTitle || title);
    setMeta('meta[property="og:description"]', ogDescription || description);
    setMeta('meta[property="og:image"]', ogImage);
    setMeta('meta[property="og:url"]', canonicalUrl);
    setMeta('meta[name="twitter:title"]', ogTitle || title);
    setMeta('meta[name="twitter:description"]', ogDescription || description);
    setMeta('meta[name="twitter:image"]', ogImage);

    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.setAttribute("href", canonicalUrl);
    }

    document
      .querySelectorAll('script[type="application/ld+json"][data-component="seo"]')
      .forEach((n) => n.remove());

    if (jsonLd) {
      const items = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      items.forEach((obj) => {
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.setAttribute("data-component", "seo");
        script.textContent = JSON.stringify(obj);
        document.head.appendChild(script);
      });
    }

    return () => {
      document
        .querySelectorAll('script[type="application/ld+json"][data-component="seo"]')
        .forEach((n) => n.remove());
    };
  }, [
    title,
    description,
    keywords,
    ogTitle,
    ogDescription,
    ogImage,
    canonicalUrl,
    jsonLd,
  ]);

  return null;
};

export default SEO;
