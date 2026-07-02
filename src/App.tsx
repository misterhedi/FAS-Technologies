import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Layers,
  Cpu,
  ShieldCheck,
  Zap,
  Handshake,
  Menu,
  X,
  Phone,
  Mail,
  Clock,
  MapPin,
  ChevronRight,
  Quote,
  CheckCircle2,
  ArrowUp,
  ExternalLink,
  MessageSquare,
  Building2,
  Sparkles,
  Award,
  Linkedin,
  Twitter,
  BookOpen,
  ShoppingBag,
  UserCheck,
  Building,
  Heart
} from "lucide-react";
import { kbliData, agileStages, competencies, translations } from "./data";
import Testimonials from "./components/Testimonials";
import FAQ from "./components/FAQ";
import HeroSlider from "./components/HeroSlider";
import BlogFront from "./components/BlogFront";
import StoreFront from "./components/StoreFront";
import CheckoutSandbox from "./components/CheckoutSandbox";
import AdminPanel from "./components/AdminPanel";
import CareersView from "./components/CareersView";
import HostingHub from "./components/HostingHub";

interface CartItem {
  id: string;
  name: { id: string; en: string };
  price: number;
  quantity: number;
  type: "service" | "software";
}

export default function App() {
  const [lang, setLang] = useState<"id" | "en">("id");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // View Router State: "profile" | "blog" | "store" | "checkout" | "admin" | "careers" | "hosting"
  const [currentView, setCurrentView] = useState<"profile" | "blog" | "store" | "checkout" | "admin" | "careers" | "hosting">("profile");
  
  const [activeSection, setActiveSection] = useState("home");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // E-commerce Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Contact Form States
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [formSubmitted, setFormSubmitted] = useState(false);

  const t = translations[lang];

  // Monitor scroll for Active Section & Show Scroll Top Button (Only active when in profile company view)
  useEffect(() => {
    if (currentView !== "profile") return;

    const handleScroll = () => {
      // Show/hide scroll to top
      if (window.scrollY > 500) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }

      // Calculate scroll progress percentage
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(progress);
      }

      // Identify current section
      const sections = ["home", "preface", "about", "philosophy", "kbli", "methodology", "faq", "contact"];
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [currentView]);

  // Handle section scrolling
  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    
    // If not in profile view, redirect first
    if (currentView !== "profile") {
      setCurrentView("profile");
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          window.scrollTo({
            top: element.offsetTop - 80,
            behavior: "smooth"
          });
        }
      }, 300);
      return;
    }

    const element = document.getElementById(id);
    if (element) {
      const offset = 80; // height of fixed navbar
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.message) return;

    // WhatsApp Direct Integration
    const waPhone = "6281234567890"; // PT Fas Technology Solutions Official Whatsapp line
    const introText = lang === "id" 
      ? `Halo PT Fas Technology Solutions, saya *${formData.name}* (${formData.email || "Tanpa Email"}).`
      : `Hello PT Fas Technology Solutions, I am *${formData.name}* (${formData.email || "No Email"}).`;
    
    const subjectText = formData.subject ? `\n*Subjek:* ${formData.subject}` : "";
    const messageText = `\n*Pesan:* ${formData.message}`;
    
    const fullMessage = encodeURIComponent(`${introText}${subjectText}${messageText}`);
    const waUrl = `https://wa.me/${waPhone}?text=${fullMessage}`;

    setFormSubmitted(true);
    setTimeout(() => {
      window.open(waUrl, "_blank");
      setFormSubmitted(false);
      setFormData({ name: "", email: "", subject: "", message: "" });
    }, 1200);
  };

  const handleNewsletterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const emailInput = (e.currentTarget.elements.namedItem("newsletter_email") as HTMLInputElement).value;
    if (!emailInput) return;

    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput })
      });
      if (res.ok) {
        alert(lang === "id" ? "Berhasil berlangganan buletin PT Fas Technology Solutions!" : "Successfully subscribed to PT Fas Technology Solutions!");
        (e.target as HTMLFormElement).reset();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-brand-light text-brand-dark flex flex-col font-sans selection:bg-brand-accent selection:text-brand-dark relative">
      
      {/* HEADER / NAVIGATION BAR */}
      <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-brand-dark/95 backdrop-blur-md border-b border-brand-navy/50 shadow-lg">
        {/* Dynamic reading scroll progress bar */}
        {currentView === "profile" && (
          <div 
            className="absolute top-0 left-0 h-1 bg-brand-accent transition-all duration-100 ease-out" 
            style={{ width: `${scrollProgress}%` }} 
            id="scroll-progress-bar"
          />
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand Logo */}
          <div 
            onClick={() => { setCurrentView("profile"); scrollTo("home"); }} 
            className="flex items-center gap-2.5 cursor-pointer group"
            id="logo-brand"
          >
            <div className="p-2 bg-brand-accent/10 rounded-xl group-hover:bg-brand-accent/20 transition-all duration-300 shrink-0">
              <Layers className="w-6.5 h-6.5 text-brand-accent group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-white leading-tight">
                Fas<span className="text-brand-accent"> Technology Solutions</span>
              </span>
              <span className="text-[9px] text-gray-400 tracking-[0.2em] uppercase font-mono leading-none mt-0.5">
                PT FAS TECHNOLOGY SOLUTIONS
              </span>
            </div>
          </div>

          {/* Unified Navigation Tabs Router (Touch target 44px) */}
          <nav className="hidden lg:flex items-center gap-1.5" id="primary-navigation">
            
            {/* 1. Profile with dropdown section jump */}
            <button
              onClick={() => { setCurrentView("profile"); scrollTo("home"); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                currentView === "profile"
                  ? "text-brand-accent bg-brand-navy/80 border border-brand-accent/20 shadow-sm"
                  : "text-gray-300 hover:text-white hover:bg-brand-navy/40"
              }`}
            >
              {lang === "id" ? "Profil" : "Profile"}
            </button>

            {/* 2. Public Blog Tab */}
            <button
              onClick={() => { setCurrentView("blog"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                currentView === "blog"
                  ? "text-brand-accent bg-brand-navy/80 border border-brand-accent/20 shadow-sm"
                  : "text-gray-300 hover:text-white hover:bg-brand-navy/40"
              }`}
            >
              {lang === "id" ? "Portal Blog" : "Blog Portal"}
            </button>

            {/* 3. E-commerce Store Tab */}
            <button
              onClick={() => { setCurrentView("store"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                currentView === "store"
                  ? "text-brand-accent bg-brand-navy/80 border border-brand-accent/20 shadow-sm"
                  : "text-gray-300 hover:text-white hover:bg-brand-navy/40"
              }`}
            >
              {lang === "id" ? "Layanan & Toko" : "Store & Services"}
            </button>

            {/* 4. Careers Tab */}
            <button
              onClick={() => { setCurrentView("careers"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                currentView === "careers"
                  ? "text-brand-accent bg-brand-navy/80 border border-brand-accent/20 shadow-sm"
                  : "text-gray-300 hover:text-white hover:bg-brand-navy/40"
              }`}
            >
              {lang === "id" ? "Karir" : "Careers"}
            </button>

            {/* 4.5. Fas Hosting Hub Tab */}
            <button
              onClick={() => { setCurrentView("hosting"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                currentView === "hosting"
                  ? "text-brand-accent bg-brand-navy/80 border border-brand-accent/20 shadow-sm"
                  : "text-gray-300 hover:text-white hover:bg-brand-navy/40"
              }`}
            >
              {lang === "id" ? "Pesan Hosting & Domain" : "Order Hosting & Domain"}
            </button>

            {/* 5. CMS Administration Panel */}
            <button
              onClick={() => { setCurrentView("admin"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center gap-1.5 cursor-pointer ${
                currentView === "admin"
                  ? "text-brand-accent bg-brand-navy/80 border border-brand-accent/20 shadow-sm animate-pulse"
                  : "text-gray-300 hover:text-white hover:bg-brand-navy/40"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Admin CMS</span>
            </button>

          </nav>

          {/* Right Area: Language Switcher, Cart Indicator, & Mobile Menu */}
          <div className="flex items-center gap-3">
            
            {/* Language Switcher */}
            <div className="bg-brand-navy p-1 rounded-xl flex items-center border border-white/10" id="lang-toggle-container">
              <button
                onClick={() => setLang("id")}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all duration-300 cursor-pointer ${
                  lang === "id"
                    ? "bg-brand-accent text-brand-dark shadow-md"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                ID
              </button>
              <button
                onClick={() => setLang("en")}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all duration-300 cursor-pointer ${
                  lang === "en"
                    ? "bg-brand-accent text-brand-dark shadow-md"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                EN
              </button>
            </div>

            {/* Mobile Nav Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-gray-300 hover:text-white hover:bg-brand-navy/50 rounded-xl transition-all"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE NAV DRAWER PANEL */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            id="mobile-nav-panel"
            className="fixed top-20 left-0 right-0 z-40 bg-brand-dark border-b border-brand-navy/80 shadow-2xl lg:hidden max-h-[calc(100vh-5rem)] overflow-y-auto"
          >
            <div className="px-4 py-6 space-y-2 flex flex-col">
              <button
                onClick={() => { setCurrentView("profile"); setMobileMenuOpen(false); scrollTo("home"); }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold ${currentView === "profile" ? "text-brand-accent bg-brand-navy" : "text-gray-300"}`}
              >
                {lang === "id" ? "PROFIL PERUSAHAAN" : "COMPANY PROFILE"}
              </button>
              <button
                onClick={() => { setCurrentView("blog"); setMobileMenuOpen(false); }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold ${currentView === "blog" ? "text-brand-accent bg-brand-navy" : "text-gray-300"}`}
              >
                {lang === "id" ? "PORTAL BLOG / NEWS" : "BLOG & PUBLICATIONS"}
              </button>
              <button
                onClick={() => { setCurrentView("store"); setMobileMenuOpen(false); }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold ${currentView === "store" ? "text-brand-accent bg-brand-navy" : "text-gray-300"}`}
              >
                {lang === "id" ? "LAYANAN & TOKO DIGITAL" : "STORE & ADVISORY CATALOG"}
              </button>
              <button
                onClick={() => { setCurrentView("careers"); setMobileMenuOpen(false); }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold ${currentView === "careers" ? "text-brand-accent bg-brand-navy" : "text-gray-300"}`}
              >
                {lang === "id" ? "KARIR & PETUNJUK KERJA" : "CAREERS & WORK OPPORTUNITIES"}
              </button>
              <button
                onClick={() => { setCurrentView("hosting"); setMobileMenuOpen(false); }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold ${currentView === "hosting" ? "text-brand-accent bg-brand-navy" : "text-gray-300"}`}
              >
                {lang === "id" ? "PESAN HOSTING & DOMAIN" : "ORDER HOSTING & DOMAIN"}
              </button>
              <button
                onClick={() => { setCurrentView("admin"); setMobileMenuOpen(false); }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold flex items-center gap-1.5 ${currentView === "admin" ? "text-brand-accent bg-brand-navy" : "text-gray-300"}`}
              >
                <UserCheck className="w-4 h-4 text-brand-accent" />
                <span>ADMIN CMS PORTAL</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FIXED SIDE-BAR SOCIAL CONNECTIVITY COMPONENT */}
      <div 
        className="fixed left-5 bottom-8 z-30 hidden sm:flex flex-col gap-3.5 bg-brand-dark/95 border border-brand-navy/60 p-3 rounded-2xl shadow-xl backdrop-blur"
        id="fixed-sidebar-socials"
      >
        <a 
          href="https://linkedin.com/company/pt-fas-technologies" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-gray-400 hover:text-brand-accent transition-all hover:scale-110 p-1.5 hover:bg-white/5 rounded-lg"
          title="Connect on LinkedIn"
        >
          <Linkedin className="w-5 h-5" />
        </a>
        <a 
          href="https://twitter.com/fastechnologies" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-gray-400 hover:text-brand-accent transition-all hover:scale-110 p-1.5 hover:bg-white/5 rounded-lg"
          title="Connect on X/Twitter"
        >
          <Twitter className="w-5 h-5" />
        </a>
      </div>

      {/* MAIN CONTENT CONTAINER */}
      <main className="flex-grow pt-20">
        <AnimatePresence mode="wait">
          
          {/* VIEW: COMPANY PROFILE (HOME) */}
          {currentView === "profile" && (
            <motion.div
              key="profile-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* DYNAMIC HERO SECTION WITH AUTOMATED BANNER SLIDER */}
              <HeroSlider lang={lang} />

              {/* KATA PENGANTAR DIREKSI (PREFACE) */}
              <section id="preface" className="py-20 bg-brand-light relative z-10">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div 
                    className="bg-white rounded-[2.5rem] p-8 sm:p-12 md:p-16 shadow-xl border border-blue-100/50 relative overflow-hidden"
                    id="preface-card"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/5 rounded-full blur-2xl"></div>
                    <div className="text-brand-accent/20 absolute -top-4 -left-4 sm:top-6 sm:left-6">
                      <Quote className="w-24 h-24 sm:w-32 sm:h-32 rotate-180 opacity-40" />
                    </div>

                    <div className="relative z-10 flex flex-col items-center text-center">
                      <span className="text-xs sm:text-sm font-semibold text-brand-accent tracking-[0.2em] uppercase font-mono mb-4">
                        {t.prefaceTitle}
                      </span>
                      
                      <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-dark tracking-tight leading-snug mb-8">
                        {t.prefaceSubtitle}
                      </h3>

                      <p className="text-lg sm:text-xl md:text-2xl font-medium text-brand-navy italic leading-relaxed text-gray-700 max-w-3xl mb-10">
                        "{t.prefaceQuote}"
                      </p>

                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 rounded-full bg-brand-navy flex items-center justify-center text-brand-accent font-bold text-lg border-2 border-brand-accent shadow-md mb-3">
                          FAS
                        </div>
                        <h4 className="font-display font-bold text-base sm:text-lg text-brand-dark tracking-tight">
                          {t.prefaceAuthor}
                        </h4>
                        <p className="text-xs sm:text-sm text-gray-500 font-medium">
                          {t.prefaceRole}
                        </p>
                        
                        <div className="mt-4 border-t border-gray-200 pt-3 px-6">
                          <span className="font-serif italic text-lg text-brand-accent tracking-wider font-semibold">
                            Fadhil Ahmad Syamil
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* TENTANG PERUSAHAAN (ABOUT US) + VISI MISI */}
              <section id="about" className="py-20 bg-gradient-to-b from-brand-light to-white relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                    
                    {/* Left About Area */}
                    <div className="lg:col-span-7 space-y-10" id="about-content-block">
                      <div className="space-y-4">
                        <span className="text-xs sm:text-sm font-semibold text-brand-accent tracking-[0.15em] uppercase font-mono block">
                          PT FAS TECHNOLOGY SOLUTIONS
                        </span>
                        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-brand-dark tracking-tight leading-tight">
                          {t.aboutTitle}
                        </h2>
                        <p className="text-base sm:text-lg text-brand-navy font-medium max-w-xl">
                          {t.aboutSubtitle}
                        </p>
                      </div>

                      <div className="text-gray-600 space-y-6 text-sm sm:text-base leading-relaxed font-sans">
                        <p>{t.aboutText}</p>
                      </div>

                      {/* divisions */}
                      <div className="space-y-6 pt-4">
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-brand-dark flex items-center gap-3">
                          <Award className="w-6 h-6 text-brand-accent" />
                          {t.aboutDivisionTitle}
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* HEDRA Card */}
                          <div className="bg-brand-light p-6 rounded-3xl border border-blue-100 hover:border-brand-accent/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="w-12 h-12 bg-brand-navy text-brand-accent rounded-2xl flex items-center justify-center font-bold font-display text-lg shadow-inner mb-4 group-hover:scale-110 transition-transform">
                              H
                            </div>
                            <h4 className="font-display font-extrabold text-lg text-brand-dark tracking-tight">
                              HEDRA
                            </h4>
                            <p className="text-xs font-semibold text-brand-accent tracking-wide uppercase font-mono mt-1 mb-3">
                              GovTech Division
                            </p>
                            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                              {t.hedraDesc}
                            </p>
                          </div>

                          {/* 4&6 Studio Card */}
                          <div className="bg-brand-light p-6 rounded-3xl border border-blue-100 hover:border-brand-accent/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="w-12 h-12 bg-brand-navy text-brand-accent rounded-2xl flex items-center justify-center font-bold font-display text-lg shadow-inner mb-4 group-hover:scale-110 transition-transform">
                              4&6
                            </div>
                            <h4 className="font-display font-extrabold text-lg text-brand-dark tracking-tight">
                              4&6 Studio
                            </h4>
                            <p className="text-xs font-semibold text-brand-accent tracking-wide uppercase font-mono mt-1 mb-3">
                              Creative & Tech
                            </p>
                            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                              {t.studioDesc}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Vision Area */}
                    <div className="lg:col-span-5 space-y-8" id="vision-mission-block">
                      <div className="bg-brand-dark text-white rounded-[2.5rem] p-8 shadow-xl border border-brand-navy relative overflow-hidden">
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-brand-accent/10 rounded-full blur-2xl"></div>
                        <span className="text-xs font-semibold text-brand-accent tracking-widest uppercase font-mono block mb-3">
                          VISION
                        </span>
                        <h3 className="font-display text-2xl font-bold text-white tracking-tight mb-4">
                          {t.visionTitle}
                        </h3>
                        <p className="text-sm sm:text-base text-gray-300 leading-relaxed font-light">
                          {t.visionText}
                        </p>
                      </div>

                      <div className="space-y-4">
                        <span className="text-xs font-semibold text-brand-accent tracking-[0.15em] uppercase font-mono block">
                          MISSION
                        </span>
                        <h3 className="font-display text-2.5xl font-bold text-brand-dark tracking-tight mb-4">
                          {t.missionTitle}
                        </h3>

                        <div className="space-y-4">
                          {(lang === "id" 
                            ? [
                                "Mengembangkan produk perangkat lunak dan aplikasi mobile berstandar industri dengan mengutamakan performa tinggi dan pengalaman pengguna yang luar biasa.",
                                "Mendorong digitalisasi sektor publik secara transparan, akuntabel, dan efisien melalui inisiatif GovTech HEDRA.",
                                "Menerapkan inovasi kecerdasan buatan (AI), analitik data, dan komputasi awan yang solutif untuk kemajuan bisnis.",
                                "Membangun ekosistem kolaboratif yang didukung talenta terbaik dengan memprioritaskan kualitas dan keberlanjutan."
                              ]
                            : [
                                "Develop industry-standard software and mobile applications, prioritizing top-tier performance and superb user experience.",
                                "Accelerate public sector digitization transparently, accountably, and efficiently through the HEDRA GovTech initiative.",
                                "Implement innovative, solution-oriented artificial intelligence (AI), data analytics, and cloud architectures for business advancement.",
                                "Build a collaborative ecosystem powered by elite talents, prioritizing delivery quality and sustainable growth."
                              ]
                          ).map((mission, idx) => (
                            <div 
                              key={idx}
                              className="flex items-start gap-4 p-4.5 bg-white rounded-2xl border border-blue-50/80 shadow-sm hover:shadow-md transition-shadow"
                            >
                              <div className="w-8 h-8 rounded-lg bg-brand-accent/10 text-brand-accent font-mono font-bold flex items-center justify-center shrink-0 text-sm">
                                0{idx + 1}
                              </div>
                              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-sans">
                                {mission}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </section>

              {/* FILOSOFI F.A.S & MOTTO */}
              <section id="philosophy" className="py-20 bg-brand-dark text-white relative">
                <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#4facfe_1px,transparent_1px)] [background-size:24px_24px]"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                  
                  <div className="text-center space-y-4 max-w-3xl mx-auto mb-16">
                    <span className="text-xs sm:text-sm font-semibold text-brand-accent tracking-[0.2em] uppercase font-mono block">
                      {t.philTitle}
                    </span>
                    <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                      {t.philSubtitle}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    {/* F */}
                    <div className="bg-brand-navy/40 p-8 rounded-[2.5rem] border border-white/10 hover:border-brand-accent/50 hover:bg-brand-navy/60 transition-all duration-300 flex flex-col items-start group">
                      <div className="w-14 h-14 rounded-2xl bg-brand-accent/10 text-brand-accent flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <Cpu className="w-7 h-7" />
                      </div>
                      <h3 className="font-display font-extrabold text-5xl text-brand-accent/30 tracking-tight mb-2">F</h3>
                      <h4 className="font-display font-bold text-xl text-white tracking-tight mb-3">Forward Thinking</h4>
                      <p className="text-sm text-gray-300 leading-relaxed font-sans">
                        {lang === "id" 
                          ? "Berpikir Visioner. Kami selalu melihat ke depan, mengadopsi teknologi terbaru, dan mengantisipasi kebutuhan masa depan untuk menciptakan solusi yang relevan jangka panjang."
                          : "Visionary Mindset. We always look ahead, embracing emerging technologies, and anticipating future needs to construct solutions that remain relevant in the long run."}
                      </p>
                    </div>

                    {/* A */}
                    <div className="bg-brand-navy/40 p-8 rounded-[2.5rem] border border-white/10 hover:border-brand-accent/50 hover:bg-brand-navy/60 transition-all duration-300 flex flex-col items-start group">
                      <div className="w-14 h-14 rounded-2xl bg-brand-accent/10 text-brand-accent flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <ShieldCheck className="w-7 h-7" />
                      </div>
                      <h3 className="font-display font-extrabold text-5xl text-brand-accent/30 tracking-tight mb-2">A</h3>
                      <h4 className="font-display font-bold text-xl text-white tracking-tight mb-3">Accountability</h4>
                      <p className="text-sm text-gray-300 leading-relaxed font-sans">
                        {lang === "id" 
                          ? "Akuntabilitas. Kami bertanggung jawab penuh atas kualitas rekayasa, integritas kode, transparansi, keamanan data, dan kepuasan tulus dari setiap mitra kami."
                          : "Full Accountability. We take absolute ownership of our engineering quality, code integrity, transparency, data security, and the genuine satisfaction of our clients."}
                      </p>
                    </div>

                    {/* S */}
                    <div className="bg-brand-navy/40 p-8 rounded-[2.5rem] border border-white/10 hover:border-brand-accent/50 hover:bg-brand-navy/60 transition-all duration-300 flex flex-col items-start group">
                      <div className="w-14 h-14 rounded-2xl bg-brand-accent/10 text-brand-accent flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <Handshake className="w-7 h-7" />
                      </div>
                      <h3 className="font-display font-extrabold text-5xl text-brand-accent/30 tracking-tight mb-2">S</h3>
                      <h4 className="font-display font-bold text-xl text-white tracking-tight mb-3">Synergy</h4>
                      <p className="text-sm text-gray-300 leading-relaxed font-sans">
                        {lang === "id" 
                          ? "Sinergi. Kami percaya bahwa kolaborasi terintegrasi yang harmonis antara tim internal, klien, dan masyarakat adalah katalis utama lahirnya karya teknologi berdampak luas."
                          : "Synergy. We believe that harmonious, integrated collaboration between our internal teams, clients, and society is the ultimate catalyst for widespread technology impacts."}
                      </p>
                    </div>
                  </div>

                  {/* Corporate Motto Banner */}
                  <div className="bg-gradient-to-r from-brand-navy to-[#1a3a60] rounded-[2.5rem] p-8 sm:p-12 border border-brand-accent/20 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/10 rounded-full blur-2xl"></div>
                    <span className="text-xs font-bold text-brand-accent tracking-[0.25em] uppercase font-mono block mb-4">
                      {t.philMotto}
                    </span>
                    <h3 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-6">
                      Build. Innovate. Inspire.
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-gray-300 max-w-4xl mx-auto text-xs sm:text-sm">
                      <div className="p-4 bg-brand-dark/40 rounded-2xl">
                        <strong className="text-white block mb-1">BUILD</strong>
                        {lang === "id" ? "Membangun sistem tangguh dan berdaya guna tinggi." : "Constructing resilient and highly useful digital architectures."}
                      </div>
                      <div className="p-4 bg-brand-dark/40 rounded-2xl">
                        <strong className="text-white block mb-1">INNOVATE</strong>
                        {lang === "id" ? "Berinovasi tanpa henti untuk menjawab masa depan." : "Innovating relentlessly to conquer tomorrow's hurdles."}
                      </div>
                      <div className="p-4 bg-brand-dark/40 rounded-2xl">
                        <strong className="text-white block mb-1">INSPIRE</strong>
                        {lang === "id" ? "Menginspirasi kemajuan berkelanjutan untuk semua." : "Inspiring sustainable progress for the entire ecosystem."}
                      </div>
                    </div>
                  </div>

                </div>
              </section>

              {/* BIDANG USAHA (KBLI) */}
              <section id="kbli" className="py-20 bg-brand-light relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  
                  <div className="text-center space-y-4 max-w-3xl mx-auto mb-16">
                    <span className="text-xs sm:text-sm font-semibold text-brand-accent tracking-[0.2em] uppercase font-mono block">
                      {lang === "id" ? "LEGALITAS & BIDANG USAHA" : "LEGAL COMPLIANCE & SECTORS"}
                    </span>
                    <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-dark tracking-tight">
                      {t.kbliTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 max-w-xl mx-auto">
                      {t.kbliSubtitle}
                    </p>
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-hidden bg-white rounded-3xl shadow-lg border border-blue-100/80">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-brand-dark text-white border-b border-brand-navy/50">
                          <th className="px-6 py-5 text-xs font-bold tracking-wider font-mono uppercase w-1/6">
                            {t.kbliTableCode}
                          </th>
                          <th className="px-6 py-5 text-xs font-bold tracking-wider font-display uppercase w-1/3">
                            {t.kbliTableTitle}
                          </th>
                          <th className="px-6 py-5 text-xs font-bold tracking-wider font-display uppercase w-1/2">
                            {t.kbliTableDesc}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-blue-50">
                        {kbliData.map((kbli, idx) => (
                          <motion.tr 
                            key={kbli.code} 
                            initial={{ opacity: 0, y: 15 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ duration: 0.5, delay: idx * 0.1 }}
                            className="hover:bg-brand-light/40 transition-colors duration-200"
                          >
                            <td className="px-6 py-6 font-mono font-bold text-brand-accent bg-blue-50/20 text-sm">
                              {kbli.code}
                            </td>
                            <td className="px-6 py-6 font-display font-extrabold text-brand-dark text-sm leading-tight">
                              {lang === "id" ? kbli.title.id : kbli.title.en}
                            </td>
                            <td className="px-6 py-6 text-xs sm:text-sm text-gray-600 leading-relaxed font-sans">
                              {lang === "id" ? kbli.description.id : kbli.description.en}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Cards */}
                  <div className="md:hidden space-y-6">
                    {kbliData.map((kbli, idx) => (
                      <div 
                        key={kbli.code}
                        className="bg-white rounded-3xl p-6 border border-blue-100 shadow-sm space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-widest">KBLI CODE</span>
                          <span className="px-3 py-1 bg-brand-dark text-brand-accent rounded-lg font-mono font-bold text-xs">{kbli.code}</span>
                        </div>
                        <h4 className="font-display font-extrabold text-sm text-brand-dark tracking-tight leading-snug">
                          {lang === "id" ? kbli.title.id : kbli.title.en}
                        </h4>
                        <p className="text-xs text-gray-500 leading-relaxed font-sans">
                          {lang === "id" ? kbli.description.id : kbli.description.en}
                        </p>
                      </div>
                    ))}
                  </div>

                </div>
              </section>

              {/* METODOLOGI AGILE & KEUNGGULAN KOMPETITIF */}
              <section id="methodology" className="py-20 bg-white relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  
                  <div className="text-center space-y-4 max-w-3xl mx-auto mb-16">
                    <span className="text-xs sm:text-sm font-semibold text-brand-accent tracking-[0.2em] uppercase font-mono block">
                      {lang === "id" ? "DAPUR & STANDAR KERJA" : "OUR WORKSTANDARDS & SYSTEMS"}
                    </span>
                    <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-dark tracking-tight">
                      {t.agileTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 max-w-xl mx-auto">
                      {t.agileSubtitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                    
                    {/* Left Timeline */}
                    <div className="lg:col-span-7 space-y-8" id="agile-timeline-block">
                      <h3 className="font-display text-lg sm:text-xl font-extrabold text-brand-dark border-b border-blue-50 pb-3">
                        {t.agileHeader}
                      </h3>

                      <div className="relative pl-6 sm:pl-8 space-y-10 border-l-2 border-blue-100">
                        {agileStages.map((stage, idx) => (
                          <div key={stage.step} className="relative group">
                            <div className="absolute -left-10 sm:-left-12 top-1 w-8 h-8 rounded-full bg-brand-dark border-4 border-white flex items-center justify-center text-[9px] text-brand-accent font-mono font-bold group-hover:bg-brand-accent group-hover:text-brand-dark transition-all duration-300 shadow">
                              {stage.step}
                            </div>
                            <div className="space-y-2">
                              <h4 className="font-display font-bold text-sm sm:text-base text-brand-dark group-hover:text-brand-accent transition-colors">
                                {lang === "id" ? stage.title.id : stage.title.en}
                              </h4>
                              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-sans max-w-2xl">
                                {lang === "id" ? stage.desc.id : stage.desc.en}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right Competency Points */}
                    <div className="lg:col-span-5 space-y-8" id="advantages-block">
                      <h3 className="font-display text-lg sm:text-xl font-extrabold text-brand-dark border-b border-blue-50 pb-3">
                        {t.compHeader}
                      </h3>

                      <div className="space-y-6">
                        {competencies.map((comp, idx) => {
                          const getIcon = (i: number) => {
                            switch (i) {
                              case 0: return <Zap className="w-5 h-5 text-brand-accent" />;
                              case 1: return <Building2 className="w-5 h-5 text-brand-accent" />;
                              case 2: return <Cpu className="w-5 h-5 text-brand-accent" />;
                              case 3: return <CheckCircle2 className="w-5 h-5 text-brand-accent" />;
                              default: return <Sparkles className="w-5 h-5 text-brand-accent" />;
                            }
                          };

                          return (
                            <div 
                              key={idx}
                              className="p-6 bg-brand-light/60 rounded-3xl border border-blue-100 hover:border-brand-accent/30 hover:bg-white hover:shadow-lg transition-all duration-300"
                            >
                              <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-brand-navy text-brand-accent rounded-xl">
                                  {getIcon(idx)}
                                </div>
                                <h4 className="font-display font-bold text-sm sm:text-base text-brand-dark leading-tight">
                                  {lang === "id" ? comp.title.id : comp.title.en}
                                </h4>
                              </div>
                              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed font-sans pl-1">
                                {lang === "id" ? comp.desc.id : comp.desc.en}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                </div>
              </section>

              {/* DYNAMIC CLIENT TESTIMONIALS SLIDER */}
              <Testimonials lang={lang} translations={translations} />

              {/* FAQ ACCORDION SECTION */}
              <FAQ lang={lang} />

              {/* CONTACT & MAP SECTION */}
              <section id="contact" className="py-20 bg-brand-light relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  
                  <div className="text-center space-y-4 max-w-3xl mx-auto mb-16">
                    <span className="text-xs sm:text-sm font-semibold text-brand-accent tracking-[0.2em] uppercase font-mono block">
                      {lang === "id" ? "MULAI KOLABORASI" : "GET IN TOUCH"}
                    </span>
                    <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-dark tracking-tight">
                      {t.contactTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 max-w-xl mx-auto">
                      {t.contactSubtitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                    
                    {/* Interactive Contact Form (7 columns) */}
                    <div className="lg:col-span-7" id="contact-form-block">
                      <form 
                        onSubmit={handleFormSubmit}
                        className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-xl border border-blue-100/60 space-y-5"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-500">{t.contactFormName} *</label>
                            <input
                              type="text"
                              required
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              placeholder="e.g. John Doe"
                              className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-brand-light/20 focus:bg-white focus:border-brand-accent focus:outline-none transition-all text-xs sm:text-sm"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-500">{t.contactFormEmail} *</label>
                            <input
                              type="email"
                              required
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              placeholder="john@company.com"
                              className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-brand-light/20 focus:bg-white focus:border-brand-accent focus:outline-none transition-all text-xs sm:text-sm"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-500">{t.contactFormSubject}</label>
                          <input
                            type="text"
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            placeholder="e.g. GovTech Consultation / Custom Software"
                            className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-brand-light/20 focus:bg-white focus:border-brand-accent focus:outline-none transition-all text-xs sm:text-sm"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-500">{t.contactFormMessage} *</label>
                          <textarea
                            required
                            rows={5}
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            placeholder="Describe your goals..."
                            className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-brand-light/20 focus:bg-white focus:border-brand-accent focus:outline-none transition-all text-xs sm:text-sm"
                          ></textarea>
                        </div>

                        <div className="pt-2">
                          <button
                            type="submit"
                            disabled={formSubmitted}
                            className="w-full py-4 rounded-xl bg-brand-dark text-white hover:bg-brand-accent hover:text-brand-dark font-extrabold shadow-lg transition-all duration-300 flex items-center justify-center gap-2 group cursor-pointer"
                          >
                            <Phone className="w-4 h-4 shrink-0" />
                            <span>{formSubmitted ? t.contactSuccess : t.contactFormSubmit}</span>
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Contact details & Map (5 columns) */}
                    <div className="lg:col-span-5 space-y-8" id="contact-info-block">
                      <div className="bg-brand-dark text-white rounded-[2.5rem] p-8 shadow-xl border border-brand-navy space-y-6">
                        <h3 className="font-display font-extrabold text-lg text-white pb-3 border-b border-white/10">
                          {t.contactInfoTitle}
                        </h3>

                        <div className="space-y-4">
                          {/* Address */}
                          <div className="flex items-start gap-3 text-xs sm:text-sm">
                            <MapPin className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
                            <div>
                              <strong className="block text-gray-300 mb-0.5">{t.contactAddress}</strong>
                              <p className="text-gray-400 font-light leading-relaxed">
                                Graha Fas, Lantai 5, Kav. 12, Sudirman, Jakarta Selatan, Indonesia
                              </p>
                            </div>
                          </div>

                          {/* Hours */}
                          <div className="flex items-start gap-3 text-xs sm:text-sm">
                            <Clock className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
                            <div>
                              <strong className="block text-gray-300 mb-0.5">{t.contactHours}</strong>
                              <p className="text-gray-400 font-light">{t.contactHoursVal}</p>
                            </div>
                          </div>

                          {/* Tel */}
                          <div className="flex items-start gap-3 text-xs sm:text-sm">
                            <Phone className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
                            <div>
                              <strong className="block text-gray-300 mb-0.5">{t.contactPhone}</strong>
                              <p className="text-gray-400 font-light font-mono">+62 21 8890 1294 / +62 812-3456-7890</p>
                            </div>
                          </div>

                          {/* Email */}
                          <div className="flex items-start gap-3 text-xs sm:text-sm">
                            <Mail className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
                            <div>
                              <strong className="block text-gray-300 mb-0.5">{t.contactEmail}</strong>
                              <p className="text-gray-400 font-light font-mono">info@fastechnologies.id</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Mock interactive vector Google Map container */}
                      <div className="rounded-[2rem] overflow-hidden border border-blue-100 shadow-lg h-60 relative group">
                        <div className="absolute inset-0 bg-blue-100 flex flex-col items-center justify-center p-4 text-center space-y-2">
                          <Building className="w-10 h-10 text-brand-navy animate-bounce" />
                          <strong className="text-brand-dark text-xs sm:text-sm">Graha Fas, Jakarta, ID</strong>
                          <p className="text-[11px] text-gray-500 max-w-xs">PT Fas Technology Solutions Corporate Headquarters Location</p>
                          <a 
                            href="https://maps.google.com" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark text-[10px] font-extrabold rounded-lg transition-colors flex items-center gap-1.5"
                          >
                            <span>Open Google Maps</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* VIEW: BLOG PUBLISHING PUBLIC AREA */}
          {currentView === "blog" && (
            <motion.div
              key="blog-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <BlogFront lang={lang} />
            </motion.div>
          )}

          {/* VIEW: DIGITAL STORE SOLUTION CATALOG */}
          {currentView === "store" && (
            <motion.div
              key="store-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <StoreFront 
                lang={lang} 
                cart={cart} 
                setCart={setCart} 
                onGoToCheckout={() => setCurrentView("checkout")} 
              />
            </motion.div>
          )}

          {/* VIEW: SECURE CHECKOUT & BILLING SANDBOX */}
          {currentView === "checkout" && (
            <motion.div
              key="checkout-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CheckoutSandbox 
                lang={lang} 
                cart={cart} 
                onSuccess={(order) => {
                  // Checkout success, clear cart and redirect to order dashboard download view
                  setCart([]);
                  setCurrentView("admin");
                }}
                onBackToStore={() => setCurrentView("store")}
              />
            </motion.div>
          )}

          {/* VIEW: SYSTEM ADMINISTRATIVE DASHBOARD CMS */}
          {currentView === "admin" && (
            <motion.div
              key="admin-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <AdminPanel lang={lang} />
            </motion.div>
          )}

          {/* VIEW: CAREERS PORTAL & INTEGRATED APPLICATION FORM */}
          {currentView === "careers" && (
            <motion.div
              key="careers-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CareersView lang={lang} />
            </motion.div>
          )}

          {/* VIEW: FAS HOSTING B2B RESELLER & DEVOPS SUITE */}
          {currentView === "hosting" && (
            <motion.div
              key="hosting-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <HostingHub lang={lang} />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="bg-brand-dark text-white border-t border-brand-navy/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            
            {/* Branding Column */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-brand-accent/15 rounded-xl border border-brand-accent/25">
                  <Layers className="w-5.5 h-5.5 text-brand-accent" />
                </div>
                <span className="font-display font-extrabold text-lg text-white">
                  Fas<span className="text-brand-accent"> Technology Solutions</span>
                </span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
                {t.footerTagline} PT Fas Technology Solutions is committed to absolute engineering quality, legal compliance, and smart public automation architectures.
              </p>
            </div>

            {/* Newsletter Column */}
            <div className="md:col-span-7 space-y-4">
              <h4 className="font-display font-bold text-sm text-white tracking-wider uppercase">
                {lang === "id" ? "Berlangganan Kabar Inovasi" : "Subscribe to Tech Newsletter"}
              </h4>
              <p className="text-xs text-gray-400">
                {lang === "id" 
                  ? "Dapatkan update blueprint sistem, info GovTech, dan kupon diskon produk digital langsung." 
                  : "Receive dynamic system architecture briefs, regional GovTech news, and exclusive software discount keys."}
              </p>
              
              <form onSubmit={handleNewsletterSubmit} className="flex gap-2.5 max-w-md">
                <input
                  type="email"
                  name="newsletter_email"
                  required
                  placeholder="name@company.com"
                  className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:border-brand-accent text-xs focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-accent hover:bg-white text-brand-dark text-xs font-bold rounded-xl transition duration-300"
                >
                  {lang === "id" ? "Daftar" : "Subscribe"}
                </button>
              </form>
            </div>

          </div>

          {/* Copyright Area */}
          <div className="border-t border-white/10 pt-8 mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <span>{t.footerCopyright}</span>
            <span className="flex items-center gap-1">
              Crafted with <Heart className="w-3.5 h-3.5 text-brand-accent fill-current animate-pulse" /> by PT Fas Technology Solutions Engineering
            </span>
          </div>
        </div>
      </footer>

      {/* FLOAT BACK TO TOP BUTTON */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed right-6 bottom-6 z-30 w-11 h-11 bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark rounded-xl border border-white/10 shadow-xl transition-all duration-300 flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95"
            aria-label="Back to Top"
          >
            <ArrowUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>

    </div>
  );
}
