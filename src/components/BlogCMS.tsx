import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Check, 
  X, 
  FileText, 
  BookOpen, 
  Eye, 
  EyeOff, 
  Loader2,
  Calendar
} from "lucide-react";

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
  comments: any[];
  created_at: string;
}

interface Category {
  id: string;
  name: { id: string; en: string };
}

interface BlogCMSProps {
  lang: "id" | "en";
  user: any;
}

export default function BlogCMS({ lang, user }: BlogCMSProps) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit/Add Form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Fields state
  const [titleId, setTitleId] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [excerptId, setExcerptId] = useState("");
  const [excerptEn, setExcerptEn] = useState("");
  const [contentId, setContentId] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [catId, setCatId] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchArticles();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
        if (data.length > 0) setCatId(data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/articles?include_drafts=true");
      if (res.ok) {
        const data = await res.json();
        setArticles(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setTitleId("");
    setTitleEn("");
    setExcerptId("");
    setExcerptEn("");
    setContentId("");
    setContentEn("");
    setCoverUrl("https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800");
    setTagsInput("GovTech, Digital");
    setStatus("published");
    if (categories.length > 0) setCatId(categories[0].id);
    setShowForm(true);
  };

  const openEditForm = (art: Article) => {
    setEditingId(art.id);
    setTitleId(art.title.id);
    setTitleEn(art.title.en);
    setExcerptId(art.excerpt.id);
    setExcerptEn(art.excerpt.en);
    setContentId(art.content.id);
    setContentEn(art.content.en);
    setCoverUrl(art.featured_image);
    setCatId(art.category_id);
    setTagsInput(art.tags.join(", "));
    setStatus(art.status);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: { id: titleId, en: titleEn },
      excerpt: { id: excerptId, en: excerptEn },
      content: { id: contentId, en: contentEn },
      featured_image: coverUrl,
      category_id: catId,
      author: user?.name || "Administrator",
      status,
      tags: parsedTags
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/articles/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch("/api/articles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setShowForm(false);
        fetchArticles();
        // Emit updated event for front-end views
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(lang === "id" ? "Apakah Anda yakin ingin menghapus artikel ini?" : "Are you sure you want to delete this article?")) return;

    try {
      const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchArticles();
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getCategoryLabel = (id: string) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return "";
    return lang === "id" ? cat.name.id : cat.name.en;
  };

  return (
    <div className="space-y-6" id="cms-blog-tab-content">
      
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-extrabold text-lg sm:text-xl text-brand-dark">
            {lang === "id" ? "Kelola Artikel & Publikasi" : "Manage Articles & Blog Posts"}
          </h3>
          <p className="text-xs text-gray-400">
            {lang === "id" ? "Buat dan perbarui artikel portal berita PT Fas Technology Solutions." : "Draft and publish company logs and public articles."}
          </p>
        </div>

        {/* Action Add button */}
        <button
          onClick={openAddForm}
          className="px-5 py-2.5 rounded-xl bg-brand-accent hover:bg-brand-dark hover:text-white text-brand-dark text-xs sm:text-sm font-extrabold transition-all duration-300 flex items-center gap-2 self-start shadow-md active:scale-95"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>{lang === "id" ? "Tulis Artikel Baru" : "Draft New Article"}</span>
        </button>
      </div>

      {/* ARTICLES TABLE */}
      {loading ? (
        <div className="py-24 flex items-center justify-center">
          <span className="w-10 h-10 border-4 border-brand-accent border-t-transparent rounded-full animate-spin"></span>
        </div>
      ) : articles.length === 0 ? (
        <div className="bg-white border border-blue-50 rounded-3xl p-12 text-center text-gray-500">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4 animate-bounce" />
          <p className="text-base font-bold">{lang === "id" ? "Belum ada artikel" : "No articles found"}</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-blue-50 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-brand-light/45 border-b border-blue-50 text-gray-400 uppercase tracking-wider font-extrabold font-mono">
                  <th className="p-4">{lang === "id" ? "Judul Artikel" : "Article Title"}</th>
                  <th className="p-4">{lang === "id" ? "Kategori" : "Category"}</th>
                  <th className="p-4">{lang === "id" ? "Status" : "Status"}</th>
                  <th className="p-4">{lang === "id" ? "Statistik" : "Analytics"}</th>
                  <th className="p-4 text-right">{lang === "id" ? "Aksi" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50 text-brand-dark font-medium">
                {articles.map((art) => (
                  <tr key={art.id} className="hover:bg-brand-light/20 transition-colors">
                    <td className="p-4 max-w-sm">
                      <div className="flex items-center gap-3">
                        <img 
                          src={art.featured_image} 
                          alt={art.title.id} 
                          className="w-10 h-10 object-cover rounded-xl shrink-0" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="space-y-0.5">
                          <div className="font-extrabold line-clamp-1">
                            {lang === "id" ? art.title.id : art.title.en}
                          </div>
                          <div className="text-gray-400 text-[10px] font-mono flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{new Date(art.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-brand-navy">
                      {getCategoryLabel(art.category_id)}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        art.status === "published"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-gray-400/10 text-gray-500"
                      }`}>
                        {art.status === "published" ? (
                          <Check className="w-2.5 h-2.5" />
                        ) : (
                          <EyeOff className="w-2.5 h-2.5" />
                        )}
                        <span>{art.status}</span>
                      </span>
                    </td>
                    <td className="p-4 font-mono text-gray-500">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-brand-accent" />
                        <span>{art.views} reads</span>
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2 shrink-0">
                      <button
                        onClick={() => openEditForm(art)}
                        className="p-1.5 rounded-lg bg-blue-50 hover:bg-brand-accent text-brand-navy hover:text-brand-dark transition-all duration-150 inline-flex items-center justify-center"
                        title="Edit"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(art.id)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white transition-all duration-150 inline-flex items-center justify-center"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- ADD/EDIT MODAL DIALOG --- */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-brand-dark/50 backdrop-blur-sm" onClick={() => setShowForm(false)} />

          <div className="bg-white rounded-[2rem] w-full max-w-3xl overflow-hidden shadow-2xl border border-blue-50 relative z-10 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-blue-50 flex items-center justify-between bg-brand-light/35">
              <h4 className="font-display font-extrabold text-base sm:text-lg text-brand-dark flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-accent" />
                <span>{editingId ? (lang === "id" ? "Edit Artikel" : "Edit Article") : (lang === "id" ? "Tulis Artikel Baru" : "Draft New Article")}</span>
              </h4>
              <button onClick={() => setShowForm(false)} className="p-1 rounded-full hover:bg-blue-100 text-gray-400 hover:text-brand-dark transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-5 text-xs sm:text-sm">
              
              {/* Cover URL and Categories Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">{lang === "id" ? "URL Gambar Sampul" : "Featured Image URL"} *</label>
                  <input
                    type="text"
                    required
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">{lang === "id" ? "Kategori Artikel" : "Category"} *</label>
                  <select
                    value={catId}
                    onChange={(e) => setCatId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === "id" ? c.name.id : c.name.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Title Indonesian & English Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">Judul Artikel (Indonesia) *</label>
                  <input
                    type="text"
                    required
                    value={titleId}
                    onChange={(e) => setTitleId(e.target.value)}
                    placeholder="e.g. Inovasi Pemerintahan Digital"
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">Article Title (English) *</label>
                  <input
                    type="text"
                    required
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    placeholder="e.g. Digital Government Innovation"
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  />
                </div>
              </div>

              {/* Excerpts Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">Kutipan Ringkas / Excerpt (Indonesia) *</label>
                  <textarea
                    required
                    rows={2}
                    value={excerptId}
                    onChange={(e) => setExcerptId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  ></textarea>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">Short Summary / Excerpt (English) *</label>
                  <textarea
                    required
                    rows={2}
                    value={excerptEn}
                    onChange={(e) => setExcerptEn(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  ></textarea>
                </div>
              </div>

              {/* Main Contents Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">Konten Artikel Lengkap (Indonesia) *</label>
                  <textarea
                    required
                    rows={6}
                    value={contentId}
                    onChange={(e) => setContentId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs font-mono"
                  ></textarea>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">Full Article Content (English) *</label>
                  <textarea
                    required
                    rows={6}
                    value={contentEn}
                    onChange={(e) => setContentEn(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs font-mono"
                  ></textarea>
                </div>
              </div>

              {/* Tags and Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">{lang === "id" ? "Tag (Pisahkan dengan koma)" : "Tags (Comma-separated)"}</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="GovTech, SaaS, Cloud"
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">{lang === "id" ? "Status Publikasi" : "Publishing Status"} *</label>
                  <div className="flex items-center gap-4 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer font-semibold">
                      <input
                        type="radio"
                        name="status"
                        checked={status === "published"}
                        onChange={() => setStatus("published")}
                        className="text-brand-accent"
                      />
                      <span>Published</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer font-semibold">
                      <input
                        type="radio"
                        name="status"
                        checked={status === "draft"}
                        onChange={() => setStatus("draft")}
                        className="text-brand-accent"
                      />
                      <span>Draft</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-blue-50 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 rounded-xl border border-blue-100 text-gray-500 hover:bg-brand-light font-bold text-xs"
                >
                  {lang === "id" ? "Batal" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-brand-dark text-white hover:bg-brand-accent hover:text-brand-dark font-extrabold text-xs flex items-center gap-2"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{lang === "id" ? "Simpan Artikel" : "Save Article"}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
