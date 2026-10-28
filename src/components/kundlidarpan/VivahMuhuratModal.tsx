"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  HeartHandshake,
  Calendar,
  Clock,
  Sparkles,
  Compass,
  CheckCircle2,
  AlertTriangle,
  Search,
} from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import { VIVAH_MUHURATS_2026, type VivahMuhuratItem } from "../../data/muhuratData";
import {
  evaluateDynamicVivahMuhurat,
  type MuhuratEvaluationResult,
} from "../../lib/vedicEngine/dynamicMuhuratEngine";

interface VivahMuhuratModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MONTH_FILTER_TABS = [
  { num: 0, en: "All Months", hi: "सभी महीने" },
  { num: 1, en: "Jan", hi: "जनवरी" },
  { num: 2, en: "Feb", hi: "फ़रवरी" },
  { num: 3, en: "Mar", hi: "मार्च" },
  { num: 4, en: "Apr", hi: "अप्रैल" },
  { num: 5, en: "May", hi: "मई" },
  { num: 6, en: "Jun", hi: "जून" },
  { num: 7, en: "Jul", hi: "जुलाई" },
  { num: 8, en: "Aug", hi: "अगस्त" },
  { num: 9, en: "Sep", hi: "सितंबर" },
  { num: 10, en: "Oct", hi: "अक्टूबर" },
  { num: 11, en: "Nov", hi: "नवंबर" },
  { num: 12, en: "Dec", hi: "दिसंबर" },
];

