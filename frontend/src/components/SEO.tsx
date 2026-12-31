import { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: "website" | "article";
  canonicalUrl?: string;
  noIndex?: boolean;
  articleTags?: string[];
  jsonLd?: object | object[];
  hreflangAlternates?: Array<{ lang: string; url: string }>;
}

const DEFAULT_ROBOTS =
  "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

const DEFAULT_KEYWORDS =
  "steel fabrication 2027, custom steel fabrication, structural steel 2027, metal buildings 2027, industrial shed fabrication Ahmedabad, year end fabrication sale, new year 2027 steel fabrication offer, Houston steel fabrication, Dallas Fort Worth steel fabrication, Gujarat fabrication workshop, D&K Scientific CAD, MJ Fabrication";

const SEO = ({
  title = "MJ Fabrication | Sheds, Shades & Steelwork in Ahmedabad (2027)",
  description = "MJ Fabrication (Est. 2003, Nava Naroda, Ahmedabad): sheds, parking & petrol pump shades, gazebos, grills, doors, railings & racks across Gujarat and export inquiries.",
  keywords = DEFAULT_KEYWORDS,
  ogTitle,
  ogDescription,
  ogImage = "https://mjfabrication.in/images/mj-fabrication-og.jpg",
  ogType = "website",
  canonicalUrl = "https://mjfabrication.in/",
  noIndex = false,
  articleTags,
  jsonLd,
  hreflangAlternates,
}: SEOProps) => {
  useEffect(() => {
    document.title = title;

    const upsertMeta = (
      attr: "name" | "property",
      key: string,
      content: string
    ) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    const robotsValue = noIndex ? "noindex, nofollow" : DEFAULT_ROBOTS;
    upsertMeta("name", "robots", robotsValue);
    upsertMeta("name", "googlebot", noIndex ? "noindex, nofollow" : "index, follow");
    upsertMeta("name", "bingbot", noIndex ? "noindex, nofollow" : "index, follow");
    upsertMeta("name", "description", description);
    if (!noIndex && keywords) {
      upsertMeta("name", "keywords", keywords);
    }
    upsertMeta("property", "og:type", ogType);
    upsertMeta("property", "og:title", ogTitle || title);
    upsertMeta("property", "og:description", ogDescription || description);
    upsertMeta("property", "og:image", ogImage);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:url", canonicalUrl);
    upsertMeta("name", "twitter:title", ogTitle || title);
    upsertMeta("name", "twitter:description", ogDescription || description);
    upsertMeta("name", "twitter:image", ogImage);

    // Optional article:tag metadata for seasonal/article SEO discovery
    document
      .querySelectorAll('meta[property="article:tag"][data-component="seo"]')
      .forEach((n) => n.remove());
    if (articleTags && articleTags.length > 0 && !noIndex) {
      articleTags.forEach((tag) => {
        const meta = document.createElement("meta");
        meta.setAttribute("property", "article:tag");
        meta.setAttribute("content", tag);
        meta.setAttribute("data-component", "seo");
        document.head.appendChild(meta);
      });
    }

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", canonicalUrl);

    document
      .querySelectorAll('link[rel="alternate"][hreflang][data-component="seo"]')
      .forEach((n) => n.remove());
    if (!noIndex && hreflangAlternates?.length) {
      hreflangAlternates.forEach(({ lang, url }) => {
        const link = document.createElement("link");
        link.setAttribute("rel", "alternate");
        link.setAttribute("hreflang", lang);
        link.setAttribute("href", url);
        link.setAttribute("data-component", "seo");
        document.head.appendChild(link);
      });
    }

    document
      .querySelectorAll('script[type="application/ld+json"][data-component="seo"]')
      .forEach((n) => n.remove());

    if (jsonLd && !noIndex) {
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
      document
        .querySelectorAll('meta[property="article:tag"][data-component="seo"]')
        .forEach((n) => n.remove());
      document
        .querySelectorAll('link[rel="alternate"][hreflang][data-component="seo"]')
        .forEach((n) => n.remove());
    };
  }, [
    title,
    description,
    keywords,
    ogTitle,
    ogDescription,
    ogImage,
    ogType,
    canonicalUrl,
    noIndex,
    articleTags,
    jsonLd,
    hreflangAlternates,
  ]);

  return null;
};

export default SEO;
