import { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  Pencil,
  Plus,
  Rss,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { blogApi, type BlogPostRecord, type BlogStatus } from "@/api/phpClient";
import {
  BLOG_CATEGORIES,
  DAILY_BLOG_IDEAS,
  WORKSHOP_PHOTO_CHOICES,
  slugifyClient,
} from "@/data/blogIdeas";
import { toast } from "@/hooks/use-toast";
import { PageHeader } from "@/components/admin/PageHeader";
import { FormSkeleton } from "@/components/admin/LoadingState";

const EMPTY_FORM = {
  title: "",
  slug: "",
  category: "Steel Fabrication",
  excerpt: "",
  content: "",
  image_url: "",
  image_prompt: "",
  author: "MJ Fabrication Team",
  status: "draft" as BlogStatus,
};

const BlogPage = () => {
  const [posts, setPosts] = useState<BlogPostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const [filterStatus, setFilterStatus] = useState<"all" | BlogStatus>("all");
  const [aiTopic, setAiTopic] = useState("");
  const [generatingAi, setGeneratingAi] = useState(false);
  const [ideaIndex, setIdeaIndex] = useState(() => {
    try {
      const saved = window.localStorage.getItem("mjf_blog_idea_idx");
      return saved ? Math.max(0, Number.parseInt(saved, 10) || 0) : 0;
    } catch {
      return 0;
    }
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const res = await blogApi.listAll();
      setPosts(res.data || []);
    } catch (err) {
      toast({
        title: "Could not load blog posts",
        description:
          err instanceof Error
            ? err.message
            : "Make sure api/blog.php is uploaded to your server.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const flashCopied = (key: string, label: string) => {
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
    toast({ title: "Copied", description: label });
  };

  const openNewEditor = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowPhotoPicker(false);
    setShowEditor(true);
  };

  const handleGenerateIdea = () => {
    const existingLower = new Set(posts.map((p) => p.title.trim().toLowerCase()));
    let pickedIdx = ideaIndex % DAILY_BLOG_IDEAS.length;
    for (let offset = 0; offset < DAILY_BLOG_IDEAS.length; offset++) {
      const candidateIdx = (ideaIndex + offset) % DAILY_BLOG_IDEAS.length;
      if (!existingLower.has(DAILY_BLOG_IDEAS[candidateIdx].title.trim().toLowerCase())) {
        pickedIdx = candidateIdx;
        break;
      }
    }
    const idea = DAILY_BLOG_IDEAS[pickedIdx];
    const nextIdx = (pickedIdx + 1) % DAILY_BLOG_IDEAS.length;
    setIdeaIndex(nextIdx);
    try {
      window.localStorage.setItem("mjf_blog_idea_idx", String(nextIdx));
    } catch {
      // ignore storage errors
    }
    setEditingId(null);
    setForm({
      title: idea.title,
      slug: slugifyClient(idea.title),
      category: idea.category,
      excerpt: idea.excerpt,
      content: idea.content,
      image_url: idea.suggestedImage,
      image_prompt: idea.imagePrompt,
      author: "MJ Fabrication Team",
      status: "draft",
    });
    setShowPhotoPicker(false);
    setShowEditor(true);
    toast({
      title: "Built-In Draft Loaded",
      description: `Loaded "${idea.category}" draft (${pickedIdx + 1}/${DAILY_BLOG_IDEAS.length}). Add Gemini key in private/config.php for unlimited unique AI posts!`,
    });
  };

  const handleGenerateWithGemini = async () => {
    setGeneratingAi(true);
    try {
      const res = await blogApi.generateAiDraft({
        topic: aiTopic.trim() || undefined,
      });
      const draft = res.data;
      setEditingId(null);
      setForm({
        title: draft.title,
        slug: slugifyClient(draft.title),
        category: draft.category || "Steel Fabrication",
        excerpt: draft.excerpt || "",
        content: draft.content || "",
        image_url: "",
        image_prompt: draft.image_prompt || "",
        author: "MJ Fabrication Team",
        status: "draft",
      });
      setShowPhotoPicker(false);
      setShowEditor(true);
      toast({
        title: "Unique Gemini Draft Ready!",
        description: `Created "${draft.category}" post + fresh image prompt. Add a real photo or copy the prompt, review, and Publish.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not generate AI draft.";
      toast({
        title: "Gemini AI Not Ready",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setGeneratingAi(false);
    }
  };

  const openEdit = (post: BlogPostRecord) => {
    setEditingId(post.id);
    setForm({
      title: post.title,
      slug: post.slug,
      category: post.category || "Steel Fabrication",
      excerpt: post.excerpt || "",
      content: post.content || "",
      image_url: post.image_url || "",
      image_prompt: post.image_prompt || "",
      author: post.author || "MJ Fabrication Team",
      status: post.status,
    });
    setShowPhotoPicker(false);
    setShowEditor(true);
  };

  const handleSave = async (overrideStatus?: BlogStatus) => {
    if (!form.title.trim() || !form.content.trim()) {
      toast({
        title: "Title & Content Required",
        description: "Please enter both a title and post content before saving.",
        variant: "destructive",
      });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        slug: form.slug.trim() || slugifyClient(form.title),
        status: overrideStatus ?? form.status,
      };
      if (editingId) {
        await blogApi.update(editingId, payload);
        toast({
          title: payload.status === "published" ? "Post Published" : "Post Updated",
          description: `"${payload.title}" saved successfully.`,
        });
      } else {
        await blogApi.create(payload);
        toast({
          title: payload.status === "published" ? "Post Published Live!" : "Draft Saved",
          description:
            payload.status === "published"
              ? `Now live at /blog/${payload.slug} — no rebuild needed.`
              : `Saved "${payload.title}" as draft.`,
        });
      }
      setShowEditor(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadPosts();
    } catch (err) {
      toast({
        title: "Save Failed",
        description: err instanceof Error ? err.message : "Could not save post.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post: BlogPostRecord) => {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await blogApi.remove(post.id);
      toast({ title: "Deleted", description: `"${post.title}" removed.` });
      await loadPosts();
    } catch (err) {
      toast({
        title: "Delete Failed",
        description: err instanceof Error ? err.message : "Could not delete post.",
        variant: "destructive",
      });
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await blogApi.uploadImage(file);
      setForm((prev) => ({ ...prev, image_url: res.url }));
      toast({ title: "Photo Uploaded", description: "Attached real photo to this post." });
    } catch (err) {
      toast({
        title: "Upload Failed",
        description: err instanceof Error ? err.message : "JPG, PNG, or WebP under 5 MB.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const copyForGoogleBusiness = (post: {
    title: string;
    excerpt: string;
    slug: string;
    category: string;
  }) => {
    const url = `https://mjfabrication.in/blog/${post.slug}`;
    const text =
      `${post.title}\n\n` +
      `${post.excerpt}\n\n` +
      `Category: ${post.category}\n` +
      `Read more & request a quote: ${url}\n\n` +
      `MJ Fabrication (Ahmedabad, India) · CAD & Industrial Design by D&K Scientific`;
    navigator.clipboard?.writeText(text).catch(() => {});
    flashCopied(`gbp-${post.slug}`, "Paste directly into your Google Business Profile post!");
  };

  const copyImagePrompt = () => {
    if (!form.image_prompt.trim()) return;
    navigator.clipboard?.writeText(form.image_prompt.trim()).catch(() => {});
    flashCopied("prompt", "Image prompt copied — paste into ChatGPT / Gemini / Nano Banana.");
  };

  const filteredPosts = posts.filter((p) =>
    filterStatus === "all" ? true : p.status === filterStatus
  );
  const publishedCount = posts.filter((p) => p.status === "published").length;
  const draftCount = posts.filter((p) => p.status === "draft").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blog & Workshop Updates"
        description="Publish once to go live instantly on /blog (no rebuild needed), then copy to Google Business Profile."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/api/blog.php?format=rss"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-[#DDE5F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#334155]"
            >
              <Rss className="w-3.5 h-3.5 text-[#EA6A1A]" />
              RSS Feed
            </a>
            <a
              href="/blog"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-[#DDE5F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#1558B0]"
            >
              <Eye className="w-3.5 h-3.5" />
              View /blog
            </a>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleGenerateIdea}
              className="gap-1.5 border-[#1558B0]/30 text-[#1558B0] hover:bg-[#EAF2FD] hover:text-[#1558B0]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Generate Idea + Prompt
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={openNewEditor}
              className="gap-1.5 bg-[#1558B0] hover:bg-[#10468E] text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              New Post
            </Button>
          </div>
        }
      />

      {/* Free Google Gemini AI Draft Bar */}
      <Card className="bg-[#F8FAFC] border border-[#DDE5F0]">
        <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-[#0F172A] mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#EA6A1A]" />
              Unique AI Draft Generator (Free Google Gemini API)
            </div>
            <Input
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="Optional topic (e.g. Galvanized steel racks for Houston warehouses) — leave blank for auto topic"
              className="bg-white h-9 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 md:pt-5">
            <Button
              type="button"
              size="sm"
              disabled={generatingAi}
              onClick={handleGenerateWithGemini}
              className="gap-1.5 h-9 bg-[#C2410C] hover:bg-[#9A3412] text-white"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {generatingAi ? "Writing..." : "Generate with Gemini"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleGenerateIdea}
              className="gap-1.5 h-9 text-xs"
            >
              Built-in Idea
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Counters + Status Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: `All (${posts.length})` },
              { id: "published", label: `Published (${publishedCount})` },
              { id: "draft", label: `Drafts (${draftCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                filterStatus === tab.id
                  ? "bg-[#1558B0] text-white border-[#1558B0]"
                  : "bg-white text-slate-600 border-[#DDE5F0] hover:bg-[#F8FAFC]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500">
          Tip: Add real workshop details &amp; photos before publishing for best Google SEO.
        </div>
      </div>

      {/* Editor Card */}
      {showEditor && (
        <Card className="bg-white border border-[#1558B0]/25 shadow-sm">
          <CardContent className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5ECF5]">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  {editingId ? "Edit Post" : "Create Blog / Workshop Post"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Clicking Publish puts the article live on mjfabrication.in/blog immediately.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateIdea}
                  className="gap-1.5 text-xs border-[#1558B0]/30 text-[#1558B0] hover:bg-[#EAF2FD]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Next Idea
                </Button>
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  aria-label="Close editor"
                  className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Main Content Fields */}
              <div className="lg:col-span-8 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Post Title *</Label>
                  <Input
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title,
                        slug: editingId ? prev.slug : slugifyClient(title),
                      }));
                    }}
                    placeholder="e.g. Bolted Steel Canopy Framing — Workshop Update"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Category</Label>
                    <Select
                      value={form.category}
                      onValueChange={(v) => setForm((prev) => ({ ...prev, category: v }))}
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {BLOG_CATEGORIES.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">URL Slug</Label>
                    <Input
                      value={form.slug}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, slug: slugifyClient(e.target.value) }))
                      }
                      placeholder="auto-generated-from-title"
                    />
                    <p className="text-[11px] text-slate-400">
                      /blog/{form.slug || "your-post-slug"}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Short Excerpt / Google Description
                  </Label>
                  <Textarea
                    value={form.excerpt}
                    onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                    placeholder="1–2 clear sentences shown in blog cards, Google snippets, and Google Business Profile."
                    className="min-h-[72px]"
                    maxLength={400}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Article Content * (use ## Heading and - bullet points)
                  </Label>
                  <Textarea
                    value={form.content}
                    onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                    placeholder="Write your workshop update, specifications, or helpful buyer guide..."
                    className="min-h-[230px] font-mono text-xs leading-relaxed"
                  />
                </div>
              </div>

              {/* Right Column: Image + Prompt Helper */}
              <div className="lg:col-span-4 space-y-4">
                {/* Image Prompt Helper */}
                <div className="rounded-xl border border-[#DDE5F0] bg-[#F8FAFC] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#EA6A1A]" />
                      Image Prompt (Free Helper)
                    </span>
                    <button
                      type="button"
                      onClick={copyImagePrompt}
                      disabled={!form.image_prompt.trim()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1558B0] hover:underline disabled:opacity-40"
                    >
                      {copiedKey === "prompt" ? (
                        <>
                          <Check className="w-3 h-3 text-[#15803D]" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Copy Prompt
                        </>
                      )}
                    </button>
                  </div>
                  <Textarea
                    value={form.image_prompt}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, image_prompt: e.target.value }))
                    }
                    placeholder="Click 'Generate Idea + Prompt' or write your own realistic photo prompt here..."
                    className="min-h-[96px] text-xs bg-white leading-relaxed"
                  />
                  <p className="text-[11px] text-slate-500">
                    Real workshop photos always rank best. Use this prompt only when you need a representative cover image.
                  </p>
                </div>

                {/* Image Upload & Picker */}
                <div className="rounded-xl border border-[#DDE5F0] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-[#1558B0]" />
                      Cover Image
                    </span>
                    {form.image_url && (
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, image_url: "" }))}
                        className="text-[11px] font-medium text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {form.image_url ? (
                    <div className="aspect-[16/10] rounded-lg overflow-hidden bg-slate-100 border border-[#E5ECF5]">
                      <img
                        src={form.image_url}
                        alt="Cover preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[16/10] rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] flex items-center justify-center text-xs text-slate-400">
                      No cover image yet
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUpload}
                    className="hidden"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {uploading ? "Uploading..." : "Upload Photo"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowPhotoPicker((v) => !v)}
                      className="text-xs gap-1.5"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      Pick Existing
                    </Button>
                  </div>

                  {showPhotoPicker && (
                    <div className="grid grid-cols-3 gap-1.5 pt-1 max-h-48 overflow-y-auto">
                      {WORKSHOP_PHOTO_CHOICES.map((choice) => (
                        <button
                          key={choice.url}
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, image_url: choice.url }));
                            setShowPhotoPicker(false);
                          }}
                          title={choice.label}
                          className={`rounded-md overflow-hidden border transition-all ${
                            form.image_url === choice.url
                              ? "border-[#1558B0] ring-2 ring-[#1558B0]/30"
                              : "border-[#E5ECF5] hover:border-[#1558B0]"
                          }`}
                        >
                          <img
                            src={choice.url}
                            alt={choice.label}
                            className="w-full aspect-[4/3] object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <Input
                    value={form.image_url}
                    onChange={(e) => setForm((prev) => ({ ...prev, image_url: e.target.value }))}
                    placeholder="Or paste /assets/... image URL"
                    className="text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5ECF5] flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!form.title.trim()}
                onClick={() =>
                  copyForGoogleBusiness({
                    title: form.title,
                    excerpt: form.excerpt || form.content.slice(0, 180),
                    slug: form.slug || slugifyClient(form.title),
                    category: form.category,
                  })
                }
                className="gap-1.5 text-xs"
              >
                <Share2 className="w-3.5 h-3.5 text-[#15803D]" />
                Copy for Google Business
              </Button>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={saving}
                  onClick={() => setShowEditor(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={saving}
                  onClick={() => handleSave("draft")}
                >
                  {saving ? "Saving..." : "Save Draft"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={saving}
                  onClick={() => handleSave("published")}
                  className="bg-[#15803D] hover:bg-[#116932] text-white"
                >
                  {saving ? "Publishing..." : "Publish Live"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Posts List */}
      {loading ? (
        <FormSkeleton />
      ) : filteredPosts.length === 0 ? (
        <Card className="bg-white border border-[#DDE5F0]">
          <CardContent className="p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EAF2FD] text-[#1558B0] flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              No blog posts yet
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Click <strong>Generate Idea + Prompt</strong> to get a ready-to-edit SEO post with title, category, draft, and realistic image prompt — or paste your 6 existing Google Business Profile posts!
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={handleGenerateIdea}
                className="gap-1.5 bg-[#1558B0] hover:bg-[#10468E] text-white"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Generate First Post Idea
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredPosts.map((post) => (
            <Card key={post.id} className="bg-white border border-[#DDE5F0] shadow-sm">
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-full sm:w-28 aspect-[16/10] rounded-lg overflow-hidden bg-slate-100 border border-[#E5ECF5] shrink-0">
                  {post.image_url ? (
                    <img
                      src={post.image_url}
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        post.status === "published"
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {post.status === "published" ? "Published" : "Draft"}
                    </span>
                    <span className="text-[11px] font-semibold text-[#1558B0]">
                      {post.category}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {(post.published_at || post.created_at || "").slice(0, 10)}
                    </span>
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#0F172A] truncate">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-1">{post.excerpt}</p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => copyForGoogleBusiness(post)}
                    className="h-8 px-2.5 text-xs gap-1"
                    title="Copy post for Google Business Profile"
                  >
                    {copiedKey === `gbp-${post.slug}` ? (
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    ) : (
                      <Share2 className="w-3.5 h-3.5 text-[#15803D]" />
                    )}
                    <span className="hidden xl:inline">Copy GBP</span>
                  </Button>
                  {post.status === "published" && (
                    <a
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-[#DDE5F0] text-[#1558B0] hover:bg-[#EAF2FD]"
                      title="Open live post"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(post)}
                    className="h-8 w-8 p-0 text-[#1558B0] hover:bg-[#EAF2FD]"
                    title="Edit post"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(post)}
                    className="h-8 w-8 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
                    title="Delete post"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default BlogPage;
