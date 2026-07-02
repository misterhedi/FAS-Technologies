import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  Info, 
  Check, 
  Cpu, 
  X, 
  Star,
  Globe,
  Tag,
  Key,
  Laptop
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
  created_at: string;
}

interface CartItem {
  id: string;
  name: { id: string; en: string };
  price: number;
  quantity: number;
  type: "service" | "software";
}

interface StoreFrontProps {
  lang: "id" | "en";
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onGoToCheckout: () => void;
}

export default function StoreFront({ lang, cart, setCart, onGoToCheckout }: StoreFrontProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productTypeFilter, setProductTypeFilter] = useState<"all" | "software" | "service">("all");
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);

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
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        // Prevent service from adding multiple or if stock exceeded
        if (product.type === "software" && existing.quantity >= product.stock) {
          alert(lang === "id" ? "Stok produk tidak mencukupi" : "Product stock exceeded");
          return prev;
        }
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id: product.id, name: product.name, price: product.price, quantity: 1, type: product.type }];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return { ...item, quantity: newQty };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(value);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = products.filter(
    (p) => productTypeFilter === "all" || p.type === productTypeFilter
  );

  return (
    <div className="bg-brand-light/20 min-h-screen py-12 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Banner Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold text-brand-navy">
            <ShoppingBag className="w-3.5 h-3.5 text-brand-accent animate-bounce" />
            <span>{lang === "id" ? "Layanan & Produk Digital FAS" : "FAS Services & Digital Store"}</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-brand-dark tracking-tight">
            {lang === "id" ? "Solusi Bisnis & Transformasi Digital" : "Bespoke Enterprise Solutions"}
          </h1>
          <p className="text-sm sm:text-base text-gray-500 max-w-xl mx-auto">
            {lang === "id" 
              ? "Lisensi software GovTech pintar, jasa pemrograman web, and aplikasi handal, serta konsultasi arsitektur IT berkelas dunia."
              : "Procure smart GovTech platform licenses, hire expert web/mobile software engineers, or request world-class IT auditing."}
          </p>
        </div>

        {/* Store Control Bar */}
        <div className="bg-white rounded-2xl border border-blue-50 p-6 shadow-sm flex flex-col sm:flex-row gap-6 items-center justify-between">
          {/* Type filters */}
          <div className="flex items-center gap-2">
            {[
              { id: "all", label: lang === "id" ? "Semua Solusi" : "All Solutions" },
              { id: "software", label: lang === "id" ? "Lisensi Software" : "Software Products" },
              { id: "service", label: lang === "id" ? "Jasa & Layanan" : "Consultancy & Services" }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setProductTypeFilter(f.id as any)}
                className={`px-4.5 py-2 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-all duration-200 ${
                  productTypeFilter === f.id
                    ? "bg-brand-dark text-brand-accent shadow-md shadow-brand-dark/10"
                    : "bg-brand-light hover:bg-blue-100 text-brand-navy"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Cart triggers */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark text-xs sm:text-sm font-extrabold transition-all duration-300 flex items-center gap-2.5 shadow-md group relative"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{lang === "id" ? "Keranjang Belanja" : "View Basket"}</span>
            <span className="bg-brand-accent text-brand-dark text-[10px] px-2 py-0.5 rounded-full font-black min-w-5 text-center group-hover:bg-brand-dark group-hover:text-white transition-all">
              {cartItemsCount}
            </span>
          </button>
        </div>

        {/* Products grid */}
        {loading ? (
          <div className="py-24 flex items-center justify-center">
            <span className="w-10 h-10 border-4 border-brand-accent border-t-transparent rounded-full animate-spin"></span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-blue-50 rounded-3xl p-12 text-center text-gray-500">
            <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-lg font-bold">
              {lang === "id" ? "Tidak ada solusi ditemukan" : "No solutions found"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-[2rem] border border-blue-50 overflow-hidden shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300 flex flex-col"
                id={`product-${p.id}`}
              >
                {/* Img cover */}
                <div className="h-48 overflow-hidden relative cursor-pointer" onClick={() => setSelectedProduct(p)}>
                  <img 
                    src={p.featured_image} 
                    alt={lang === "id" ? p.name.id : p.name.en} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <span className={`absolute top-4 left-4 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-sm ${
                    p.type === "software" 
                      ? "bg-brand-dark text-brand-accent border border-brand-accent/20" 
                      : "bg-blue-600 text-white"
                  }`}>
                    {p.type === "software" ? (lang === "id" ? "Software" : "Software") : (lang === "id" ? "Jasa/Advisory" : "Service")}
                  </span>
                </div>

                {/* Info Card */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-3.5">
                    <h3 
                      onClick={() => setSelectedProduct(p)}
                      className="font-display font-extrabold text-lg sm:text-xl text-brand-dark hover:text-brand-accent cursor-pointer line-clamp-2 transition-colors duration-200"
                    >
                      {lang === "id" ? p.name.id : p.name.en}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 line-clamp-3 leading-relaxed">
                      {lang === "id" ? p.description.id : p.description.en}
                    </p>
                  </div>

                  {/* Pricing action footer */}
                  <div className="pt-5 border-t border-blue-50 flex items-center justify-between mt-5">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                        {lang === "id" ? "Biaya / Lisensi" : "Investment"}
                      </div>
                      <div className="font-mono text-base font-extrabold text-brand-dark mt-0.5">
                        {formatPrice(p.price)}
                      </div>
                    </div>

                    <button
                      onClick={() => addToCart(p)}
                      className="px-4.5 py-2.5 rounded-xl bg-brand-light hover:bg-brand-accent text-brand-navy hover:text-brand-dark text-xs font-bold transition-all duration-200 flex items-center gap-1.5 active:scale-95 shadow-sm"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{lang === "id" ? "Beli" : "Order"}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* --- CART DRAWER OVERLAY --- */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black"
              onClick={() => setIsCartOpen(false)}
            />

            {/* Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between"
              id="shopping-cart-drawer"
            >
              {/* Header */}
              <div className="p-6 border-b border-blue-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-brand-accent" />
                  <h3 className="font-display font-extrabold text-lg text-brand-dark">
                    {lang === "id" ? "Keranjang Anda" : "Your Basket"}
                  </h3>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1.5 rounded-full hover:bg-brand-light text-gray-400 hover:text-brand-dark transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                  <div className="py-20 text-center space-y-3">
                    <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto" />
                    <p className="text-sm font-bold text-gray-400">
                      {lang === "id" ? "Keranjang belanja kosong" : "Your shopping cart is empty"}
                    </p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="flex gap-4 p-4 rounded-2xl bg-brand-light/35 border border-blue-50/50">
                      <div className="flex-1 space-y-1.5">
                        <h4 className="text-xs sm:text-sm font-bold text-brand-dark line-clamp-2">
                          {lang === "id" ? item.name.id : item.name.en}
                        </h4>
                        <div className="font-mono text-xs text-brand-navy font-semibold">
                          {formatPrice(item.price)}
                        </div>
                        {/* Qty selectors */}
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            onClick={() => updateCartQty(item.id, -1)}
                            className="p-1 rounded bg-white border border-blue-100 text-gray-500 hover:bg-brand-accent hover:text-brand-dark transition"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono text-xs font-bold text-brand-dark min-w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.id, 1)}
                            className="p-1 rounded bg-white border border-blue-100 text-gray-500 hover:bg-brand-accent hover:text-brand-dark transition"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col items-end justify-between">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-1 text-gray-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="font-mono text-xs font-bold text-brand-dark">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Drawer Footer billing summary */}
              <div className="p-6 border-t border-blue-50 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">{lang === "id" ? "Total Estimasi" : "Subtotal"}</span>
                  <span className="font-display font-extrabold text-lg text-brand-dark">
                    {formatPrice(cartTotal)}
                  </span>
                </div>
                
                <button
                  onClick={() => {
                    if (cart.length === 0) return;
                    setIsCartOpen(false);
                    onGoToCheckout();
                  }}
                  disabled={cart.length === 0}
                  className="w-full py-3.5 rounded-xl bg-brand-accent hover:bg-brand-dark hover:text-white text-brand-dark text-xs sm:text-sm font-extrabold shadow-md transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{lang === "id" ? "Lanjutkan Pembayaran" : "Proceed to Checkout"}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- PRODUCT DETAIL DIALOG MODAL --- */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-brand-dark"
              onClick={() => setSelectedProduct(null)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[2rem] w-full max-w-2xl overflow-hidden shadow-2xl border border-blue-50 relative z-10 flex flex-col md:flex-row h-[550px] md:h-auto max-h-[90vh]"
            >
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 z-20 p-1.5 rounded-full bg-white/70 backdrop-blur hover:bg-brand-accent text-brand-dark transition shadow-md"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-full md:w-1/2 h-48 md:h-auto relative">
                <img 
                  src={selectedProduct.featured_image} 
                  alt={selectedProduct.name.id} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
                <div className="space-y-4">
                  <span className="inline-block bg-brand-light border border-blue-100 text-brand-navy text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                    {selectedProduct.type === "software" ? "Software Product" : "Corporate Solution"}
                  </span>

                  <h3 className="font-display font-extrabold text-xl sm:text-2xl text-brand-dark tracking-tight leading-tight">
                    {lang === "id" ? selectedProduct.name.id : selectedProduct.name.en}
                  </h3>

                  <div className="text-gray-600 text-xs sm:text-sm leading-relaxed space-y-2">
                    <p>{lang === "id" ? selectedProduct.description.id : selectedProduct.description.en}</p>
                  </div>

                  <div className="space-y-1 bg-brand-light/40 border border-blue-50/50 rounded-2xl p-4">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      {lang === "id" ? "Stok / Ketersediaan" : "Allocation Status"}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-brand-navy">
                      {selectedProduct.type === "software" 
                        ? `${selectedProduct.stock} ${lang === "id" ? "Lisensi Tersedia" : "Licenses Available"}`
                        : lang === "id" ? "Tersedia & Siap Dikerjakan" : "Open for booking"}
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-blue-50 flex items-center justify-between gap-4 mt-6">
                  <div>
                    <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                      {lang === "id" ? "Total Biaya" : "Invest Price"}
                    </div>
                    <div className="font-mono text-base sm:text-lg font-black text-brand-dark">
                      {formatPrice(selectedProduct.price)}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      addToCart(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    className="px-6 py-3 rounded-xl bg-brand-accent hover:bg-brand-dark hover:text-white text-brand-dark text-xs sm:text-sm font-extrabold shadow-md transition duration-300"
                  >
                    {lang === "id" ? "Masukkan Keranjang" : "Add to Basket"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
