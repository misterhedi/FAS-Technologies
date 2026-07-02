import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ChevronDown, 
  HelpCircle, 
  Layers, 
  Cpu, 
  ShieldCheck, 
  Phone, 
  Clock,
  Sparkles,
  Award,
  Search,
  X
} from "lucide-react";

export interface FaqItem {
  id: string;
  iconName: string;
  category: { id: string; en: string };
  question: { id: string; en: string };
  answer: { id: string; en: string };
  order: number;
}

interface FAQProps {
  lang: "id" | "en";
}

// Map iconName strings from DB to Lucide components safely
const getFaqIcon = (name: string) => {
  switch (name) {
    case "Layers":
      return <Layers className="w-5 h-5 text-brand-accent" />;
    case "ShieldCheck":
      return <ShieldCheck className="w-5 h-5 text-brand-accent" />;
    case "Cpu":
      return <Cpu className="w-5 h-5 text-brand-accent" />;
    case "Sparkles":
      return <Sparkles className="w-5 h-5 text-brand-accent" />;
    case "Clock":
      return <Clock className="w-5 h-5 text-brand-accent" />;
    case "Award":
      return <Award className="w-5 h-5 text-brand-accent" />;
    default:
      return <HelpCircle className="w-5 h-5 text-brand-accent" />;
  }
};

