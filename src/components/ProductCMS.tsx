import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Edit, 
  Trash2, 
  ShoppingBag, 
  X, 
  Loader2, 
  Check, 
  AlertCircle
} from "lucide-react";

interface Product {
  id: string;
  name: { id: string; en: string };
  slug: string;
  description: { id: string; en: string };
  price: number;
  stock: number;
  type: "service" | "software";
  featured_image: string;
  status: "active" | "inactive";
}

interface ProductCMSProps {
  lang: "id" | "en";
}

export default function ProductCMS({ lang }: ProductCMSProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [nameId, setNameId] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [descId, setDescId] = useState("");
  const [descEn, setDescEn] = useState("");
  const [price, setPrice] = useState(0);
  const [stock, setStock] = useState(1);
  const [type, setType] = useState<"service" | "software">("software");
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setNameId("");
    setNameEn("");
    setDescId("");
    setDescEn("");
    setPrice(1500000);
    setStock(10);
    setType("software");
    setImageUrl("https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800");
    setStatus("active");
    setShowForm(true);
  };

  const openEditForm = (prod: Product) => {
    setEditingId(prod.id);
    setNameId(prod.name.id);
    setNameEn(prod.name.en);
    setDescId(prod.description.id);
    setDescEn(prod.description.en);
    setPrice(prod.price);
    setStock(prod.stock);
    setType(prod.type);
    setImageUrl(prod.featured_image);
    setStatus(prod.status);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const slug = (nameEn || nameId).toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const payload = {
      name: { id: nameId, en: nameEn },
      slug,
      description: { id: descId, en: descEn },
      price: Number(price),
      stock: Number(stock),
      type,
      featured_image: imageUrl,
      status
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/products/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setShowForm(false);
        fetchProducts();
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(lang === "id" ? "Yakin ingin menghapus produk ini?" : "Are you sure you want to delete this product?")) return;

    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchProducts();
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-6" id="cms-products-tab-content">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-extrabold text-lg sm:text-xl text-brand-dark">
            {lang === "id" ? "Kelola Jasa & Produk Digital" : "Manage Products & Services"}
          </h3>
          <p className="text-xs text-gray-400">
            {lang === "id" ? "Sesuaikan katalog harga, stok lisensi software, dan deskripsi komersial." : "Update solutions pricing, allocations, and digital licenses."}
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="px-5 py-2.5 rounded-xl bg-brand-accent hover:bg-brand-dark hover:text-white text-brand-dark text-xs sm:text-sm font-extrabold transition-all duration-300 flex items-center gap-2 self-start shadow-md active:scale-95"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>{lang === "id" ? "Tambah Produk Baru" : "Add New Solution"}</span>
        </button>
      </div>

      {loading ? (
        <div className="py-24 flex items-center justify-center">
          <span className="w-10 h-10 border-4 border-brand-accent border-t-transparent rounded-full animate-spin"></span>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-blue-50 rounded-3xl p-12 text-center text-gray-500">
          <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-base font-bold">{lang === "id" ? "Belum ada produk" : "No products found"}</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-blue-50 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-brand-light/45 border-b border-blue-50 text-gray-400 uppercase tracking-wider font-extrabold font-mono">
                  <th className="p-4">{lang === "id" ? "Detail Produk" : "Product details"}</th>
                  <th className="p-4">{lang === "id" ? "Jenis" : "Type"}</th>
                  <th className="p-4">{lang === "id" ? "Harga" : "Investment price"}</th>
                  <th className="p-4">{lang === "id" ? "Stok/Status" : "Stock status"}</th>
                  <th className="p-4 text-right">{lang === "id" ? "Aksi" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50 text-brand-dark font-medium font-sans">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-brand-light/20 transition-colors">
                    <td className="p-4 max-w-sm">
                      <div className="flex items-center gap-3">
                        <img 
                          src={p.featured_image} 
                          alt={p.name.id} 
                          className="w-10 h-10 object-cover rounded-xl shrink-0" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="space-y-0.5">
                          <div className="font-extrabold line-clamp-1">{lang === "id" ? p.name.id : p.name.en}</div>
                          <div className="text-[10px] text-gray-400 line-clamp-1">{lang === "id" ? p.description.id : p.description.en}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        p.type === "software" 
                          ? "bg-brand-dark text-brand-accent border border-brand-accent/20" 
                          : "bg-blue-600/10 text-blue-700"
                      }`}>
                        {p.type}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold">
                      {formatPrice(p.price)}
                    </td>
                    <td className="p-4">
                      {p.type === "software" ? (
                        <span className={`inline-block font-mono font-extrabold text-[11px] ${p.stock > 0 ? "text-brand-dark" : "text-rose-500"}`}>
                          {p.stock} {lang === "id" ? "Lisensi" : "Keys"}
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-extrabold text-[11px] flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Active service</span>
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => openEditForm(p)}
                        className="p-1.5 rounded-lg bg-blue-50 hover:bg-brand-accent text-brand-navy hover:text-brand-dark transition-all inline-flex items-center justify-center"
                        title="Edit"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white transition-all inline-flex items-center justify-center"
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

      {/* --- ADD/EDIT PROD FORM DIALOG --- */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-brand-dark/50 backdrop-blur-sm" onClick={() => setShowForm(false)} />

          <div className="bg-white rounded-[2rem] w-full max-w-2xl overflow-hidden shadow-2xl border border-blue-50 relative z-10 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-blue-50 flex items-center justify-between bg-brand-light/35">
              <h4 className="font-display font-extrabold text-base sm:text-lg text-brand-dark flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-brand-accent animate-bounce" />
                <span>{editingId ? (lang === "id" ? "Edit Solusi Digital" : "Edit Digital Solution") : (lang === "id" ? "Tambah Produk Baru" : "Add New Solution")}</span>
              </h4>
              <button onClick={() => setShowForm(false)} className="p-1 rounded-full hover:bg-blue-100 text-gray-400 hover:text-brand-dark transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-5 text-xs sm:text-sm">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">{lang === "id" ? "URL Gambar Produk" : "Featured Image URL"} *</label>
                  <input
                    type="text"
                    required
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">{lang === "id" ? "Jenis Solusi" : "Solution Type"} *</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  >
                    <option value="software">Software Product (Digital License Keys)</option>
                    <option value="service">Technical Advisory / Custom Development Service</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">Nama Solusi (Indonesia) *</label>
                  <input
                    type="text"
                    required
                    value={nameId}
                    onChange={(e) => setNameId(e.target.value)}
                    placeholder="e.g. HEDRA Smart Dashboard"
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">Solution Name (English) *</label>
                  <input
                    type="text"
                    required
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="e.g. HEDRA Smart Dashboard"
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">Deskripsi (Indonesia) *</label>
                  <textarea
                    required
                    rows={3}
                    value={descId}
                    onChange={(e) => setDescId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  ></textarea>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">Description (English) *</label>
                  <textarea
                    required
                    rows={3}
                    value={descEn}
                    onChange={(e) => setDescEn(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs"
                  ></textarea>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">{lang === "id" ? "Harga (IDR)" : "Price (IDR)"} *</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">{lang === "id" ? "Jumlah Stok Lisensi (Hanya Software)" : "Available Licenses (Software Only)"}</label>
                  <input
                    type="number"
                    disabled={type === "service"}
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs font-mono disabled:opacity-40"
                  />
                </div>
              </div>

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
                  <span>{lang === "id" ? "Simpan Produk" : "Save Solution"}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
