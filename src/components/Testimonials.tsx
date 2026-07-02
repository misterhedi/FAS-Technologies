import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Quote, 
  ChevronLeft, 
  ChevronRight, 
  Building2, 
  Cpu, 
  Layers,
  Star
} from "lucide-react";
import { testimonialsData, Testimonial } from "../data";

interface TestimonialsProps {
  lang: "id" | "en";
  translations: any;
}

export default function Testimonials({ lang, translations }: TestimonialsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoplayPaused, setIsAutoplayPaused] = useState(false);

  const t = translations[lang];

  // Auto-play interval
  useEffect(() => {
    if (isAutoplayPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonialsData.length);
    }, 7000);

    return () => clearInterval(interval);
  }, [isAutoplayPaused]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? testimonialsData.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonialsData.length);
  };

  // Render mock logos for credibility
  const renderClientLogo = (type: "gov" | "tech" | "corp", companyName: string) => {
    switch (type) {
      case "gov":
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider font-extrabold text-blue-600/90">
                Pemerintah Daerah
              </div>
              <div className="font-display font-bold text-xs text-brand-dark leading-tight">
                KOMINFO PROV
              </div>
            </div>
          </div>
        );
      case "tech":
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider font-extrabold text-emerald-600/90">
                LOGISTICS TECH
              </div>
              <div className="font-display font-bold text-xs text-brand-dark leading-tight">
                NUSA DIGITAL
              </div>
            </div>
          </div>
        );
      case "corp":
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600 shadow-sm">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider font-extrabold text-purple-600/90">
                RETAIL ENTERPRISE
              </div>
              <div className="font-display font-bold text-xs text-brand-dark leading-tight">
                SINERGI NUSANTARA
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const currentTestimonial = testimonialsData[currentIndex];

  return (
    <section id="testimonials" className="py-24 bg-white relative overflow-hidden">
      {/* Decorative grids */}
      <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#4facfe_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none"></div>
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-accent/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-light border border-blue-100 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-brand-accent animate-pulse"></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-navy">
              Social Proof & Credibility
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-brand-dark leading-none">
            {t.testimonialsTitle}
          </h2>
          <p className="text-sm sm:text-base text-gray-500 max-w-xl mx-auto">
            {t.testimonialsSubtitle}
          </p>
        </div>

        {/* Testimonials Slider Container */}
        <div 
          className="relative"
          onMouseEnter={() => setIsAutoplayPaused(true)}
          onMouseLeave={() => setIsAutoplayPaused(false)}
          id="testimonials-slider-box"
        >
          {/* Main Card */}
          <div className="bg-brand-light/40 border border-blue-50 rounded-[2.5rem] p-8 sm:p-12 md:p-16 shadow-lg backdrop-blur-sm relative overflow-hidden">
            {/* Giant quote background icon */}
            <Quote className="absolute right-8 top-8 w-24 h-24 text-blue-500/[0.04] pointer-events-none transform translate-x-4 -translate-y-4" />
            
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="relative z-10 flex flex-col md:flex-row gap-10 items-start md:items-center justify-between"
              >
                {/* Content Left */}
                <div className="flex-1 space-y-6">
                  {/* Rating Stars */}
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-current" />
                    ))}
                  </div>

                  {/* Feedback quote */}
                  <p className="font-display text-lg sm:text-xl md:text-2xl font-medium text-brand-dark leading-relaxed italic">
                    "{lang === "id" ? currentTestimonial.feedback.id : currentTestimonial.feedback.en}"
                  </p>

                  {/* Client identity & Rep Logo */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-blue-100">
                    <div>
                      <h4 className="font-display font-extrabold text-base sm:text-lg text-brand-dark">
                        {currentTestimonial.name}
                      </h4>
                      <p className="text-xs sm:text-sm font-medium text-gray-500">
                        {lang === "id" ? currentTestimonial.role.id : currentTestimonial.role.en} &middot; <span className="text-brand-navy font-semibold">{currentTestimonial.company}</span>
                      </p>
                    </div>

                    {/* Representational Corporate logo badge */}
                    <div className="shrink-0">
                      {renderClientLogo(currentTestimonial.logoType, currentTestimonial.company)}
                    </div>
                  </div>
                </div>

              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between mt-8 sm:mt-10">
            {/* Dots Pagination */}
            <div className="flex items-center gap-2">
              {testimonialsData.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    currentIndex === idx 
                      ? "w-8 bg-brand-accent shadow-md shadow-brand-accent/30" 
                      : "w-2.5 bg-blue-100 hover:bg-blue-200"
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

            {/* Navigation Buttons (at least 44px touch target) */}
            <div className="flex items-center gap-3">
              <button
                onClick={handlePrev}
                className="w-12 h-12 rounded-full border border-blue-100 bg-white hover:bg-brand-light text-brand-dark hover:text-brand-accent transition-all duration-300 flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                className="w-12 h-12 rounded-full border border-blue-100 bg-white hover:bg-brand-light text-brand-dark hover:text-brand-accent transition-all duration-300 flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
                aria-label="Next testimonial"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