const fallbackFaqs: FaqItem[] = [
  {
    id: "faq-1",
    iconName: "Layers",
    category: { id: "Struktur", en: "Structure" },
    question: {
      id: "Apa perbedaan antara divisi HEDRA dan 4&6 Studio di bawah PT Fas Technology Solutions?",
      en: "What is the difference between the HEDRA division and 4&6 Studio under PT Fas Technology Solutions?"
    },
    answer: {
      id: "HEDRA adalah divisi khusus GovTech yang berfokus penuh pada transformasi digital sektor publik, digitalisasi layanan administrasi pemerintahan, e-government, serta integrasi sistem Satu Data pintar. Sementara itu, 4&6 Studio berfokus pada rekayasa perangkat lunak swasta (Enterprise) dan industri kreatif, seperti pembuatan aplikasi mobile kustom, sistem berbasis kecerdasan buatan (AI), desain UI/UX, serta optimasi cloud infrastructure.",
      en: "HEDRA is our specialized GovTech division, focusing on public sector digital transformation, public service modernization, e-government platforms, and smart unified data integrations. On the other hand, 4&6 Studio operates as our commercial software engineering and creative studio, catering to private enterprises with bespoke mobile/web applications, artificial intelligence (AI) modules, high-fidelity UI/UX design, and cloud architecture optimization."
    },
    order: 1
  },
  {
    id: "faq-2",
    iconName: "ShieldCheck",
    category: { id: "Legalitas", en: "Legality" },
    question: {
      id: "Apakah PT Fas Technology Solutions beroperasi dengan legalitas dan sertifikasi KBLI resmi?",
      en: "Does PT Fas Technology Solutions operate with official KBLI legality and licensing?"
    },
    answer: {
      id: "Ya, secara legalitas hukum Republik Indonesia kami beroperasi secara penuh di bawah klasifikasi resmi KBLI. Bidang usaha utama kami terdaftar secara resmi di bawah KBLI 62019 (Aktivitas Pemrograman Komputer Lainnya), KBLI 62029 (Aktivitas Konsultasi & Manajemen Fasilitas Komputer), KBLI 62090 (Aktivitas TI & Jasa Komputer Lainnya), KBLI 63111 (Aktivitas Pengolahan Data & Layanan Hosting), dan KBLI 58200 (Penerbitan Peranti Lunak/SaaS) guna menjamin tata kelola hukum yang transparan.",
      en: "Yes, indeed. PT Fas Technology Solutions is fully incorporated and operates in absolute compliance with the laws of the Republic of Indonesia. Our business sectors are officially registered under official codes, including KBLI 62019 (Other Computer Programming), KBLI 62029 (Other Computer Consultancy), KBLI 62090 (Other IT and Computer Service Activities), KBLI 63111 (Data Processing & Hosting Services), and KBLI 58200 (Software Publishing/SaaS), guaranteeing total legal compliance."
    },
    order: 2
  },
  {
    id: "faq-3",
    iconName: "Cpu",
    category: { id: "Metodologi", en: "Methodology" },
    question: {
      id: "Bagaimana metodologi kerja pengembangan sistem yang diterapkan oleh PT Fas Technology Solutions?",
      en: "What software development methodology does PT Fas Technology Solutions implement?"
    },
    answer: {
      id: "Kami menerapkan metodologi Agile Scrum terstruktur yang terbagi dalam 5 tahap: Discovery & Riset komprehensif, Desain UI/UX ergonomis berbasis kebutuhan pengguna, Rekayasa Perangkat Lunak menggunakan kode modular yang aman, Jaminan Kualitas (QA) termasuk uji penetrasi siber, serta Peluncuran sistem terkelola (Cloud/On-Premise) disertai pelatihan staf dan dukungan berkelanjutan.",
      en: "We implement a structured Agile Scrum development lifecycle divided into 5 phases: thorough Discovery & Research, ergonomic user-centered UI/UX Design, secure & modular Software Engineering, comprehensive Quality Assurance (QA) with cyber penetration testing, and controlled managed Deployment (Cloud/On-Premises) complete with staff onboarding and active support."
    },
    order: 3
  },
  {
    id: "faq-4",
    iconName: "Sparkles",
    category: { id: "Pemesanan", en: "Ordering" },
    question: {
      id: "Bagaimana cara melakukan konsultasi proyek atau memesan produk digital dari katalog?",
      en: "How can we consult on a custom project or purchase digital products from your catalog?"
    },
    answer: {
      id: "Anda dapat mengisi formulir kontak interaktif di bawah bagian ini atau menghubungi tim kami secara langsung via WhatsApp Official di +62 812-3456-7890. Untuk kenyamanan riset harga, kami juga menyediakan modul 'Layanan & Toko' interaktif di navigasi atas, di mana Anda dapat memasukkan lisensi perangkat lunak atau paket GovTech ke keranjang belanja, lalu mensimulasikan faktur penagihan resmi di Billing Sandbox.",
      en: "You can easily submit your project specifications using our interactive contact form below, or reach out directly to our official WhatsApp line at +62 812-3456-7890. For transparent price evaluations, you can also browse our interactive 'Store & Services' tab in the top navigation, add specific GovTech license packages or software assets to your cart, and simulate official invoice billing in our Billing Sandbox."
    },
    order: 4
  },
  {
    id: "faq-5",
    iconName: "Clock",
    category: { id: "Dukungan", en: "Support" },
    question: {
      id: "Apakah PT Fas Technology Solutions memberikan garansi pemeliharaan sistem purna jual?",
      en: "Does PT Fas Technology Solutions provide system warranties and post-deployment maintenance?"
    },
    answer: {
      id: "Tentu saja. Setiap peluncuran produk dilengkapi dengan jaminan pemeliharaan (maintenance warranty) gratis untuk memantau performa, menstabilkan database, dan menambal bug. Kami juga menawarkan Service Level Agreement (SLA) tambahan untuk pemantauan server cloud 24/7, peningkatan fitur sistem berkala, serta audit berkala untuk mendukung pertumbuhan organisasi Anda tanpa hambatan operasional.",
      en: "Absolutely. Every system deployment includes a standard maintenance warranty to monitor server load, resolve bugs, and secure database frameworks. We also offer tailored Service Level Agreements (SLAs) for 24/7 server monitoring, recurring feature updates, and active system maintenance, ensuring your organization scales without any downtime."
    },
    order: 5
  }
];

