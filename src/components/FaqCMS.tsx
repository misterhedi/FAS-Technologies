import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  X, 
  ChevronDown, 
  Check, 
  AlertCircle,
  HelpCircle,
  Layers,
  Cpu,
  ShieldCheck,
  Sparkles,
  Clock,
  Award
} from "lucide-react";
import { FaqItem } from "./FAQ";

interface FaqCMSProps {
  lang: "id" | "en";
}

const availableIcons = ["Layers", "ShieldCheck", "Cpu", "Sparkles", "Clock", "Award", "HelpCircle"];

const getLucideIcon = (name: string) => {
  switch (name) {
    case "Layers": return <Layers className="w-4 h-4 text-brand-accent" />;
    case "ShieldCheck": return <ShieldCheck className="w-4 h-4 text-brand-accent" />;
    case "Cpu": return <Cpu className="w-4 h-4 text-brand-accent" />;
    case "Sparkles": return <Sparkles className="w-4 h-4 text-brand-accent" />;
    case "Clock": return <Clock className="w-4 h-4 text-brand-accent" />;
    case "Award": return <Award className="w-4 h-4 text-brand-accent" />;
    default: return <HelpCircle className="w-4 h-4 text-brand-accent" />;
  }
};

export default function FaqCMS({ lang }: FaqCMSProps) {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Fields
  const [catId, setCatId] = useState("");
  const [catEn, setCatEn] = useState("");
  const [qId, setQId] = useState("");
  const [qEn, setQEn] = useState("");
  const [aId, setAId] = useState("");
  const [aEn, setAEn] = useState("");
  const [iconName, setIconName] = useState("HelpCircle");
  const [order, setOrder] = useState(1);

  const fetchFaqs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/faqs");
      if (res.ok) {
        const data = await res.json();
        setFaqs(data);
      } else {
        setError("Failed to fetch FAQs from API");
      }
    } catch (err) {
      setError("Network error fetching FAQs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setIsAdding(false);
    setCatId("");
    setCatEn("");
    setQId("");
    setQEn("");
    setAId("");
    setAEn("");
    setIconName("HelpCircle");
    setOrder(faqs.length + 1);
  };

  const handleStartAdd = () => {
    resetForm();
    setIsAdding(true);
  };

  const handleStartEdit = (item: FaqItem) => {
    resetForm();
    setEditingId(item.id);
    setCatId(item.category?.id || "");
    setCatEn(item.category?.en || "");
    setQId(item.question?.id || "");
    setQEn(item.question?.en || "");
    setAId(item.answer?.id || "");
    setAEn(item.answer?.en || "");
    setIconName(item.iconName || "HelpCircle");
    setOrder(item.order || 1);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qId || !qEn || !aId || !aEn || !catId || !catEn) {
      alert("Please fill in all bilingual fields.");
      return;
    }

    const payload = {
      category: { id: catId, en: catEn },
      question: { id: qId, en: qEn },
      answer: { id: aId, en: aEn },
      iconName,
      order: Number(order)
    };

    try {
      const url = editingId ? `/api/faqs/${editingId}` : "/api/faqs";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        resetForm();
        await fetchFaqs();
        // Dispatches event to dynamically trigger re-fetches in real time across page sections
        window.dispatchEvent(new Event("db-updated"));
      } else {
        alert("Failed to save FAQ item.");
      }
    } catch (err) {
      console.error(err);
      alert("Error occurred while saving.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(lang === "id" ? "Apakah Anda yakin ingin menghapus FAQ ini?" : "Are you sure you want to delete this Q&A?")) return;

    try {
      const res = await fetch(`/api/faqs/${id}`, { method: "DELETE" });
      if (res.ok) {
        await fetchFaqs();
        window.dispatchEvent(new Event("db-updated"));
      } else {
        alert("Failed to delete FAQ item.");
      }
    } catch (err) {
      console.error(err);
      alert("Error occurred during deletion.");
    }
  };

  return (
    <div className="space-y-6" id="faq-cms-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-extrabold text-lg sm:text-xl text-brand-dark">
            {lang === "id" ? "Pengelolaan Tanya Jawab (FAQ)" : "Dynamic Q&A FAQ Manager"}
          </h3>
          <p className="text-xs text-gray-400">
            {lang === "id" 
              ? "Tambahkan, edit, atau hapus item FAQ yang ditampilkan pada halaman utama secara real-time."
              : "Manage accordion-based Q&A content shown on your landing page instantly."
            }
          </p>
        </div>

        {!isAdding && !editingId && (
          <button
            onClick={handleStartAdd}
            className="px-4.5 py-2.5 bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark text-xs font-extrabold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === "id" ? "Tambah FAQ" : "Add FAQ Item"}</span>
          </button>
        )}
      </div>

      {/* Adding / Editing Form Panel */}
      {(isAdding || editingId) && (
        <form onSubmit={handleSave} className="bg-brand-light/20 border border-blue-100 rounded-3xl p-6 space-y-5 text-xs sm:text-sm">
          <div className="flex justify-between items-center border-b border-blue-50 pb-3">
            <h4 className="font-bold text-brand-dark flex items-center gap-2">
              <Plus className="w-4 h-4 text-brand-accent" />
              <span>{editingId ? (lang === "id" ? "Edit FAQ" : "Edit Q&A Item") : (lang === "id" ? "Tambah FAQ Baru" : "New Q&A Item")}</span>
            </h4>
            <button
              type="button"
              onClick={resetForm}
              className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Category ID */}
            <div className="space-y-1.5">
              <label className="font-bold text-gray-500">{lang === "id" ? "Kategori (Bahasa) *" : "Category (Indonesian) *"}</label>
              <input
                type="text"
                required
                value={catId}
                placeholder="cth: Struktur, Legalitas"
                onChange={(e) => setCatId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
              />
            </div>

            {/* Category EN */}
            <div className="space-y-1.5">
              <label className="font-bold text-gray-500">{lang === "id" ? "Kategori (English) *" : "Category (English) *"}</label>
              <input
                type="text"
                required
                value={catEn}
                placeholder="e.g. Structure, Legality"
                onChange={(e) => setCatEn(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
              />
            </div>

            {/* Icon & Order row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="font-bold text-gray-500">Lucide Icon</label>
                <select
                  value={iconName}
                  onChange={(e) => setIconName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                >
                  {availableIcons.map(ic => (
                    <option key={ic} value={ic}>{ic}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-500">{lang === "id" ? "Urutan" : "Sort Order"}</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                />
              </div>
            </div>
          </div>

          {/* Question fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-gray-500">{lang === "id" ? "Pertanyaan (Bahasa) *" : "Question (Indonesian) *"}</label>
              <textarea
                rows={2}
                required
                value={qId}
                placeholder="Ketik pertanyaan dalam Bahasa Indonesia..."
                onChange={(e) => setQId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-gray-500">{lang === "id" ? "Pertanyaan (English) *" : "Question (English) *"}</label>
              <textarea
                rows={2}
                required
                value={qEn}
                placeholder="Type question in English..."
                onChange={(e) => setQEn(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white resize-none"
              />
            </div>
          </div>

          {/* Answer fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-gray-500">{lang === "id" ? "Jawaban (Bahasa) *" : "Answer (Indonesian) *"}</label>
              <textarea
                rows={4}
                required
                value={aId}
                placeholder="Ketik jawaban lengkap dalam Bahasa Indonesia..."
                onChange={(e) => setAId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-gray-500">{lang === "id" ? "Jawaban (English) *" : "Answer (English) *"}</label>
              <textarea
                rows={4}
                required
                value={aEn}
                placeholder="Type complete answer in English..."
                onChange={(e) => setAEn(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-blue-50">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 font-bold transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark font-extrabold flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{lang === "id" ? "Simpan Item" : "Save Q&A"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Main FAQ list table */}
      {loading ? (
        <div className="py-12 text-center text-gray-400">
          <div className="w-8 h-8 rounded-full border-2 border-brand-accent border-t-transparent animate-spin mx-auto mb-3"></div>
          <span>Loading dynamic questions...</span>
        </div>
      ) : faqs.length === 0 ? (
        <div className="bg-brand-light/35 border border-dashed border-blue-100 p-12 rounded-3xl text-center space-y-3">
          <HelpCircle className="w-10 h-10 text-gray-300 mx-auto" />
          <p className="font-bold text-gray-500">{lang === "id" ? "Tidak ada FAQ terdaftar" : "No FAQ items found"}</p>
          <button
            onClick={handleStartAdd}
            className="px-4 py-2 bg-brand-dark text-white rounded-xl text-xs font-bold"
          >
            Create First FAQ
          </button>
        </div>
      ) : (
        <div className="overflow-hidden border border-blue-50 rounded-3xl shadow-sm bg-white">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-brand-light/50 border-b border-blue-50 text-gray-400 font-bold">
                <th className="px-5 py-4 w-12 text-center">Order</th>
                <th className="px-5 py-4 w-28">{lang === "id" ? "Kategori" : "Category"}</th>
                <th className="px-5 py-4">{lang === "id" ? "Pertanyaan" : "Question"}</th>
                <th className="px-5 py-4 w-24 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50/50">
              {faqs.map((item) => (
                <tr key={item.id} className="hover:bg-brand-light/20 transition-all">
                  <td className="px-5 py-4 font-mono font-bold text-center text-gray-400">{item.order}</td>
                  <td className="px-5 py-4 font-bold text-brand-dark">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-light border border-blue-50 text-[10px] text-brand-accent uppercase font-black tracking-wider">
                      {getLucideIcon(item.iconName)}
                      <span>{lang === "id" ? item.category?.id : item.category?.en}</span>
                    </span>
                  </td>
                  <td className="px-5 py-4 space-y-1">
                    <p className="font-extrabold text-brand-dark leading-tight">
                      {item.question?.id}
                    </p>
                    <p className="text-[11px] text-gray-400 font-mono">
                      EN: {item.question?.en}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex gap-1 justify-end">
                      <button
                        onClick={() => handleStartEdit(item)}
                        className="p-2 bg-blue-50 hover:bg-brand-accent/20 text-brand-navy hover:text-brand-dark rounded-lg transition-all cursor-pointer"
                        title={lang === "id" ? "Ubah" : "Edit"}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white rounded-lg transition-all cursor-pointer"
                        title={lang === "id" ? "Hapus" : "Delete"}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
