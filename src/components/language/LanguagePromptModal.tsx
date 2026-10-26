import React, { useState, useEffect } from "react";
import { Globe, Sparkles, Check, ArrowRight } from "lucide-react";
import { useLanguage, SupportedLanguage } from "../../lib/languageContext";

export const LanguagePromptModal: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const hasPrompted = localStorage.getItem("astroguru_lang_prompt_seen");
        // If user hasn't made explicit initial language choice, prompt on arrival
        if (!hasPrompted) {
          // Small delay for smooth entry after DOM hydration
          const timer = setTimeout(() => {
            setIsOpen(true);
          }, 450);
          return () => clearTimeout(timer);
        }
      } catch (e) {
        console.warn("Storage check notice:", e);
      }
    }
  }, []);

  const handleSelectLanguage = (lang: SupportedLanguage) => {
    setLanguage(lang);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("astroguru_lang_prompt_seen", "true");
      } catch (e) {
        console.warn("Storage write notice:", e);
      }
    }
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-[#0d1222] to-slate-950 border border-amber-500/40 p-6 sm:p-8 shadow-2xl text-slate-100 animate-in zoom-in-95 duration-300">
        
        {/* Divine Golden Glow Background */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-orange-600/15 rounded-full blur-3xl pointer-events-none" />

        {/* Header Icon */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-300 mb-3 shadow-lg shadow-amber-500/10">
            <Globe className="w-7 h-7 animate-spin-slow" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-2">
            <Sparkles size={12} className="text-amber-400" />
            <span>Google Translate Enabled • 2 Languages</span>
          </div>

          <h2 id="lang-modal-title" className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            अपनी भाषा चुनें / Choose Language
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-sm leading-relaxed">
            AstroGuru provides complete Vedic astrology in Hindi and English. Please select your preference:
          </p>
        </div>

        {/* 2 Big Choice Cards (Hindi & English) */}
        <div className="space-y-3 mb-6">
          {/* Hindi Option */}
          <button
            type="button"
            onClick={() => handleSelectLanguage("hi")}
            className="w-full text-left p-4 sm:p-4.5 rounded-2xl bg-slate-900/90 hover:bg-amber-950/30 border border-slate-700/80 hover:border-amber-400/80 transition-all group cursor-pointer shadow-md flex items-center justify-between"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-xl font-bold text-orange-300 shrink-0">
                ॐ
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                    हिंदी (Hindi)
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold">
                    अनुशंसित
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  दैनिक पंचांग, संपूर्ण कुंडली, व्रत-त्योहार एवं भविष्यफल
                </p>
              </div>
            </div>
            <ArrowRight size={18} className="text-amber-400/60 group-hover:text-amber-300 group-hover:translate-x-1 transition-all shrink-0" />
          </button>

          {/* English Option */}
          <button
            type="button"
            onClick={() => handleSelectLanguage("en")}
            className="w-full text-left p-4 sm:p-4.5 rounded-2xl bg-slate-900/90 hover:bg-cyan-950/30 border border-slate-700/80 hover:border-cyan-400/80 transition-all group cursor-pointer shadow-md flex items-center justify-between"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-xl font-bold text-cyan-300 shrink-0">
                EN
              </div>
              <div>
                <span className="font-display text-lg font-bold text-white group-hover:text-cyan-300 transition-colors block">
                  English
                </span>
                <p className="text-xs text-slate-400 mt-0.5">
                  Birth Chart, Horoscope, Festivals & Live Consultations
                </p>
              </div>
            </div>
            <ArrowRight size={18} className="text-cyan-400/60 group-hover:text-cyan-300 group-hover:translate-x-1 transition-all shrink-0" />
          </button>
        </div>

        {/* Footer info note */}
        <p className="text-[11px] text-center text-slate-400 leading-normal">
          ✨ You can switch between <strong className="text-slate-200">हिंदी</strong> and <strong className="text-slate-200">English</strong> anytime using the language toggle in the top bar. Your preference is remembered across all pages.
        </p>

      </div>
    </div>
  );
};
