import React, { useState, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Clock,
  Search,
  Filter,
  Flame,
  BookOpen,
  CheckCircle,
  Share2,
  ChevronDown,
  ChevronUp,
  Sun,
  Moon,
  ArrowLeft
} from "lucide-react";
import { getFestivalsForYear, MONTH_NAMES, HinduFestival } from "../../data/festivals";
import { useLanguage } from "../../lib/languageContext";
import type { PageRoute } from "../../types";

interface FestivalCalendarProps {
  onNavigate?: (route: PageRoute) => void;
  initialMonth?: number;
  initialYear?: number;
}

const SUPPORTED_YEARS = [2024, 2025, 2026, 2027, 2028, 2029, 2030];

export const FestivalCalendar: React.FC<FestivalCalendarProps> = ({
  onNavigate,
  initialMonth,
  initialYear,
}) => {
  const { language, t, isHi } = useLanguage();
  
  // Current month default (1-12) & year default (2026)
  const currentSystemMonth = new Date().getMonth() + 1; // 1 to 12
  const [selectedMonth, setSelectedMonth] = useState<number>(initialMonth || currentSystemMonth);
  const [selectedYear, setSelectedYear] = useState<number>(initialYear || 2026);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = [
    { id: "all", labelEn: "All Vrat & Festivals", labelHi: "सभी व्रत व त्योहार" },
    { id: "major", labelEn: "Major Festivals", labelHi: "मुख्य पर्व" },
    { id: "ekadashi", labelEn: "Ekadashi Vrat", labelHi: "एकादशी व्रत" },
    { id: "purnima_amavasya", labelEn: "Purnima & Amavasya", labelHi: "पूर्णिमा व अमावस्या" },
    { id: "fast", labelEn: "Special Fasts", labelHi: "विशेष व्रत" },
  ];

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear((prev) => prev - 1);
    } else {
      setSelectedMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear((prev) => prev + 1);
    } else {
      setSelectedMonth((prev) => prev + 1);
    }
  };

  const activeMonthMeta = MONTH_NAMES.find((m) => m.num === selectedMonth) || MONTH_NAMES[9];

  // 100% Lifetime Dynamic Algorithmic Ephemeris for the selected year
  const yearFestivals = useMemo(() => {
    return getFestivalsForYear(selectedYear);
  }, [selectedYear]);

  // Filter festivals for current month and search/category criteria
  const filteredFestivals = useMemo(() => {
    return yearFestivals.filter((item) => {
      // Month match (unless actively searching across whole year)
      if (!searchQuery.trim() && item.month !== selectedMonth) {
        return false;
      }

      // Category filter
      if (selectedCategory !== "all") {
        if (selectedCategory === "purnima_amavasya") {
          if (item.category !== "purnima_amavasya") return false;
        } else if (item.category !== selectedCategory) {
          return false;
        }
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesEn = item.nameEn.toLowerCase().includes(q) || item.tithiEn.toLowerCase().includes(q);
        const matchesHi = item.nameHi.includes(q) || item.tithiHi.includes(q);
        if (!matchesEn && !matchesHi) return false;
      }

      return true;
    });
  }, [yearFestivals, selectedMonth, selectedCategory, searchQuery]);

  const handleShare = (fest: HinduFestival) => {
    const text = `${isHi ? fest.nameHi : fest.nameEn} - ${fest.dayOfMonth} ${isHi ? activeMonthMeta.hi : activeMonthMeta.en} ${selectedYear}\n${t("Muhurat", "शुभ मुहूर्त")}: ${isHi ? fest.muhuratHi : fest.muhuratEn}\nVia AstroGuru 247`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(fest.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  return (
    <div id="festival-calendar-root" className="w-full max-w-5xl mx-auto px-4 py-6 sm:py-8 text-slate-100 space-y-6">
      
      {/* Top Banner inspired by kundlidarpan.in */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1b0910] via-[#0d1222] to-[#070b16] border border-amber-500/30 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate({ page: "home" })}
                className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 mb-3 font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>{t("Back to Home", "होम पर वापस")}</span>
              </button>
            )}

            <div className="flex flex-wrap items-center gap-2 mb-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
                <Sparkles size={12} className="text-amber-400" />
                <span>{t("Free - No Login Required", "मुफ़्त — लॉगिन की ज़रूरत नहीं")}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>{t("Algorithmic Ephemeris — Lifetime Dynamic", "वैदिक पंचांग गणना — आजीवन स्वचालित")}</span>
              </div>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {t("Vrat & Festival Calendar", "व्रत-त्योहार कैलेंडर")}
            </h1>
            <p className="text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              {t(
                "All sacred Hindu fasts, festivals, Ekadashi dates, and Shubh Puja Muhurats for the entire month in one place.",
                "महीने के सभी व्रत और त्योहार एक जगह — वैदिक तिथि, नक्षत्र और शुभ मुहूर्त के साथ संपूर्ण विवरण।"
              )}
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <span className="px-4 py-2 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold shadow-inner">
              {t("Vikram Samvat", "विक्रम संवत")} {selectedYear + 57}
            </span>
          </div>
        </div>
      </div>

      {/* Month & Year Navigation & Selector Row (kundlidarpan.in style) */}
      <div className="card-cosmic p-4 sm:p-5 rounded-2xl bg-slate-900/90 border-amber-500/20 shadow-lg space-y-4">
        
        {/* Year Pills Quick Switcher */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <CalendarIcon size={14} className="text-amber-400" />
            <span className="text-xs font-bold text-slate-300">
              {t("Select Year", "वर्ष चुनें")}:
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {SUPPORTED_YEARS.map((yr) => {
              const isYrActive = selectedYear === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isYrActive
                      ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                      : "bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-white/5"
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Prev / Next controls */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ChevronLeft size={16} />
              <span>{t("Prev Month", "← पिछला")}</span>
            </button>

            <div className="text-center px-4">
              <span className="font-display text-lg sm:text-xl font-bold text-amber-300 block">
                {isHi ? activeMonthMeta.hi : activeMonthMeta.en} {selectedYear}
              </span>
              <span className="text-[11px] text-slate-400">
                {filteredFestivals.length} {t("festivals / fasts", "व्रत एवं पर्व")}
              </span>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>{t("Next Month", "अगला →")}</span>
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("Search festival or tithi...", "त्योहार या तिथि खोजें...")}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950/80 border border-slate-700 focus:border-amber-500/60 text-xs text-slate-100 placeholder-slate-500 outline-none transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* 12 Months horizontal scroll bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-slate-800/80">
          {MONTH_NAMES.map((m) => {
            const isActive = m.num === selectedMonth && !searchQuery.trim();
            return (
              <button
                key={m.num}
                type="button"
                onClick={() => {
                  setSelectedMonth(m.num);
                  setSearchQuery("");
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                    : "bg-slate-800/60 hover:bg-slate-800 text-slate-300 border border-transparent"
                }`}
              >
                {isHi ? m.hi : m.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-amber-500/20 border border-amber-400 text-amber-300 font-bold shadow-sm"
                  : "bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {isHi ? cat.labelHi : cat.labelEn}
            </button>
          );
        })}
      </div>

      {/* Festival Cards Grid */}
      {filteredFestivals.length === 0 ? (
        <div className="card-cosmic p-12 text-center rounded-2xl bg-slate-900/50 border-slate-800">
          <CalendarIcon size={36} className="mx-auto text-slate-500 mb-3" />
          <h3 className="font-display font-bold text-lg text-slate-200">
            {t("No festivals found", "कोई व्रत या त्योहार नहीं मिला")}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {t("Try clearing search or checking another month.", "कृपया खोज शब्द बदलें या अन्य माह का चयन करें।")}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold cursor-pointer"
          >
            {t("Show All", "सभी दिखाएँ")}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFestivals.map((fest) => {
            const isExpanded = expandedId === fest.id;
            const isMajor = fest.category === "major";
            const isEkadashi = fest.category === "ekadashi";

            return (
              <div
                key={`${fest.id}-${fest.month}-${fest.dayOfMonth}`}
                className={`rounded-2xl transition-all border ${
                  isMajor
                    ? "bg-gradient-to-r from-amber-950/30 via-slate-900 to-slate-950 border-amber-500/40 shadow-xl"
                    : isEkadashi
                    ? "bg-gradient-to-r from-purple-950/20 via-slate-900 to-slate-950 border-purple-500/30 shadow-md"
                    : "bg-slate-900/90 border-slate-800/90 hover:border-amber-500/30 shadow-md"
                } p-5 sm:p-6`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  {/* Left: Date Block & Festival Info */}
                  <div className="flex items-start gap-4">
                    {/* Date Badge */}
                    <div className="shrink-0 w-16 sm:w-20 text-center rounded-2xl bg-amber-500/10 border border-amber-500/30 p-2 sm:p-2.5 shadow-sm">
                      <span className="font-display font-black text-2xl sm:text-3xl text-amber-300 leading-none block">
                        {fest.dayOfMonth}
                      </span>
                      <span className="text-[11px] font-bold text-slate-300 block mt-1 uppercase">
                        {isHi ? activeMonthMeta.hi : activeMonthMeta.en.slice(0, 3)}
                      </span>
                      <span className="text-[10px] text-amber-400/90 block leading-tight">
                        {isHi ? fest.dayOfWeekHi : fest.dayOfWeekEn}
                      </span>
                    </div>

                    {/* Titles & Tithi */}
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {isHi ? fest.tithiHi : fest.tithiEn}
                        </span>
                        {isMajor && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                            <Flame size={10} /> {t("Major Festival", "मुख्य पर्व")}
                          </span>
                        )}
                        {isEkadashi && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            {t("Ekadashi", "एकादशी व्रत")}
                          </span>
                        )}
                      </div>

                      <h2 className="font-display text-xl sm:text-2xl font-bold text-white group-hover:text-amber-300 transition-colors">
                        {isHi ? fest.nameHi : fest.nameEn}
                      </h2>

                      {/* Auspicious Muhurat Highlight */}
                      <div className="mt-2.5 inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-950/80 border border-amber-500/30 text-amber-200 text-xs font-semibold">
                        <Clock size={13} className="text-amber-400 shrink-0" />
                        <span>
                          <strong className="text-amber-300">{t("Shubh Muhurat", "शुभ मुहूर्त")}:</strong>{" "}
                          {isHi ? fest.muhuratHi : fest.muhuratEn}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Quick actions */}
                  <div className="flex items-center gap-2 self-end sm:self-start shrink-0">
                    <button
                      type="button"
                      onClick={() => handleShare(fest)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
                      title={t("Copy festival details", "विवरण कॉपी करें")}
                    >
                      {copiedId === fest.id ? <CheckCircle size={15} className="text-emerald-400" /> : <Share2 size={15} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : fest.id)}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <span>{isExpanded ? t("Less", "संक्षिप्त") : t("Pooja Vidhi & Significance", "पूजा विधि व महत्व")}</span>
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                </div>

                {/* Expandable Details Section */}
                {isExpanded && (
                  <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs animate-in slide-in-from-top-2">
                    {/* Significance */}
                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-amber-400 font-bold uppercase tracking-wider text-[11px]">
                        <BookOpen size={13} />
                        <span>{t("Significance & Lore", "धार्मिक महत्व एवं पौराणिक कथा")}</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed font-sans text-xs">
                        {isHi ? fest.significanceHi : fest.significanceEn}
                      </p>
                    </div>

                    {/* Puja Vidhi */}
                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase tracking-wider text-[11px]">
                        <Sparkles size={13} />
                        <span>{t("Puja Vidhi & Rituals", "पूजा विधि एवं नियम")}</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed font-sans text-xs">
                        {isHi ? fest.pujaVidhiHi : fest.pujaVidhiEn}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Information Notice */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 text-center text-xs text-slate-400 leading-relaxed">
        {t(
          "Festivals and Vrat timings are calculated dynamically using authentic Drik Siddhanta Ephemeris (Lahiri Ayanamsha) for New Delhi / IST. Automatically adapts for every year across lifetimes.",
          "सभी व्रत एवं त्योहार की तिथियां दृक सिद्धांत सौर-चंद्र खगोलीय गणना (लाहिड़ी अयनांश) द्वारा आजीवन किसी भी वर्ष के लिए स्वचालित व वास्तविक रूप से गणना की जाती हैं।"
        )}
      </div>

    </div>
  );
};
