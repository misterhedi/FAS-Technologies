import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

export interface HeroSlide {
  id: string;
  title: { id: string; en: string };
  subtitle: { id: string; en: string };
  button_text: { id: string; en: string };
  button_url: string;
  image_url: string;
  order: number;
  status: "active" | "inactive";
}

interface HeroSliderProps {
  lang: "id" | "en";
}

export default function HeroSlider({ lang }: HeroSliderProps) {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchSlides = async () => {
    try {
      const res = await fetch("/api/hero-slides");
      if (res.ok) {
        const data = await res.json();
        setSlides(data.filter((s: HeroSlide) => s.status === "active"));
      }
    } catch (err) {
      console.error("Failed to fetch hero slides:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlides();
    
    // Listen for custom slide update events from admin
    const handleUpdate = () => fetchSlides();
    window.addEventListener("slides-updated", handleUpdate);
    return () => window.removeEventListener("slides-updated", handleUpdate);
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [slides]);

  const handlePrev = () => {
    if (slides.length === 0) return;
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (slides.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  if (loading) {
    return (
      <div className="h-[550px] bg-brand-dark flex items-center justify-center">
        <span className="w-10 h-10 border-4 border-brand-accent border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
  }

  // Fallback if no active slides exist
  if (slides.length === 0) {
    return (
      <div className="relative bg-brand-dark min-h-[550px] flex items-center justify-center text-white text-center px-4">
        <div className="space-y-4 max-w-xl">
          <h1 className="text-4xl font-display font-extrabold text-white">PT Fas Technology Solutions</h1>
          <p className="text-gray-400">Pioneering GovTech Smart Platforms & Custom Software Engineering</p>
        </div>
      </div>
    );
  }

  const current = slides[currentIndex];

  return (
    <div className="relative h-[620px] bg-brand-dark overflow-hidden group/slider" id="hero-slider-wrapper">
      {/* Slides view with Framer Motion AnimatePresence */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          {/* Background image & deep elegant overlay gradient */}
          <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-[8000ms]"
            style={{ backgroundImage: `url(${current.image_url})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-dark via-brand-dark/85 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-brand-dark/40"></div>

          {/* Slide Text Content */}
          <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center relative z-10">
            <div className="max-w-2xl space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-accent/15 border border-brand-accent/35 text-brand-accent"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-ping"></span>
                <span className="text-[10px] uppercase font-bold tracking-widest font-mono">
                  Enterprise Technology
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold text-white tracking-tight leading-[1.1]"
              >
                {lang === "id" ? current.title.id : current.title.en}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="text-base sm:text-lg text-gray-300 leading-relaxed max-w-xl font-sans"
              >
                {lang === "id" ? current.subtitle.id : current.subtitle.en}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.4 }}
                className="pt-4"
              >
                <a
                  href={current.button_url}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-brand-accent hover:bg-white text-brand-dark font-extrabold shadow-lg hover:shadow-brand-accent/20 transition-all duration-300 hover:scale-[1.03] active:scale-95 group/btn"
                >
                  <span>{lang === "id" ? current.button_text.id : current.button_text.en}</span>
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1.5 transition-transform" />
                </a>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Pagination Navigation Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                currentIndex === idx 
                  ? "w-8 bg-brand-accent" 
                  : "w-2.5 bg-white/30 hover:bg-white/50"
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}

      {/* Left & Right Arrow Controls (Touch target 48px) */}
      {slides.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-brand-dark/25 hover:bg-brand-accent/90 border border-white/10 hover:border-brand-accent text-white hover:text-brand-dark backdrop-blur-sm transition-all duration-300 flex items-center justify-center opacity-0 group-hover/slider:opacity-100 transform translate-x-[-10px] group-hover/slider:translate-x-0"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-brand-dark/25 hover:bg-brand-accent/90 border border-white/10 hover:border-brand-accent text-white hover:text-brand-dark backdrop-blur-sm transition-all duration-300 flex items-center justify-center opacity-0 group-hover/slider:opacity-100 transform translate-x-[10px] group-hover/slider:translate-x-0"
            aria-label="Next slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}
    </div>
  );
}