export const VivahMuhuratModal: React.FC<VivahMuhuratModalProps> = ({ isOpen, onClose }) => {
  const { t, isHi } = useLanguage();

  const [activeTab, setActiveTab] = useState<"calendar" | "checker">("calendar");
  const [selectedMonth, setSelectedMonth] = useState<number>(0);

  // Dynamic Checker state
  const [customCheckDate, setCustomCheckDate] = useState<string>(() => {
    const now = new Date();
    return now.toISOString().split("T")[0];
  });

  const customEvaluation: MuhuratEvaluationResult = useMemo(() => {
    const parts = customCheckDate.split("-").map(Number);
    const d = parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date();
    return evaluateDynamicVivahMuhurat(d);
  }, [customCheckDate]);

  if (!isOpen) return null;

  const filteredMuhurats = selectedMonth === 0
    ? VIVAH_MUHURATS_2026
    : VIVAH_MUHURATS_2026.filter((m) => m.month === selectedMonth);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/40 rounded-3xl max-w-2xl w-full p-5 sm:p-6 text-slate-100 shadow-2xl relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 text-xl font-bold">
              💍
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-lg text-white">
                  {t("Vivah Muhurat (विवाह मुहूर्त)", "विवाह मुहूर्त")}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase font-mono font-bold">
                  {t("Lifetime Dynamic", "लाइफटाइम वैदिक")}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {t("Shastric wedding dates & real-time date evaluation engine", "विवाह की शुभ तिथियाँ एवं किसी भी तारीख की खगोलीय जांच")}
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

        {/* View Switcher: Curated Calendar vs Custom Checker */}
        <div className="flex items-center gap-2 py-2.5 border-b border-white/5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("calendar")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "calendar"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            <Calendar size={14} />
            <span>{t("Curated Shubh Dates (शुभ मुहूर्त सूची)", "शुभ मुहूर्त सूची")}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("checker")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "checker"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            <Compass size={14} />
            <span>{t("Check Any Date (तारीख जांचें)", "किसी भी तारीख का मुहूर्त जांचें")}</span>
          </button>
        </div>

        {/* TAB 1: CURATED CALENDAR */}
        {activeTab === "calendar" && (
          <>
            {/* Month Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-2.5 no-scrollbar shrink-0">
              {MONTH_FILTER_TABS.map((tab) => (
                <button
                  key={tab.num}
                  type="button"
                  onClick={() => setSelectedMonth(tab.num)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedMonth === tab.num
                      ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                      : "bg-slate-900 text-slate-400 hover:text-white border border-white/10"
                  }`}
                >
                  {isHi ? tab.hi : tab.en}
                </button>
              ))}
            </div>

            {/* List of Muhurats */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 py-1">
              {filteredMuhurats.length === 0 && (selectedMonth >= 8 && selectedMonth <= 10) ? (
                <div className="p-5 sm:p-6 rounded-2xl bg-amber-950/25 border border-amber-500/40 text-center space-y-3.5 my-auto">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl">
                    🕉️
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-base text-amber-300">
                      {t("Chaturmas Period (चातुर्मास / हरिशयन काल)", "चातुर्मास / हरिशयन काल — अगस्त व सितंबर में विवाह शास्त्रानुसार वर्जित")}
                    </h4>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed max-w-lg mx-auto">
                      {t(
                        "According to Brihat Parashara Hora Shastra & Muhurat Chintamani, Lord Sri Hari Vishnu rests in cosmic Yog Nidra from Ashadha Shukla Ekadashi (Devshayani) till Kartika Shukla Ekadashi (Devutthana). During these 4 sacred months (August, September, October), wedding muhurats are strictly prohibited in Sanatana Dharma.",
                        "वैदिक ज्योतिष एवं मुहूर्त चिंतामणि के अनुसार आषाढ़ शुक्ल एकादशी (देवशयनी) से कार्तिक शुक्ल एकादशी (देवउठनी) तक भगवान श्री हरि विष्णु क्षीरसागर में योगनिद्रा में रहते हैं। इस 4 माह की अवधि (अगस्त, सितंबर, अक्टूबर) में सनातन धर्म में विवाह, उपनयन आदि मांगलिक कार्य पूर्णतः वर्जित (निषेध) माने गए हैं।"
                      )}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/20 text-xs text-amber-200">
                    <span className="font-semibold block text-amber-300">
                      {t("Next Auspicious Wedding Dates:", "अगले शुभ विवाह मुहूर्त:")}
                    </span>
                    <span>
                      {t("Resume from 21 November 2026 (Devutthana Ekadashi / Tulsi Vivah) onwards in November & December 2026.", "21 नवंबर 2026 (देवउठनी एकादशी / तुलसी विवाह) के उपरांत नवंबर एवं दिसंबर 2026 में प्रारंभ।")}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMonth(11)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 transition-all cursor-pointer"
                  >
                    <span>{t("View November 2026 Muhurats →", "👉 नवंबर 2026 के शुभ विवाह मुहूर्त देखें")}</span>
                  </button>
                </div>
              ) : filteredMuhurats.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-900/60 border border-white/5 text-center text-xs text-slate-400">
                  {t("No auspicious Vivah Muhurats found for the selected month.", "चयनित महीने के लिए कोई शुभ विवाह मुहूर्त उपलब्ध नहीं है।")}
                </div>
              ) : (
                filteredMuhurats.map((m, idx) => {
                  const prevM = idx > 0 ? filteredMuhurats[idx - 1] : null;
                  const showChaturmasNotice = selectedMonth === 0 && m.month === 11 && prevM && prevM.month <= 7;

                  return (
                    <React.Fragment key={m.id}>
                      {showChaturmasNotice && (
                        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-amber-950/40 border border-amber-500/40 text-center space-y-2 my-2 shadow-inner">
                          <div className="flex items-center justify-center gap-2 text-amber-300 font-bold text-sm">
                            <span className="text-base">🕉️</span>
                            <span>{t("August, September & October — Chaturmas Period (चातुर्मास काल)", "अगस्त, सितंबर एवं अक्टूबर — चातुर्मास काल")}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed max-w-lg mx-auto">
                            {t(
                              "According to Muhurat Chintamani, solemn marriage ceremonies are strictly forbidden during August, September, and October while Lord Vishnu rests in Yog Nidra. Auspicious Vivah Muhurats resume below in November after Devutthana Ekadashi.",
                              "मुहूर्त चिंतामणि एवं धर्मसिंधु के अनुसार अगस्त, सितंबर एवं अक्टूबर में भगवान विष्णु के योगनिद्रा में होने के कारण विवाह संस्कार शास्त्रानुसार वर्जित होते हैं। शुभ विवाह नीचे 21 नवंबर (देवउठनी एकादशी) से पुनः प्रारंभ होते हैं।"
                            )}
                          </p>
                        </div>
                      )}

                      <div
                        className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/20 hover:border-amber-500/50 transition-all space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-display font-bold text-base text-amber-300">
                              {m.dateStr}
                            </span>
                            <span className="text-xs text-slate-400">
                              ({isHi ? m.dayHi : m.dayEn})
                            </span>
                          </div>
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                            <Clock size={12} />
                            <span>{isHi ? m.timeWindowHi : m.timeWindowEn}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-slate-500 block text-[10px]">{t("Tithi", "तिथि")}</span>
                            <span className="text-slate-200 font-semibold">{isHi ? m.tithiHi : m.tithiEn}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">{t("Nakshatra", "नक्षत्र")}</span>
                            <span className="text-amber-300 font-semibold">{isHi ? m.nakshatraHi : m.nakshatraEn}</span>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/15 text-xs text-slate-300 leading-relaxed">
                          <strong className="text-amber-400">{t("Significance & Reason:", "शुभ कारण:")}</strong>{" "}
                          {isHi ? m.reasonHi : m.reasonEn}
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* TAB 2: LIFETIME DYNAMIC MUHURAT CHECKER */}
        {activeTab === "checker" && (
          <div className="flex-1 overflow-y-auto space-y-4 py-2 pr-1">
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 space-y-2.5">
              <label className="text-xs font-semibold text-slate-300 block">
                {t("Select Any Proposed Wedding Date (विवाह की कोई भी तारीख चुनें):", "विवाह हेतु प्रस्तावित कोई भी तारीख चुनें:")}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={customCheckDate}
                  onChange={(e) => setCustomCheckDate(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-mono"
                />
              </div>
              <span className="text-[11px] text-slate-400 block">
                {t("Our calculation engine evaluates Sun sign, Tithi, Nakshatra & Kharmas in real-time.", "हमारा वैदिक इंजन सूर्य राशि, तिथि, नक्षत्र एवं खरमास की तुरंत खगोलीय गणना करता है।")}
              </span>
            </div>

            {/* Dynamic Verdict Card */}
            <div
              className={`p-4 rounded-2xl border space-y-3 ${
                customEvaluation.verdict === "uttam"
                  ? "bg-emerald-950/20 border-emerald-500/40"
                  : customEvaluation.verdict === "varjya"
                  ? "bg-rose-950/20 border-rose-500/40"
                  : "bg-amber-950/20 border-amber-500/40"
              }`}
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-2">
                  {customEvaluation.verdict === "uttam" ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : customEvaluation.verdict === "varjya" ? (
                    <AlertTriangle className="w-5 h-5 text-rose-400" />
                  ) : (
                    <Sparkles className="w-5 h-5 text-amber-400" />
                  )}
                  <h4 className="font-display font-bold text-base text-white">
                    {isHi ? customEvaluation.verdictTextHi : customEvaluation.verdictTextEn}
                  </h4>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-white/10 text-white">
                  {customEvaluation.score}/100 {t("Vedic Score", "अंक")}
                </span>
              </div>

              {/* Day Astrological Parameters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                  <span className="text-slate-500 block text-[10px]">{t("Day", "दिन")}</span>
                  <span className="font-bold text-white">{isHi ? customEvaluation.dayHi : customEvaluation.dayEn}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                  <span className="text-slate-500 block text-[10px]">{t("Tithi", "तिथि")}</span>
                  <span className="font-bold text-slate-200">{isHi ? customEvaluation.tithiHi : customEvaluation.tithiEn}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                  <span className="text-slate-500 block text-[10px]">{t("Nakshatra", "नक्षत्र")}</span>
                  <span className="font-bold text-amber-300">{isHi ? customEvaluation.nakshatraHi : customEvaluation.nakshatraEn}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                  <span className="text-slate-500 block text-[10px]">{t("Rahu Kaal", "राहु काल (वर्जित)")}</span>
                  <span className="font-bold text-rose-400">{isHi ? customEvaluation.rahuKaalHi : customEvaluation.rahuKaalEn}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1.5 text-xs">
                <span className="text-slate-400 font-semibold block">
                  {t("Astrological Reasoning & Scriptural Factors:", "शास्त्रीय कारण व विश्लेषण:")}
                </span>
                <ul className="space-y-1 text-slate-300">
                  {(isHi ? customEvaluation.reasonsHi : customEvaluation.reasonsEn).map((r, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-amber-400">•</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {customEvaluation.verdict !== "varjya" && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs flex items-center justify-between text-emerald-300">
                  <span className="font-bold">{t("Recommended Lagna Window:", "शुभ विवाह लग्न समय:")}</span>
                  <span className="font-mono font-bold">{isHi ? customEvaluation.shubhWindowHi : customEvaluation.shubhWindowEn}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 shrink-0 text-center">
          <p className="text-[10px] text-slate-400">
            {t("Note: In Vedic tradition, the final Vivah Lagna is confirmed after matching the Bride and Groom's Janam Kundlis.", "विशेष: अंतिम विवाह लग्न वर एवं वधू की कुंडली मिलान व त्रिबल शुद्धि के उपरांत सुनिश्चित किया जाता है।")}
          </p>
        </div>
      </div>
    </div>
  );
};
