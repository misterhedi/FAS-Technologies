import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Calendar, 
  Eye, 
  MessageSquare, 
  Tag, 
  ArrowLeft, 
  Share2, 
  Send,
  Check,
  Globe,
  CornerDownRight,
  BookOpen
} from "lucide-react";

interface Comment {
  id: string;
  name: string;
  email: string;
  text: string;
  created_at: string;
}

interface Article {
  id: string;
  title: { id: string; en: string };
  slug: string;
  excerpt: { id: string; en: string };
  content: { id: string; en: string };
  featured_image: string;
  category_id: string;
  author: string;
  status: "published" | "draft";
  views: number;
  tags: string[];
  comments: Comment[];
  created_at: string;
}

interface Category {
  id: string;
  name: { id: string; en: string };
}

interface BlogFrontProps {
  lang: "id" | "en";
}

export default function BlogFront({ lang }: BlogFrontProps) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  
  // Filters state
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Comments Form state
  const [commentName, setCommentName] = useState("");
  const [commentEmail, setCommentEmail] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentSuccess, setCommentSuccess] = useState(false);

  // Social Share states
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchArticles();
  }, [selectedCategory, selectedTag]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchArticles = async () => {
    setLoading(true);
    try {
      let url = "/api/articles?include_drafts=false";
      if (selectedCategory !== "all") {
        url += `&category=${selectedCategory}`;
      }
      if (selectedTag) {
        url += `&tag=${selectedTag}`;
      }
      if (search) {
        url += `&search=${encodeURIComponent(search)}`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setArticles(data);
      }
    } catch (err) {
      console.error("Error fetching articles:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchArticles();
  };

  const selectArticle = async (slug: string) => {
    try {
      const res = await fetch(`/api/articles/${slug}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedArticle(data);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      console.error("Error loading article details:", err);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArticle || !commentName || !commentEmail || !commentText) return;

    setCommentSubmitting(true);
    try {
      const res = await fetch(`/api/articles/${selectedArticle.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: commentName,
          email: commentEmail,
          text: commentText
        })
      });

      if (res.ok) {
        const data = await res.json();
        setSelectedArticle((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            comments: [...prev.comments, data.comment]
          };
        });
        setCommentText("");
        setCommentSuccess(true);
        setTimeout(() => setCommentSuccess(false), 4000);
      }
    } catch (err) {
      console.error("Failed to post comment:", err);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const copyShareLink = (slug: string) => {
    const link = `${window.location.origin}/blog/${slug}`;
    navigator.clipboard.writeText(link).then(() => {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    });
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString(lang === "id" ? "id-ID" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  // Get Category Name Helper
  const getCategoryName = (catId: string) => {
    const cat = categories.find(c => c.id === catId);
    if (!cat) return "";
    return lang === "id" ? cat.name.id : cat.name.en;
  };

  // All unique tags for filtering side rail
  const allTags = Array.from(
    new Set(articles.reduce((acc: string[], curr) => [...acc, ...curr.tags], []))
  ).slice(0, 8);

  return (
    <div className="bg-brand-light/20 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <AnimatePresence mode="wait">
          {!selectedArticle ? (
            /* --- 1. ARTICLES INDEX GRID --- */
            <motion.div
              key="blog-index"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              {/* Blog Header Banner */}
              <div className="text-center space-y-4 max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold text-brand-navy">
                  <BookOpen className="w-3.5 h-3.5 text-brand-accent" />
                  <span>{lang === "id" ? "Portal Publikasi Fas" : "Fas Publishing Portal"}</span>
                </div>
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-brand-dark tracking-tight">
                  {lang === "id" ? "Wawasan Teknologi & Inovasi" : "Tech Insights & Innovation Blog"}
                </h1>
                <p className="text-sm sm:text-base text-gray-500 max-w-xl mx-auto">
                  {lang === "id" 
                    ? "Artikel edukatif, panduan arsitektur sistem cerdas, GovTech, keamanan siber, dan kabar terbaru dari PT Fas Technology Solutions."
                    : "Educational resources, smart systems blueprints, GovTech innovations, cybersecurity updates, and the latest news from PT Fas Technology Solutions."}
                </p>
              </div>

              {/* Filtering + Search bar row */}
              <div className="bg-white rounded-2xl border border-blue-50 p-6 shadow-sm flex flex-col lg:flex-row gap-6 items-center justify-between">
                {/* Category selectors */}
                <div className="flex flex-wrap gap-2 items-center w-full lg:w-auto">
                  <button
                    onClick={() => { setSelectedCategory("all"); setSelectedTag(null); }}
                    className={`px-4.5 py-2 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-all duration-200 ${
                      selectedCategory === "all" && !selectedTag
                        ? "bg-brand-dark text-brand-accent shadow-md shadow-brand-dark/10"
                        : "bg-brand-light hover:bg-blue-100 text-brand-navy"
                    }`}
                  >
                    {lang === "id" ? "Semua Kategori" : "All Categories"}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => { setSelectedCategory(cat.id); setSelectedTag(null); }}
                      className={`px-4.5 py-2 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-all duration-200 ${
                        selectedCategory === cat.id && !selectedTag
                          ? "bg-brand-dark text-brand-accent shadow-md shadow-brand-dark/10"
                          : "bg-brand-light hover:bg-blue-100 text-brand-navy"
                      }`}
                    >
                      {lang === "id" ? cat.name.id : cat.name.en}
                    </button>
                  ))}
                </div>

                {/* Search input bar */}
                <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-80">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={lang === "id" ? "Cari artikel..." : "Search articles..."}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-blue-100 focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/20 text-sm"
                  />
                  <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                  <button type="submit" className="hidden"></button>
                </form>
              </div>

              {/* Main Content Area */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Articles List (8 Columns) */}
                <div className="lg:col-span-8 space-y-8">
                  {loading ? (
                    <div className="py-24 flex items-center justify-center">
                      <span className="w-10 h-10 border-4 border-brand-accent border-t-transparent rounded-full animate-spin"></span>
                    </div>
                  ) : articles.length === 0 ? (
                    <div className="bg-white border border-blue-50 rounded-3xl p-12 text-center text-gray-500">
                      <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-lg font-bold">
                        {lang === "id" ? "Tidak ada artikel ditemukan" : "No articles found"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {lang === "id" ? "Coba ganti kata kunci pencarian Anda." : "Try changing your search filters."}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {articles.map((art) => (
                        <article 
                          key={art.id} 
                          className="bg-white rounded-[2rem] border border-blue-50 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col"
                          id={`article-${art.id}`}
                        >
                          {/* Featured Image */}
                          <div className="h-52 overflow-hidden relative cursor-pointer" onClick={() => selectArticle(art.slug)}>
                            <img 
                              src={art.featured_image} 
                              alt={lang === "id" ? art.title.id : art.title.en} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              referrerPolicy="no-referrer"
                            />
                            {/* Category tag */}
                            <span className="absolute top-4 left-4 bg-brand-dark/95 backdrop-blur text-brand-accent text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                              {getCategoryName(art.category_id)}
                            </span>
                          </div>

                          {/* Body details */}
                          <div className="p-6 flex-1 flex flex-col justify-between">
                            <div className="space-y-3">
                              {/* Metadata */}
                              <div className="flex items-center gap-4 text-gray-400 text-xs font-mono">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3.5 h-3.5" />
                                  {formatDate(art.created_at)}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Eye className="w-3.5 h-3.5" />
                                  {art.views} {lang === "id" ? "baca" : "reads"}
                                </span>
                              </div>

                              {/* Title */}
                              <h3 
                                onClick={() => selectArticle(art.slug)}
                                className="font-display font-extrabold text-lg sm:text-xl text-brand-dark hover:text-brand-accent cursor-pointer line-clamp-2 transition-colors duration-200"
                              >
                                {lang === "id" ? art.title.id : art.title.en}
                              </h3>

                              {/* Excerpt */}
                              <p className="text-xs sm:text-sm text-gray-500 line-clamp-3 leading-relaxed">
                                {lang === "id" ? art.excerpt.id : art.excerpt.en}
                              </p>
                            </div>

                            {/* Footer links */}
                            <div className="pt-5 border-t border-blue-50 flex items-center justify-between mt-5">
                              <span className="text-xs font-extrabold text-gray-500">
                                {lang === "id" ? "Penulis" : "Author"}: <span className="text-brand-navy">{art.author}</span>
                              </span>
                              <button 
                                onClick={() => selectArticle(art.slug)}
                                className="text-xs font-extrabold text-brand-navy hover:text-brand-accent transition-colors flex items-center gap-1 group/btn"
                              >
                                <span>{lang === "id" ? "Selengkapnya" : "Read more"}</span>
                                <span className="group-hover/btn:translate-x-1 transition-transform">&rarr;</span>
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>

                {/* Blog Sidebar (4 Columns) */}
                <div className="lg:col-span-4 space-y-8">
                  {/* Tag cloud panel */}
                  {allTags.length > 0 && (
                    <div className="bg-white border border-blue-50 rounded-3xl p-6 shadow-sm">
                      <h4 className="font-display font-bold text-sm text-brand-dark uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Tag className="w-4 h-4 text-brand-accent" />
                        <span>{lang === "id" ? "Tag Terpopuler" : "Popular Tags"}</span>
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {allTags.map((t) => (
                          <button
                            key={t}
                            onClick={() => { setSelectedTag(selectedTag === t ? null : t); setSelectedCategory("all"); }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold tracking-tight transition-all duration-150 ${
                              selectedTag === t
                                ? "bg-brand-accent text-brand-dark font-bold"
                                : "bg-brand-light hover:bg-blue-100 text-brand-navy"
                            }`}
                          >
                            #{t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Newsletter Promo Widget */}
                  <div className="bg-brand-dark text-white rounded-3xl p-8 shadow-xl relative overflow-hidden border border-brand-navy">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/5 rounded-full blur-2xl"></div>
                    <div className="relative z-10 space-y-4">
                      <h4 className="font-display font-extrabold text-lg text-white">
                        {lang === "id" ? "Langganan Buletin Fas" : "Subscribe to Fas Journal"}
                      </h4>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        {lang === "id" 
                          ? "Dapatkan kiriman blueprint arsitektur sistem, berita GovTech, dan kupon lisensi langsung di inbox email Anda."
                          : "Get system architecture blueprints, national GovTech insights, and license discount codes delivered to your inbox."}
                      </p>
                      
                      {/* Sub form */}
                      <form 
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const mail = (e.currentTarget.elements.namedItem("subEmail") as HTMLInputElement).value;
                          if (!mail) return;
                          try {
                            const res = await fetch("/api/subscribers", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ email: mail })
                            });
                            if (res.ok) {
                              alert(lang === "id" ? "Terima kasih sudah berlangganan!" : "Thank you for subscribing!");
                              e.currentTarget.reset();
                            }
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        className="space-y-2.5"
                      >
                        <input
                          type="email"
                          name="subEmail"
                          required
                          placeholder="name@company.com"
                          className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-brand-accent text-xs text-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-xl bg-brand-accent hover:bg-white text-brand-dark text-xs font-bold transition-all duration-300"
                        >
                          {lang === "id" ? "Daftar Sekarang" : "Subscribe Now"}
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* --- 2. ARTICLE DETAIL VIEW --- */
            <motion.div
              key="blog-detail"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-12"
              id="article-detail-view"
            >
              {/* Back to index link (At least 44px touch target) */}
              <button
                onClick={() => setSelectedArticle(null)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-blue-100 bg-white hover:bg-brand-light text-brand-navy hover:text-brand-accent text-xs sm:text-sm font-bold transition-all shadow-sm active:scale-95"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{lang === "id" ? "Kembali ke Artikel" : "Back to Articles"}</span>
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                
                {/* Main Article Body (8 Columns) */}
                <div className="lg:col-span-8 bg-white border border-blue-50 rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm space-y-8">
                  {/* Meta tag */}
                  <span className="inline-block bg-brand-light text-brand-navy text-xs font-extrabold px-3.5 py-1.5 rounded-full border border-blue-100">
                    {getCategoryName(selectedArticle.category_id)}
                  </span>

                  {/* Title */}
                  <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-brand-dark tracking-tight leading-tight">
                    {lang === "id" ? selectedArticle.title.id : selectedArticle.title.en}
                  </h1>

                  {/* Meta stats */}
                  <div className="flex flex-wrap items-center gap-6 text-gray-400 text-xs sm:text-sm border-y border-blue-50 py-4 font-mono">
                    <span>{lang === "id" ? "Penulis" : "Author"}: <strong className="text-brand-dark font-extrabold">{selectedArticle.author}</strong></span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {formatDate(selectedArticle.created_at)}</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1"><Eye className="w-4 h-4" /> {selectedArticle.views} {lang === "id" ? "baca" : "reads"}</span>
                  </div>

                  {/* Cover image */}
                  <div className="rounded-3xl overflow-hidden h-72 sm:h-96 w-full">
                    <img 
                      src={selectedArticle.featured_image} 
                      alt={selectedArticle.title.id} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Content (Render Markdown mockup dynamically) */}
                  <div className="prose max-w-none text-gray-600 space-y-6 text-sm sm:text-base leading-relaxed">
                    {(lang === "id" ? selectedArticle.content.id : selectedArticle.content.en)
                      .split("\n\n")
                      .map((paragraph, i) => {
                        if (paragraph.startsWith("###")) {
                          return (
                            <h3 key={i} className="font-display font-extrabold text-xl sm:text-2xl text-brand-dark pt-4">
                              {paragraph.replace("### ", "")}
                            </h3>
                          );
                        }
                        if (paragraph.startsWith("####")) {
                          return (
                            <h4 key={i} className="font-display font-bold text-lg text-brand-dark pt-2 flex items-center gap-2">
                              <CornerDownRight className="w-4 h-4 text-brand-accent shrink-0" />
                              <span>{paragraph.replace("#### ", "")}</span>
                            </h4>
                          );
                        }
                        if (paragraph.startsWith("-")) {
                          return (
                            <ul key={i} className="list-disc pl-6 space-y-2 text-gray-500">
                              {paragraph.split("\n").map((li, idx) => (
                                <li key={idx}>{li.replace("- ", "")}</li>
                              ))}
                            </ul>
                          );
                        }
                        return <p key={i}>{paragraph}</p>;
                      })}
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 pt-6 border-t border-blue-50">
                    {selectedArticle.tags.map((t) => (
                      <span key={t} className="px-3.5 py-1.5 rounded-xl bg-brand-light border border-blue-100 text-brand-navy text-xs font-bold font-mono">
                        #{t}
                      </span>
                    ))}
                  </div>

                  {/* Share tool area */}
                  <div className="bg-brand-light/30 border border-blue-50 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-sm text-brand-navy font-semibold">
                      <Share2 className="w-4 h-4 text-brand-accent animate-pulse" />
                      <span>{lang === "id" ? "Bagikan artikel ini ke kolega Anda:" : "Share this article with colleagues:"}</span>
                    </div>
                    <div className="flex items-center gap-2.5 w-full sm:w-auto">
                      <button 
                        onClick={() => copyShareLink(selectedArticle.slug)}
                        className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-brand-dark text-white hover:bg-brand-accent hover:text-brand-dark font-extrabold text-xs transition duration-300 flex items-center justify-center gap-2"
                      >
                        {shareCopied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                        <span>{shareCopied ? (lang === "id" ? "Tautan Disalin" : "Link Copied") : (lang === "id" ? "Salin Link" : "Copy Link")}</span>
                      </button>
                    </div>
                  </div>

                  {/* --- COMMENTS SECTION --- */}
                  <div className="pt-10 border-t border-blue-50 space-y-8" id="comments-box">
                    <h4 className="font-display font-extrabold text-lg sm:text-xl text-brand-dark flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-brand-accent" />
                      <span>{lang === "id" ? "Komentar" : "Comments"} ({selectedArticle.comments.length})</span>
                    </h4>

                    {/* List comments */}
                    {selectedArticle.comments.length === 0 ? (
                      <p className="text-sm text-gray-400 italic">
                        {lang === "id" ? "Belum ada komentar. Jadilah yang pertama memberikan masukan!" : "No comments yet. Be the first to leave a feedback!"}
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {selectedArticle.comments.map((comment) => (
                          <div key={comment.id} className="bg-brand-light/30 border border-blue-50 rounded-2xl p-5 space-y-2">
                            <div className="flex items-center justify-between">
                              <h5 className="font-display font-bold text-sm text-brand-dark">
                                {comment.name}
                              </h5>
                              <span className="text-gray-400 text-[11px] font-mono">
                                {formatDate(comment.created_at)}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                              {comment.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Comment Form */}
                    <form onSubmit={handleCommentSubmit} className="bg-brand-light/25 border border-blue-50 rounded-2xl p-6 space-y-4">
                      <h5 className="font-display font-bold text-sm text-brand-dark">
                        {lang === "id" ? "Kirim Tanggapan" : "Leave a Reply"}
                      </h5>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-gray-500">{lang === "id" ? "Nama Lengkap" : "Full Name"} *</label>
                          <input
                            type="text"
                            required
                            value={commentName}
                            onChange={(e) => setCommentName(e.target.value)}
                            placeholder="e.g. John Doe"
                            className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:border-brand-accent focus:outline-none bg-white text-xs sm:text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-gray-500">{lang === "id" ? "Alamat Email" : "Email Address"} *</label>
                          <input
                            type="email"
                            required
                            value={commentEmail}
                            onChange={(e) => setCommentEmail(e.target.value)}
                            placeholder="name@mail.com"
                            className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:border-brand-accent focus:outline-none bg-white text-xs sm:text-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-500">{lang === "id" ? "Pesan Komentar" : "Comment Message"} *</label>
                        <textarea
                          required
                          rows={4}
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder={lang === "id" ? "Tulis komentar Anda secara objektif..." : "Write your thoughts respectfully..."}
                          className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:border-brand-accent focus:outline-none bg-white text-xs sm:text-sm"
                        ></textarea>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        {commentSuccess && (
                          <span className="text-emerald-600 text-xs font-semibold flex items-center gap-1">
                            <Check className="w-4 h-4" />
                            {lang === "id" ? "Komentar berhasil ditambahkan!" : "Comment posted successfully!"}
                          </span>
                        )}
                        <span className="hidden sm:inline text-[11px] text-gray-400">* Email Anda tidak akan dipublikasikan.</span>
                        <button
                          type="submit"
                          disabled={commentSubmitting}
                          className="px-6 py-2.5 rounded-xl bg-brand-dark text-white hover:bg-brand-accent hover:text-brand-dark text-xs sm:text-sm font-extrabold transition-all duration-300 flex items-center gap-2 shrink-0 shadow-md ml-auto"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{commentSubmitting ? (lang === "id" ? "Mengirim..." : "Posting...") : (lang === "id" ? "Kirim Komentar" : "Post Comment")}</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Right Rail Details */}
                <div className="lg:col-span-4 space-y-8">
                  {/* About PT Fas Technology Solutions Widget */}
                  <div className="bg-brand-dark text-white rounded-3xl p-6 shadow-xl border border-brand-navy">
                    <h4 className="font-display font-extrabold text-sm text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-brand-accent" />
                      <span>{lang === "id" ? "Fas Technology Solutions" : "Fas Technology Solutions"}</span>
                    </h4>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {lang === "id" 
                        ? "Penyedia solusi GovTech, platform data terpadu daerah, rekayasa software kustom, and audit infrastruktur TI bersertifikasi."
                        : "Leading provider of municipal GovTech solutions, unified local registry software, bespoke system design, and security audit suites."}
                    </p>
                  </div>
                </div>

              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
