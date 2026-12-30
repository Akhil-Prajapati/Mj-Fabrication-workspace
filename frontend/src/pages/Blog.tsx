import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, FileText, MapPin, Rss, Search } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { GsapPageBanner } from "@/components/motion/GsapPageBanner";
import { blogApi, type BlogPostRecord } from "@/api/phpClient";
import { COMPANY } from "@/data/companyData";

const formatDate = (raw?: string | null) => {
  if (!raw) return "";
  const d = new Date(raw.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return raw.slice(0, 10);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const Blog = () => {
  const [posts, setPosts] = useState<BlogPostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let alive = true;
    blogApi
      .listPublished()
      .then((res) => {
        if (alive) setPosts(res.data || []);
      })
      .catch(() => {
        if (alive) setPosts([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const catOk = activeCategory === "All" || p.category === activeCategory;
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [posts, activeCategory, query]);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      "@id": "https://mjfabrication.in/blog#blog",
      name: "MJ Fabrication — Workshop Updates & Steel Fabrication Insights",
      url: "https://mjfabrication.in/blog",
      description:
        "Steel & metal fabrication guides, industrial design & CAD notes from D&K Scientific, and workshop updates from MJ Fabrication (Ahmedabad, India).",
      publisher: { "@id": "https://mjfabrication.in/#business" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://mjfabrication.in/" },
        { "@type": "ListItem", position: 2, name: "Blog", item: "https://mjfabrication.in/blog" },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="Blog & Workshop Updates 2027 | Steel Fabrication & Industrial Design | MJ Fabrication"
        description="Read 2027 workshop updates, steel & metal fabrication guides, coating notes, year-end booking insights, and industrial design & CAD updates from MJ Fabrication (India) and D&K Scientific."
        keywords="steel fabrication blog 2027, metal fabrication guides 2027, industrial shed tips Ahmedabad, CAD to manufacturing blog, D&K Scientific notes, MJ Fabrication updates"
        canonicalUrl="https://mjfabrication.in/blog"
        jsonLd={jsonLd}
      />
      <Header />

      <main>
        <GsapPageBanner
          imageSrc="/assets/hero/mj-industrial-shed.webp"
          imageAlt="Industrial steel fabrication workshop structure"
          imageWidth={1344}
          imageHeight={756}
          imageOpacityClass="opacity-65"
          badge="Workshop Updates · Technical Notes"
          title="Blog & Fabrication Insights"
          description="Practical updates from our Ahmedabad, India workshop plus industrial design, CAD, and B2B steel fabrication guides for Houston, Dallas–Fort Worth, and India buyers."
          preset="bevel-diagonal"
        />

        <section className="py-12 lg:py-16 bg-[#F8FAFC] border-b border-[#DDE5F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {/* Search & Utility Links */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative max-w-md w-full">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search articles, topics, coatings..."
                  className="w-full h-11 pl-10 pr-4 rounded-full bg-white border border-[#DDE5F0] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1558B0]/30"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={COMPANY.profiles.googleBusiness}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#DDE5F0] hover:border-[#1558B0]/40 text-xs font-semibold text-[#0F172A] hover:text-[#1558B0] transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#1558B0]" />
                  Google Business Posts
                </a>
                <a
                  href="/api/blog.php?format=rss"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#DDE5F0] hover:border-[#EA6A1A]/50 text-xs font-semibold text-[#0F172A] hover:text-[#C2410C] transition-colors"
                >
                  <Rss className="w-3.5 h-3.5 text-[#EA6A1A]" />
                  RSS Feed
                </a>
              </div>
            </div>

            {/* Category Filters (wrapped, no horizontal scrollbar) */}
            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                      activeCategory === cat
                        ? "bg-[#1558B0] text-white border-[#1558B0]"
                        : "bg-white text-[#475569] border-[#DDE5F0] hover:border-[#1558B0]/40 hover:text-[#0F172A]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-80 rounded-2xl bg-white border border-[#DDE5F0] animate-pulse"
                  />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-3xl bg-white border border-[#DDE5F0] p-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#EAF2FD] text-[#1558B0] flex items-center justify-center mx-auto">
                  <FileText className="w-6 h-6" />
                </div>
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  {posts.length === 0
                    ? "New Workshop Updates Coming Soon"
                    : "No Matching Articles Found"}
                </h2>
                <p className="text-sm text-[#475569] max-w-lg mx-auto leading-relaxed">
                  {posts.length === 0
                    ? "We publish genuine fabrication updates, CAD-to-manufacturing guides, and coating notes directly from our Ahmedabad workshop. In the meantime, browse our latest Google Business Profile updates or explore our services."
                    : "Try clearing your search or selecting a different category."}
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <a
                    href={COMPANY.profiles.googleBusiness}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1558B0] hover:bg-[#10468E] text-white text-xs sm:text-sm font-bold transition-colors"
                  >
                    View Google Updates
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#DDE5F0] bg-white hover:bg-[#F4F7FC] text-[#0F172A] text-xs sm:text-sm font-semibold transition-colors"
                  >
                    Explore Services
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                {filtered.map((post) => (
                  <article
                    key={post.id}
                    className="group bg-white rounded-2xl border border-[#DDE5F0] overflow-hidden flex flex-col hover:border-[#1558B0]/40 hover:shadow-md transition-all"
                  >
                    <Link
                      to={`/blog/${post.slug}`}
                      className="block aspect-[16/10] bg-[#E2E8F0] overflow-hidden"
                    >
                      {post.image_url ? (
                        <img
                          src={post.image_url}
                          alt={post.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#EAF2FD] text-[#1558B0]">
                          <FileText className="w-10 h-10 opacity-50" />
                        </div>
                      )}
                    </Link>

                    <div className="p-6 flex-1 flex flex-col space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="px-2.5 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] font-bold">
                          {post.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#64748B]">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(post.published_at || post.created_at)}
                        </span>
                      </div>

                      <h2 className="font-display text-lg font-extrabold text-[#0F172A] leading-snug group-hover:text-[#1558B0] transition-colors">
                        <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                      </h2>

                      <p className="text-sm text-[#475569] leading-relaxed line-clamp-3 flex-1">
                        {post.excerpt}
                      </p>

                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1558B0] hover:text-[#C2410C] pt-1 transition-colors"
                      >
                        Read Article <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-16 bg-[#0F172A] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
              Have a Steel Fabrication or CAD Project to Review?
            </h2>
            <p className="text-sm sm:text-base text-[#CBD5E1] max-w-2xl mx-auto">
              Industrial design &amp; CAD by D&amp;K Scientific → Steel &amp; metal fabrication manufactured in India by MJ Fabrication for Houston, Dallas–Fort Worth, and India buyers.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                to="/contact?unit=imperial"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold transition-colors"
              >
                Request a Quote
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/houston-texas-steel-fabrication"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/25 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
              >
                Houston, TX Page
              </Link>
              <Link
                to="/dallas-fort-worth-steel-fabrication"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/25 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
              >
                Dallas–Fort Worth Page
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
