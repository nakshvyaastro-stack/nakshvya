import { useState, useEffect, useMemo } from "react";
import {
  Sun,
  Moon,
  Clock,
  Compass,
  Sparkles,
  Heart,
  Briefcase,
  Activity,
  Coins,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Orbit
} from "lucide-react";
import type { PanchangInfo, SignForecast, DailyHoroscopeResult } from "../types";
import { useLanguage } from "../lib/languageContext";
import { calculateDailyHoroscope, SIGN_METADATA } from "../lib/vedicEngine/dailyHoroscopeEngine";
import { FestivalCalendar } from "./festivals/FestivalCalendar";
import { ZodiacFinderModal } from "./zodiac/ZodiacFinderModal";

interface HoroscopePanchangProps {
  initialTab?: "panchang" | "rashifal" | "festivals";
}

export default function HoroscopePanchang({ initialTab = "panchang" }: HoroscopePanchangProps) {
  const { language, t } = useLanguage();
  const isHi = language === "hi";

  const [activeTab, setActiveTab] = useState<"panchang" | "rashifal" | "festivals">(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const todayIso = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);

  const shiftDate = (days: number) => {
    const base = new Date(`${selectedDate}T12:00:00`);
    base.setDate(base.getDate() + days);
    setSelectedDate(base.toISOString().split("T")[0]);
  };

  // Initial client calculation ensures zero layout shift & immediate dynamic data
  const initialHoroscope = useMemo(() => calculateDailyHoroscope(new Date(`${selectedDate}T06:00:00`)), [selectedDate]);
  const [horoscopeData, setHoroscopeData] = useState<DailyHoroscopeResult>(initialHoroscope);
  type SignMeta = (typeof SIGN_METADATA)[number];
  const [selectedSign, setSelectedSign] = useState<SignMeta>(SIGN_METADATA[0]);
  const [panchang, setPanchang] = useState<PanchangInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isZodiacFinderOpen, setIsZodiacFinderOpen] = useState<boolean>(false);

  useEffect(() => {
    setHoroscopeData(calculateDailyHoroscope(new Date(`${selectedDate}T06:00:00`)));

    // 1. Fetch live Panchang for selected date
    fetch(`/api/panchang?date=${encodeURIComponent(selectedDate)}`)
      .then((res) => res.json())
      .then((data) => setPanchang(data))
      .catch((err) => console.error("Panchang fetch error:", err));

    // 2. Fetch live Vedic Horoscope for selected date
    setLoading(true);
    fetch(`/api/horoscope?date=${encodeURIComponent(selectedDate)}`)
      .then((res) => res.json())
      .then((data: DailyHoroscopeResult) => {
        if (data && data.predictions) {
          setHoroscopeData(data);
        }
      })
      .catch((err) => {
        console.warn("Horoscope API fallback to client calculation:", err);
      })
      .finally(() => setLoading(false));
  }, [selectedDate]);

  const currentPred: SignForecast =
    horoscopeData.predictions[selectedSign.name] ||
    initialHoroscope.predictions[selectedSign.name] ||
    initialHoroscope.predictions.Aries;

  return (
    <div id="horoscope-panchang-view" className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Date Selector Bar (Yesterday / Today / Tomorrow / Custom Date) */}
      {activeTab !== "festivals" && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-white border border-amber-500/25 shadow-sm">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 cursor-pointer transition-colors"
            >
              ← {t("Yesterday", "कल (बीता हुआ)")}
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(todayIso)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                selectedDate === todayIso
                  ? "bg-amber-500 text-slate-950 border-amber-500 shadow-xs"
                  : "bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200"
              }`}
            >
              {t("Today", "आज")}
            </button>
            <button
              type="button"
              onClick={() => shiftDate(1)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 cursor-pointer transition-colors"
            >
              {t("Tomorrow", "कल (आने वाला)")} →
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-amber-700" />
            <input
              type="date"
              aria-label={t("Select date for horoscope and panchang", "राशिफल और पंचांग के लिए तिथि चुनें")}
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="px-2.5 py-1 rounded-xl border border-amber-300 bg-amber-50/50 text-xs font-semibold text-[#1A1024] focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      )}
      {/* Top Main Navigation Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white/95 border border-amber-500/30 shadow-md backdrop-blur-md overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab("panchang")}
          className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === "panchang"
              ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
              : "text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-100/50"
          }`}
        >
          <Sun size={15} />
          <span>{t("Aaj Ka Panchang", "आज का पंचांग")}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("rashifal")}
          className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === "rashifal"
              ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
              : "text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-100/50"
          }`}
        >
          <Moon size={15} />
          <span>{t("Dainik Rashifal", "दैनिक राशिफल")}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("festivals")}
          className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === "festivals"
              ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
              : "text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-100/50"
          }`}
        >
          <Calendar size={15} />
          <span>{t("Vrat & Festivals", "व्रत-त्योहार कैलेंडर")}</span>
        </button>
      </div>

      {/* Render Festival Calendar View if selected */}
      {activeTab === "festivals" && <FestivalCalendar />}

      {/* Daily Panchang Card */}
      {activeTab === "panchang" && (
      <section className="bg-[#0b101d] border border-amber-500/20 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="eyebrow text-amber-400 font-semibold tracking-wider uppercase text-xs">
                {t("Aaj Ka Panchang", "आज का पंचांग")}
              </span>
              <span className="h-1 w-1 rounded-full bg-amber-500/50" />
              <span className="text-xs text-slate-400">
                {t("Vedic Daily Calendar", "वैदिक दैनिक पंचांग")}
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-100 mt-0.5">
              {panchang?.date || horoscopeData.date}
            </h2>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono">
            {panchang?.vikramSamvat || "Vikram Samvat 2082"}
          </span>
        </div>

        {/* Panchang Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-amber-500/25">
            <span className="text-amber-800 block font-semibold">{t("Tithi", "तिथि")}</span>
            <span className="font-bold text-[#1A1024] text-sm mt-0.5 block">
              {panchang?.tithi || "Shukla Trayodashi"}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-amber-500/25">
            <span className="text-amber-800 block font-semibold">{t("Nakshatra", "नक्षत्र")}</span>
            <span className="font-bold text-[#1A1024] text-sm mt-0.5 block">
              {panchang?.nakshatra || `${horoscopeData.transitingMoon.nakshatra} (Pada ${horoscopeData.transitingMoon.pada})`}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-amber-500/25">
            <span className="text-amber-800 block font-semibold">{t("Sun Timing", "सूर्योदय - सूर्यास्त")}</span>
            <span className="font-bold text-[#1A1024] text-sm mt-0.5 block">
              🌅 {panchang?.sunrise || "06:18 AM"} - 🌇 {panchang?.sunset || "06:42 PM"}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-amber-500/25">
            <span className="text-amber-800 block font-semibold">{t("Chandra Rashi", "चंद्र राशि")}</span>
            <span className="font-bold text-[#1A1024] text-sm mt-0.5 block">
              🌙 {panchang?.moonSign || `${horoscopeData.transitingMoon.rashi} (${horoscopeData.transitingMoon.rashiEnglish})`}
            </span>
          </div>
        </div>

        {/* Auspicious & Inauspicious Muhurats */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-emerald-50/90 border border-emerald-300 flex items-start gap-3">
            <CheckCircle2 size={18} className="text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-emerald-950 uppercase tracking-wider block">
                {t("Shubh Abhijit Muhurat", "शुभ अभिजीत मुहूर्त")}
              </span>
              <span className="text-sm font-bold text-emerald-900 block">
                {panchang?.shubhMuhurat || "11:48 AM - 12:36 PM"}
              </span>
              <span className="text-[11px] text-emerald-800/90">
                {t(
                  "Most auspicious window for new beginnings, agreements, and travels.",
                  "नवीन कार्य, अनुबंध एवं शुभ यात्रा के लिए सर्वाधिक कल्याणकारी समय।"
                )}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-rose-50/90 border border-rose-300 flex items-start gap-3">
            <AlertTriangle size={18} className="text-rose-700 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-rose-950 uppercase tracking-wider block">
                {t("Rahu Kaal (Avoid auspicious work)", "राहु काल (शुभ कार्य वर्जित)")}
              </span>
              <span className="text-sm font-bold text-rose-900 block">
                {panchang?.rahuKaal || "01:30 PM - 03:00 PM"}
              </span>
              <span className="text-[11px] text-rose-800/90">
                {t(
                  "Inauspicious window; avoid signing deeds or major financial transactions.",
                  "अशुभ समय; नए सौदे, अनुबंध या बड़े वित्तीय लेन-देन से बचें।"
                )}
              </span>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Daily Horoscope (Rashifal) */}
      {activeTab === "rashifal" && (
      <section className="bg-[#0b101d] border border-amber-500/20 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="eyebrow text-amber-400 font-semibold tracking-wider uppercase text-xs">
                {t("Dainik Rashifal", "दैनिक राशिफल")}
              </span>
              <span className="h-1 w-1 rounded-full bg-amber-500/50" />
              <span className="text-xs text-slate-400">
                {t("Dynamic Vedic Gochar Predictions", "सटीक ग्रह गोचर आधारित भविष्यफल")}
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-100 mt-0.5">
              {t("Select Your Zodiac Rashi", "अपनी राशि का चयन करें")}
            </h2>
          </div>

          {/* Real-time Transit Indicator */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            <Orbit size={14} className="text-amber-400 animate-spin" style={{ animationDuration: "12s" }} />
            <span>
              {t("Gochar Moon in", "गोचर चंद्रमा:")}{" "}
              <strong className="text-amber-200">
                {isHi ? horoscopeData.transitingMoon.rashi : horoscopeData.transitingMoon.rashiEnglish}
              </strong>
            </span>
          </div>
        </div>

        {/* Don't know your sign? 1-Click Interactive Finder Banner */}
        <div className="mb-4 p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 via-white to-amber-100/60 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800 shrink-0 font-bold">
              🔮
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                {t("100% Vedic Astrological Tool", "शत-प्रतिशत प्रामाणिक वैदिक टूल")}
              </span>
              <h4 className="text-xs sm:text-sm font-bold text-[#1A1024]">
                {t("Don't know your Zodiac Sign? Find it in 1 minute", "अपनी राशि नहीं जानते? नाम या जन्म तिथि से तुरंत पता करें")}
              </h4>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsZodiacFinderOpen(true)}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer shrink-0"
          >
            <Compass size={14} />
            <span>{t("Find My Zodiac Sign", "अपनी राशि जानें →")}</span>
          </button>
        </div>

        {/* 12 Signs Horizontal Scroll / Selector */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          {SIGN_METADATA.map((sign) => {
            const isSelected = selectedSign.name === sign.name;
            const signForecast = horoscopeData.predictions[sign.name];
            return (
              <button
                key={sign.name}
                type="button"
                onClick={() => setSelectedSign(sign)}
                className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? "bg-amber-500/20 border-amber-400 shadow-md shadow-amber-500/10 text-amber-900 font-bold"
                    : "bg-white border-[#E8DFD0] hover:border-amber-400 text-[#5A5266]"
                }`}
              >
                <span className="text-lg">{sign.symbol}</span>
                <div>
                  <span className="text-xs font-bold block leading-tight">
                    {isHi ? sign.hindi : sign.name}
                  </span>
                  <span className="text-[10px] text-slate-400 block">
                    {signForecast
                      ? isHi
                        ? `${signForecast.transitHouse}वां भाव`
                        : `${signForecast.transitHouse}H Transit`
                      : sign.sanskrit}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Sign Detailed Forecast */}
        <div className="mt-5 p-5 rounded-2xl bg-white/95 border border-amber-500/30 shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8DFD0]">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl p-2 rounded-xl bg-amber-50 border border-amber-300">
                {selectedSign.symbol}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-xl font-bold text-[#1A1024]">
                    {isHi ? `${selectedSign.hindi} (${selectedSign.sanskrit})` : `${selectedSign.name} (${selectedSign.hindi})`}
                  </h3>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-100 border border-amber-300 text-amber-900">
                    {isHi ? currentPred.transitSummaryHi : currentPred.transitSummary}
                  </span>
                </div>
                <p className="text-xs text-[#5A5266] mt-0.5">
                  <span className="text-amber-800 font-semibold">{t("Element", "तत्व")}:</span> {selectedSign.element} • <span className="text-amber-800 font-semibold">{t("Lord", "स्वामी")}:</span> {selectedSign.lord}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                {t("Lucky No", "शुभ अंक")}: {currentPred.luckyNumber}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#FAF7F2] text-[#1A1024] border border-[#E8DFD0]">
                {t("Color", "शुभ रंग")}: {isHi ? currentPred.luckyColorHi : currentPred.luckyColor}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-950 border border-emerald-300">
                {t("Auspicious Time", "शुभ मुहूर्त")}: {currentPred.luckyHours}
              </span>
            </div>
          </div>

          {/* Overview text */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-500/25">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900 block mb-1">
              {t("Vedic Gochar Overview", "दैनिक गोचर सारांश")}
            </span>
            <p className="text-sm text-[#1A1024] leading-relaxed font-display font-medium">
              &ldquo;{isHi ? currentPred.overviewHi : currentPred.overview}&rdquo;
            </p>
          </div>

          {/* 4 Life Spheres Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* Career */}
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0]">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5 font-bold text-[#1A1024]">
                  <Briefcase size={14} className="text-amber-700" />
                  <span>{t("Career & Business", "कार्यक्षेत्र एवं व्यापार")}</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-mono font-bold">
                  {currentPred.scores.career} / 5
                </span>
              </div>
              <p className="text-[#5A5266] leading-relaxed">
                {isHi ? currentPred.careerHi : currentPred.career}
              </p>
            </div>

            {/* Love */}
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0]">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5 font-bold text-[#1A1024]">
                  <Heart size={14} className="text-rose-600" />
                  <span>{t("Love & Relationships", "प्रेम एवं संबंध")}</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 border border-rose-300 font-mono font-bold">
                  {currentPred.scores.love} / 5
                </span>
              </div>
              <p className="text-[#5A5266] leading-relaxed">
                {isHi ? currentPred.loveHi : currentPred.love}
              </p>
            </div>

            {/* Finance */}
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0]">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5 font-bold text-[#1A1024]">
                  <Coins size={14} className="text-amber-700" />
                  <span>{t("Finance & Wealth", "धन एवं संपत्ति")}</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-mono font-bold">
                  {currentPred.scores.finance} / 5
                </span>
              </div>
              <p className="text-[#5A5266] leading-relaxed">
                {isHi ? currentPred.financeHi : currentPred.finance}
              </p>
            </div>

            {/* Health */}
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0]">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5 font-bold text-[#1A1024]">
                  <Activity size={14} className="text-emerald-700" />
                  <span>{t("Health & Vitality", "स्वास्थ्य एवं स्फूर्ति")}</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-300 font-mono font-bold">
                  {currentPred.scores.health} / 5
                </span>
              </div>
              <p className="text-[#5A5266] leading-relaxed">
                {isHi ? currentPred.healthHi : currentPred.health}
              </p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Zodiac Sign Finder Modal */}
      <ZodiacFinderModal
        isOpen={isZodiacFinderOpen}
        onClose={() => setIsZodiacFinderOpen(false)}
        onSelectSign={(signName) => {
          const matched = SIGN_METADATA.find(
            (s) => s.name.toLowerCase() === signName.toLowerCase()
          );
          if (matched) {
            setSelectedSign(matched);
          }
        }}
      />
    </div>
  );
}
