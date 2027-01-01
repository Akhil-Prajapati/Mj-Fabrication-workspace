import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar, Star, User } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { blogApi, type BlogPostRecord } from "@/api/phpClient";
import { COMPANY } from "@/data/companyData";

const formatDate = (raw?: string | null) => {
  if (!raw) return "";
  const d = new Date(raw.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return raw.slice(0, 10);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

/** Safe markdown-lite renderer (zero dangerouslySetInnerHTML) */
const ArticleBody = ({ content }: { content: string }) => {
  const blocks = content.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

  return (
    <div className="space-y-5 text-[15px] sm:text-base text-[#334155] leading-relaxed">
      {blocks.map((block, idx) => {
        if (block.startsWith("## ")) {
          return (
            <h2
              key={idx}
              className="font-display text-2xl font-extrabold text-[#0F172A] pt-3"
            >
              {block.slice(3)}
            </h2>
          );
        }
        if (block.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="font-display text-lg font-bold text-[#0F172A] pt-2"
            >
              {block.slice(4)}
            </h3>
          );
        }

        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        const isBulletList = lines.every((l) => l.startsWith("- ") || l.startsWith("• "));
        const isNumberedList = lines.every((l) => /^\d+\.\s/.test(l));

        const renderInlineBold = (text: string) => {
          const parts = text.split(/(\*\*[^*]+\*\*)/g);
          return parts.map((part, i) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={i} className="font-semibold text-[#0F172A]">
                {part.slice(2, -2)}
              </strong>
            ) : (
              part
            )
          );
        };

        if (isBulletList) {
          return (
            <ul key={idx} className="list-disc pl-6 space-y-2">
              {lines.map((line, i) => (
                <li key={i}>{renderInlineBold(line.replace(/^[-•]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }
        if (isNumberedList) {
          return (
            <ol key={idx} className="list-decimal pl-6 space-y-2">
              {lines.map((line, i) => (
                <li key={i}>{renderInlineBold(line.replace(/^\d+\.\s+/, ""))}</li>
              ))}
            </ol>
          );
        }

        return <p key={idx}>{renderInlineBold(lines.join(" "))}</p>;
      })}
    </div>
  );
};

const BlogPost = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPostRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setNotFound(false);
    blogApi
      .getBySlug(slug)
      .then((res) => {
        if (alive) setPost(res.data);
      })
      .catch(() => {
        if (alive) setNotFound(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  const canonicalUrl = `https://mjfabrication.in/blog/${slug}`;
  const seoTitle = post?.title
    ? `${post.title.slice(0, 44).trimEnd()}${post.title.length > 44 ? "…" : ""} | MJ Fab`
    : "Steel Fabrication Article | MJ Fab";
  const seoDescription = post?.excerpt
    ? post.excerpt.length > 157
      ? `${post.excerpt.slice(0, 154).trimEnd()}…`
      : post.excerpt
    : "Steel fabrication guides and workshop insights from MJ Fabrication in Ahmedabad, India.";
  const jsonLd = post
    ? [
        {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          image: post.image_url
            ? post.image_url.startsWith("http")
              ? post.image_url
              : `https://mjfabrication.in${post.image_url}`
            : "https://mjfabrication.in/images/mj-fabrication-og.jpg",
          datePublished: (post.published_at || post.created_at || "").replace(" ", "T"),
          dateModified: (post.updated_at || post.published_at || post.created_at || "").replace(" ", "T"),
          author: {
            "@type": "Organization",
            name: post.author || "MJ Fabrication",
          },
          publisher: { "@id": "https://mjfabrication.in/#business" },
          mainEntityOfPage: canonicalUrl,
          articleSection: post.category,
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://mjfabrication.in/" },
            { "@type": "ListItem", position: 2, name: "Blog", item: "https://mjfabrication.in/blog" },
            { "@type": "ListItem", position: 3, name: post.title, item: canonicalUrl },
          ],
        },
      ]
    : undefined;

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title={seoTitle}
        description={seoDescription}
        ogType="article"
        canonicalUrl={canonicalUrl}
        jsonLd={jsonLd}
      />
      <Header />

      <main className="py-12 lg:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1558B0] hover:text-[#C2410C] mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </Link>

          {loading ? (
            <div className="space-y-4">
              <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
              <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
              <div className="h-40 bg-slate-100 rounded-xl animate-pulse" />
            </div>
          ) : notFound || !post ? (
            <div className="rounded-3xl border border-[#DDE5F0] bg-[#F8FAFC] p-10 text-center space-y-4">
              <h1 className="font-display text-2xl font-extrabold text-[#0F172A]">
                Article Not Found
              </h1>
              <p className="text-sm text-[#475569]">
                This article may still be a draft or may have been moved.
              </p>
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1558B0] text-white text-sm font-bold"
              >
                Browse All Posts
              </Link>
            </div>
          ) : (
            <article className="space-y-8">
              <header className="space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="px-3 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] font-bold">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#64748B]">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(post.published_at || post.created_at)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#64748B]">
                    <User className="w-3.5 h-3.5" />
                    {post.author || "MJ Fabrication Team"}
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] leading-tight tracking-tight">
                  {post.title}
                </h1>

                {post.excerpt && (
                  <p className="text-base sm:text-lg text-[#475569] leading-relaxed">
                    {post.excerpt}
                  </p>
                )}
              </header>

              {post.image_url && (
                <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[#E2E8F0] border border-[#DDE5F0]">
                  <img
                    src={post.image_url}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <ArticleBody content={post.content} />

              {/* Workflow + Review Box */}
              <div className="rounded-3xl bg-[#0F172A] text-white p-7 sm:p-8 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#93C5FD]">
                  Two-Company Workflow · Made in India
                </div>
                <h2 className="font-display text-2xl font-extrabold">
                  Need Steel Fabrication or CAD Support?
                </h2>
                <p className="text-sm text-[#CBD5E1] leading-relaxed">
                  D&amp;K Scientific handles industrial design, CAD modeling, and technical development. MJ Fabrication manufactures the final steel &amp; metal assemblies in Ahmedabad, Gujarat, India for Houston, Dallas–Fort Worth, and India buyers.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to="/contact?unit=imperial#quote-form"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold transition-colors"
                  >
                    Request a Quote
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href={COMPANY.profiles.googleReview}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-white/25 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
                  >
                    <Star className="w-4 h-4 text-[#FBBF24]" />
                    Leave a Google Review
                  </a>
                </div>
              </div>
            </article>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPost;