export default function FAQ({ lang }: FAQProps) {
  const [faqs, setFaqs] = useState<FaqItem[]>(fallbackFaqs);
  const [openId, setOpenId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [loading, setLoading] = useState(true);

  const fetchFaqs = async () => {
    try {
      const res = await fetch("/api/faqs");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setFaqs(data);
        } else {
          setFaqs(fallbackFaqs);
        }
      }
    } catch (err) {
      console.error("Failed to load FAQs, fallback to standard dataset:", err);
      setFaqs(fallbackFaqs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();

    const handleDbUpdate = () => {
      fetchFaqs();
    };

    window.addEventListener("db-updated", handleDbUpdate);
    return () => {
      window.removeEventListener("db-updated", handleDbUpdate);
    };
  }, []);

  // Dynamically extract unique categories based on lang
  const categories = useMemo(() => {
    const list = new Set<string>();
    faqs.forEach(item => {
      if (item.category) {
        list.add(lang === "id" ? item.category.id : item.category.en);
      }
    });
    return ["All", ...Array.from(list)];
  }, [faqs, lang]);

  // Filter items based on search text and category selection
  const filteredFaqData = useMemo(() => {
    return faqs.filter(item => {
      const qText = lang === "id" ? item.question?.id : item.question?.en;
      const aText = lang === "id" ? item.answer?.id : item.answer?.en;
      const catText = item.category ? (lang === "id" ? item.category.id : item.category.en) : "";
      
      const matchesSearch = 
        (qText || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
        (aText || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (catText || "").toLowerCase().includes(searchQuery.toLowerCase());
        
      const matchesCategory = 
        selectedCategory === "All" || 
        catText === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [faqs, searchQuery, selectedCategory, lang]);

  const toggleAccordion = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
  };

  return (
    <section id="faq" className="py-20 bg-white relative overflow-hidden">
      {/* Background decoration visual detail */}
      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#1e3a8a_1px,transparent_1px)] [background-size:32px_32px] pointer-events-none"></div>
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-12">
          <span className="text-xs sm:text-sm font-semibold text-brand-accent tracking-[0.2em] uppercase font-mono block">
            {lang === "id" ? "PERTANYAAN UMUM" : "COMMON QUESTIONS"}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-dark tracking-tight">
            {lang === "id" ? "Tanya & Jawab (FAQ)" : "Frequently Asked Questions"}
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 max-w-xl mx-auto">
            {lang === "id" 
              ? "Semua jawaban atas kejelasan operasional, keahlian rekayasa siber HEDRA & 4&6 Studio, serta model kerja PT Fas Technology Solutions."
              : "Everything you need to know about our corporate compliance, division workflows, and how we deliver values."
            }
          </p>
        </div>

        {/* Dynamic Interactive Controls (Search & Category Pills) */}
        <div className="mb-10 space-y-6">
          {/* Search Input Box */}
          <div className="relative max-w-xl mx-auto">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                // Collapse accordion when searching to prevent visual clutter
                setOpenId(null);
              }}
              placeholder={
                lang === "id" 
                  ? "Cari pertanyaan atau jawaban..." 
                  : "Search questions, categories, or answers..."
              }
              className="w-full pl-11 pr-10 py-3.5 bg-brand-light/40 border border-blue-100 rounded-2xl text-xs sm:text-sm text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent/30 focus:border-brand-accent focus:bg-white transition-all shadow-sm"
              id="faq-search-input"
            />
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-brand-dark transition-colors"
                title={lang === "id" ? "Bersihkan pencarian" : "Clear search"}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          {categories.length > 2 && (
            <div className="flex flex-wrap justify-center gap-2" id="faq-category-pills">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      // Collapse active items when category shifts
                      setOpenId(null);
                    }}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                      isSelected
                        ? "bg-brand-dark text-brand-accent shadow-md border border-brand-accent/20"
                        : "bg-brand-light/60 text-gray-500 hover:text-brand-dark hover:bg-brand-light border border-transparent"
                    }`}
                  >
                    {cat === "All" ? (lang === "id" ? "Semua" : "All") : cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Clean Accordion List Container with Layout Animation */}
        <motion.div 
          layout="position"
          className="space-y-4" 
          id="faq-accordion-container"
        >
          <AnimatePresence mode="popLayout">
            {filteredFaqData.length > 0 ? (
              filteredFaqData.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <motion.div 
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                    id={`faq-item-${item.id}`}
                    className={`bg-white rounded-[1.5rem] border transition-all duration-300 overflow-hidden ${
                      isOpen 
                        ? "border-brand-accent/30 shadow-md ring-1 ring-brand-accent/5" 
                        : "border-blue-100/80 shadow-sm hover:border-brand-accent/20 hover:shadow"
                    }`}
                  >
                    {/* Trigger Button */}
                    <button
                      onClick={() => toggleAccordion(item.id)}
                      className="w-full px-6 py-5 flex items-center justify-between text-left gap-4 focus:outline-none cursor-pointer"
                      aria-expanded={isOpen}
                      style={{ minHeight: "44px" }}
                    >
                      <div className="flex items-center gap-4">
                        {/* Left Icon Badge */}
                        <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center shrink-0 border border-blue-50">
                          {getFaqIcon(item.iconName)}
                        </div>
                        
                        <div className="space-y-0.5">
                          {item.category && (
                            <span className="text-[10px] font-mono tracking-widest text-brand-accent font-semibold uppercase block">
                              {lang === "id" ? item.category.id : item.category.en}
                            </span>
                          )}
                          <h3 className="font-display font-extrabold text-sm sm:text-base text-brand-dark leading-snug tracking-tight">
                            {lang === "id" ? item.question?.id : item.question?.en}
                          </h3>
                        </div>
                      </div>

                      {/* Right Arrow - Motion Animated */}
                      <motion.div 
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        className={`p-1.5 rounded-lg border text-gray-400 shrink-0 ${
                          isOpen ? "bg-brand-accent/10 border-brand-accent/20 text-brand-accent" : "bg-brand-light border-blue-50"
                        }`}
                      >
                        <ChevronDown className="w-4 h-4 shrink-0" />
                      </motion.div>
                    </button>

                    {/* Animated Accordion Content using Framer Motion */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeInOut" }}
                        >
                          <div className="border-t border-blue-50 bg-brand-light/30 px-6 py-5 text-xs sm:text-sm text-gray-600 leading-relaxed font-sans sm:pl-20 pl-6">
                            {lang === "id" ? item.answer?.id : item.answer?.en}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })
            ) : (
              /* No Search Results State */
              <motion.div 
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-12 px-6 bg-brand-light/20 rounded-[2rem] border border-dashed border-blue-100"
                id="faq-no-results"
              >
                <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="font-display font-bold text-base text-brand-dark mb-2">
                  {lang === "id" ? "Pertanyaan tidak ditemukan" : "No matching questions"}
                </h3>
                <p className="text-xs sm:text-sm text-gray-400 max-w-md mx-auto mb-6">
                  {lang === "id" 
                    ? `Tidak ada hasil pencarian untuk "${searchQuery}". Coba gunakan kata kunci lain seperti "HEDRA", "KBLI", atau "Agile".`
                    : `No results matching "${searchQuery}". Please try other search terms like "GovTech", "KBLI", "Agile", or "SLA".`
                  }
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                  }}
                  className="px-4.5 py-2 bg-brand-dark hover:bg-brand-accent hover:text-brand-dark text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  {lang === "id" ? "Atur Ulang Pencarian" : "Reset Filter"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Dynamic Trust Callout below the Accordion */}
        <div className="mt-12 bg-brand-light/40 border border-blue-100 rounded-[2rem] p-6 text-center space-y-3">
          <p className="text-xs sm:text-sm text-gray-600">
            {lang === "id" 
              ? "Punya pertanyaan khusus lainnya yang tidak tercantum di atas?" 
              : "Have a specific project question or custom inquiry not covered here?"
            }
          </p>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById("contact");
              if (el) {
                window.scrollTo({
                  top: el.offsetTop - 80,
                  behavior: "smooth"
                });
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-dark hover:text-brand-accent transition-colors"
          >
            <span>{lang === "id" ? "Tanyakan langsung ke konsultan kami" : "Consult directly with our engineer team"}</span>
            <Phone className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </section>
  );
}
