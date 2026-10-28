"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Compass,
  Sparkles,
  Calendar,
  Clock,
  User,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  Sun,
  Moon,
} from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import {
  calculateAccurateZodiac,
  findRashiByName,
  type AccurateZodiacReport,
  type NameRashiResult,
} from "../../lib/vedicEngine/dynamicMuhuratEngine";
import { SIGN_METADATA } from "../../lib/vedicEngine/dailyHoroscopeEngine";

interface ZodiacFinderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSign?: (signName: string) => void;
}

const COMMON_HINDI_SYLLABLES = [
  "अ", "आ", "इ", "ई", "उ", "ए", "ओ",
  "क", "कि", "के", "को", "ख", "ग", "घ",
  "च", "चे", "चो", "ज", "जी", "ट", "टी",
  "त", "ती", "द", "दी", "ध", "न", "नी",
  "प", "पी", "फ", "ब", "बी", "भ", "भे",
  "म", "मी", "मे", "मो", "य", "यो", "र",
  "रा", "री", "रे", "रो", "ल", "ली", "लो",
  "व", "वी", "श", "ष", "स", "सी", "ह", "ही"
];

export const ZodiacFinderModal: React.FC<ZodiacFinderModalProps> = ({
  isOpen,
  onClose,
  onSelectSign,
}) => {
  const { t, isHi } = useLanguage();
  const [activeTab, setActiveTab] = useState<"dob" | "name">("dob");

  // DOB state
  const [day, setDay] = useState<number>(15);
  const [month, setMonth] = useState<number>(8);
  const [year, setYear] = useState<number>(1998);
  const [hour, setHour] = useState<string>("12:00");

  // Name state
  const [nameInput, setNameInput] = useState<string>("");

  // Astronomical DOB calculation
  const dobReport: AccurateZodiacReport = useMemo(() => {
    const bDate = new Date(year, month - 1, day);
    return calculateAccurateZodiac(bDate, hour);
  }, [day, month, year, hour]);

  // Name matching calculation
  const nameReport: NameRashiResult = useMemo(() => {
    return findRashiByName(nameInput || "A");
  }, [nameInput]);

  if (!isOpen) return null;

  const handleApplySign = (signEn: string) => {
    onSelectSign?.(signEn);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/40 rounded-3xl max-w-xl w-full p-5 sm:p-6 text-slate-100 shadow-2xl relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold">
              <Compass size={22} className="text-amber-400 animate-spin" style={{ animationDuration: "20s" }} />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <span>{t("Know Your Zodiac Sign", "अपनी राशि जानें")}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase font-mono">
                  100% Vedic
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                {t("Find your Moon sign (चंद्र राशि) & Sun sign accurately", "सटीक चंद्र राशि एवं सूर्य राशि पहचानें")}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Switcher: DOB vs Name */}
        <div className="flex items-center gap-2 py-3 border-b border-white/5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("dob")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "dob"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            <Calendar size={14} />
            <span>{t("By Birth Date & Time", "जन्म तिथि एवं समय से")}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("name")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "name"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            <User size={14} />
            <span>{t("By First Letter of Name", "नाम के पहले अक्षर से")}</span>
          </button>
        </div>

        {/* Tab 1: BY DATE OF BIRTH */}
        {activeTab === "dob" && (
          <div className="flex-1 overflow-y-auto space-y-4 py-2 pr-1">
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 space-y-2">
              <span className="text-xs font-semibold text-slate-300 block">
                {t("Enter Your Birth Details:", "अपना जन्म विवरण दर्ज करें:")}
              </span>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-slate-500 block mb-1">{t("Day", "दिन")}</label>
                  <select
                    value={day}
                    onChange={(e) => setDay(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-500"
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 block mb-1">{t("Month", "महीना")}</label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-500"
                  >
                    {[
                      { m: 1, en: "Jan", hi: "जनवरी" },
                      { m: 2, en: "Feb", hi: "फ़रवरी" },
                      { m: 3, en: "Mar", hi: "मार्च" },
                      { m: 4, en: "Apr", hi: "अप्रैल" },
                      { m: 5, en: "May", hi: "मई" },
                      { m: 6, en: "Jun", hi: "जून" },
                      { m: 7, en: "Jul", hi: "जुलाई" },
                      { m: 8, en: "Aug", hi: "अगस्त" },
                      { m: 9, en: "Sep", hi: "सितंबर" },
                      { m: 10, en: "Oct", hi: "अक्टूबर" },
                      { m: 11, en: "Nov", hi: "नवंबर" },
                      { m: 12, en: "Dec", hi: "दिसंबर" },
                    ].map((item) => (
                      <option key={item.m} value={item.m}>
                        {isHi ? item.hi : item.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 block mb-1">{t("Year", "वर्ष")}</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-500"
                  >
                    {Array.from({ length: 80 }, (_, i) => 2026 - i).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-1">
                <label className="text-[10px] text-slate-500 block mb-1">
                  {t("Birth Time (Optional, defaults to 12:00 PM)", "जन्म समय (यदि ज्ञात न हो तो 12:00 PM रहने दें)")}
                </label>
                <input
                  type="time"
                  value={hour}
                  onChange={(e) => setHour(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Vedic Moon Sign Result Card (Primary for India) */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/20 via-slate-900 to-amber-950/30 border border-amber-500/50 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                <div className="flex items-center gap-2">
                  <Moon className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    {t("Your Vedic Moon Sign (चंद्र राशि / मुख्य राशि)", "आपकी वैदिक चंद्र राशि (मुख्य राशि)")}
                  </span>
                </div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40">
                  {t("Recommended for Rashifal", "राशिफल हेतु मान्य")}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-3xl shrink-0">
                  {dobReport.vedicMoonSign.symbol}
                </div>
                <div>
                  <h4 className="font-display font-black text-2xl text-white">
                    {isHi ? dobReport.vedicMoonSign.nameHi : dobReport.vedicMoonSign.nameEn}{" "}
                    <span className="text-sm font-normal text-amber-400">
                      ({dobReport.vedicMoonSign.sanskritName})
                    </span>
                  </h4>
                  <div className="flex items-center gap-2 text-xs text-slate-300 mt-0.5">
                    <span>{t("Lord:", "स्वामी:")} <strong className="text-amber-200">{isHi ? dobReport.vedicMoonSign.rulingPlanetHi : dobReport.vedicMoonSign.rulingPlanetEn}</strong></span>
                    <span>•</span>
                    <span>{t("Element:", "तत्व:")} <strong className="text-amber-200">{isHi ? dobReport.vedicMoonSign.elementHi : dobReport.vedicMoonSign.elementEn}</strong></span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {t("Nakshatra:", "नक्षत्र:")} <strong className="text-emerald-400">{dobReport.vedicMoonSign.nakshatraHi} ({t("Pada", "चरण")} {dobReport.vedicMoonSign.pada})</strong>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed bg-black/30 p-2.5 rounded-xl border border-white/5">
                {isHi ? dobReport.vedicMoonSign.explanationHi : dobReport.vedicMoonSign.explanationEn}
              </p>

              <button
                type="button"
                onClick={() => handleApplySign(dobReport.vedicMoonSign.nameEn)}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/25 transition-all cursor-pointer"
              >
                <Sparkles size={14} />
                <span>
                  {t(`View Today's Horoscope for ${dobReport.vedicMoonSign.nameEn}`, `${dobReport.vedicMoonSign.nameHi} का आज का राशिफल देखें`)}
                </span>
                <ArrowRight size={14} />
              </button>
            </div>

            {/* Western Sun Sign Comparison */}
            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Sun size={13} className="text-orange-400" />
                  {t("Western Sun Sign (पाश्चात्य सूर्य राशि):", "पाश्चात्य सूर्य राशि (सन साइन):")}
                </span>
                <span className="text-slate-400 font-mono text-[11px]">{dobReport.westernSunSign.dateRange}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white text-sm">
                  {dobReport.westernSunSign.symbol} {isHi ? dobReport.westernSunSign.nameHi : dobReport.westernSunSign.nameEn}
                </span>
                <span className="text-slate-400 text-[11px]">{isHi ? dobReport.westernSunSign.elementHi : dobReport.westernSunSign.elementEn} {t("Element", "तत्व")}</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {isHi ? dobReport.westernSunSign.explanationHi : dobReport.westernSunSign.explanationEn}
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: BY FIRST LETTER OF NAME */}
        {activeTab === "name" && (
          <div className="flex-1 overflow-y-auto space-y-4 py-2 pr-1">
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                {t("Type Your Name or Select First Letter:", "अपना नाम लिखें या पहला अक्षर चुनें:")}
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={t("e.g. Sarthak, Rahul, Priya, अमित, रोहित...", "उदा. सार्थक, राहुल, प्रिया, अमित, रोहित...")}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-500"
              />

              {/* Clickable Sound Chips */}
              <div className="pt-2">
                <span className="text-[10px] text-slate-400 block mb-1.5">
                  {t("Or click starting syllable (या नीचे ध्वनि चुनें):", "या नाम की प्रथम ध्वनि पर क्लिक करें:")}
                </span>
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto no-scrollbar p-1 bg-slate-950/60 rounded-xl border border-white/5">
                  {COMMON_HINDI_SYLLABLES.map((syl) => (
                    <button
                      key={syl}
                      type="button"
                      onClick={() => setNameInput(syl)}
                      className={`px-2 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                        nameInput.startsWith(syl)
                          ? "bg-amber-500 text-slate-950 font-bold"
                          : "bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-white/5"
                      }`}
                    >
                      {syl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Matched Name Rashi Result Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/20 via-slate-900 to-amber-950/30 border border-amber-500/50 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    {t("Identified Name Rashi (नाम राशि)", "पहचानी गई नाम राशि")}
                  </span>
                </div>
                <span className="text-xs font-mono text-emerald-400">
                  {nameReport.symbol} {nameReport.sanskritName}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-3xl shrink-0">
                  {nameReport.symbol}
                </div>
                <div>
                  <h4 className="font-display font-black text-2xl text-white">
                    {isHi ? nameReport.rashiHi : nameReport.rashiEn}
                  </h4>
                  <div className="flex items-center gap-2 text-xs text-slate-300 mt-0.5">
                    <span>{t("Lord:", "स्वामी:")} <strong className="text-amber-200">{isHi ? nameReport.rulingPlanetHi : nameReport.rulingPlanetEn}</strong></span>
                    <span>•</span>
                    <span>{t("Element:", "तत्व:")} <strong className="text-amber-200">{isHi ? nameReport.elementHi : nameReport.elementEn}</strong></span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {t("Associated Nakshatras:", "संबंधित नक्षत्र:")} <strong className="text-emerald-400">{isHi ? nameReport.nakshatraHi : nameReport.nakshatraEn}</strong>
                  </div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/30 border border-white/5 text-xs space-y-1">
                <span className="text-slate-400 block text-[10px] font-semibold">
                  {t("Other letters belonging to this sign:", "इस राशि के अन्य नामाक्षर:")}
                </span>
                <div className="flex flex-wrap gap-1 text-amber-300 font-bold">
                  {nameReport.auspiciousLettersHi.map((l, i) => (
                    <span key={i} className="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[11px]">
                      {l}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleApplySign(nameReport.rashiEn)}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/25 transition-all cursor-pointer"
              >
                <Sparkles size={14} />
                <span>
                  {t(`View Today's Horoscope for ${nameReport.rashiEn}`, `${nameReport.rashiHi} का आज का राशिफल देखें`)}
                </span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 shrink-0 text-center">
          <p className="text-[10px] text-slate-400">
            {t("Calculations strictly calibrated according to Brihat Parashara Hora Shastra and Lahiri Ephemeris.", "वृहत्पाराशर होरा शास्त्र एवं चित्रापक्षीय लाहिड़ी अयनांश पर 100% सटीक आधारित।")}
          </p>
        </div>
      </div>
    </div>
  );
};
