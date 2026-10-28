"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Home,
  Car,
  Clock,
  ShieldCheck,
  Calendar,
  Compass,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import { GRIHA_VAHAN_MUHURATS_2026, type GrihaMuhuratItem } from "../../data/muhuratData";
import {
  evaluateDynamicGrihaMuhurat,
  evaluateDynamicVahanMuhurat,
  type MuhuratEvaluationResult,
} from "../../lib/vedicEngine/dynamicMuhuratEngine";

interface GrihaVahanModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "griha_pravesh" | "vahan";
}

export const GrihaVahanModal: React.FC<GrihaVahanModalProps> = ({
  isOpen,
  onClose,
  initialTab = "griha_pravesh",
}) => {
  const { t, isHi } = useLanguage();
  const [activeType, setActiveType] = useState<"griha_pravesh" | "vahan">(initialTab);
  const [viewMode, setViewMode] = useState<"calendar" | "checker">("calendar");

  // Dynamic Checker state
  const [customCheckDate, setCustomCheckDate] = useState<string>(() => {
    const now = new Date();
    return now.toISOString().split("T")[0];
  });

  const customEvaluation: MuhuratEvaluationResult = useMemo(() => {
    const parts = customCheckDate.split("-").map(Number);
    const d = parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date();
    return activeType === "griha_pravesh"
      ? evaluateDynamicGrihaMuhurat(d)
      : evaluateDynamicVahanMuhurat(d);
  }, [customCheckDate, activeType]);

  if (!isOpen) return null;

  const items = GRIHA_VAHAN_MUHURATS_2026.filter((item) => item.type === activeType);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/40 rounded-3xl max-w-2xl w-full p-5 sm:p-6 text-slate-100 shadow-2xl relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              {activeType === "griha_pravesh" ? <Home className="w-5 h-5" /> : <Car className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-lg text-white">
                  {activeType === "griha_pravesh"
                    ? t("Griha Pravesh Muhurat (गृह प्रवेश)", "गृह प्रवेश मुहूर्त")
                    : t("Vehicle Purchase Muhurat (वाहन खरीद)", "वाहन खरीद मुहूर्त")}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase font-mono font-bold">
                  {t("Dynamic Vedic", "लाइफटाइम वैदिक")}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {activeType === "griha_pravesh"
                  ? t("Auspicious dates and hours for new home warming", "नए घर में प्रवेश की शुभ तिथि, नक्षत्र व समय")
                  : t("Auspicious dates and timings for purchasing cars & two-wheelers", "कार, बाइक या नए वाहन की खरीद व डिलीवरी का शुभ समय")}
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

        {/* Primary Type Switcher: Griha Pravesh vs Vahan */}
        <div className="flex items-center gap-2 py-2.5 border-b border-white/5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveType("griha_pravesh")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeType === "griha_pravesh"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            <Home size={14} />
            <span>{t("Griha Pravesh (House Entry)", "गृह प्रवेश")}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveType("vahan")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeType === "vahan"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            <Car size={14} />
            <span>{t("Vahan Kharid (Vehicle Purchase)", "वाहन खरीद")}</span>
          </button>
        </div>

        {/* Secondary View Switcher: Curated Calendar vs Custom Checker */}
        <div className="flex items-center gap-2 py-2 border-b border-white/5 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
              viewMode === "calendar"
                ? "bg-white/15 text-white font-bold border border-white/20"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {t("Curated Shubh Dates (शुभ मुहूर्त सूची)", "शुभ मुहूर्त सूची")}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("checker")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
              viewMode === "checker"
                ? "bg-white/15 text-white font-bold border border-white/20"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {t("Check Any Custom Date (तारीख जांचें)", "किसी भी तारीख का मुहूर्त जांचें")}
          </button>
        </div>

        {/* TAB 1: CURATED LIST */}
        {viewMode === "calendar" && (
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 py-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/20 hover:border-amber-500/40 transition-all space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-base text-amber-300">
                      {item.dateStr}
                    </span>
                    <span className="text-xs text-slate-400">
                      ({isHi ? item.dayHi : item.dayEn})
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                    <Clock size={12} />
                    <span>{isHi ? item.timeWindowHi : item.timeWindowEn}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-500 block text-[10px]">{t("Tithi", "तिथि")}</span>
                    <span className="text-slate-200 font-semibold">{isHi ? item.tithiHi : item.tithiEn}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">{t("Nakshatra", "नक्षत्र")}</span>
                    <span className="text-amber-300 font-semibold">{isHi ? item.nakshatraHi : item.nakshatraEn}</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/15 text-xs text-slate-300 leading-relaxed">
                  <strong className="text-amber-400">{t("Vedic Guidance:", "शुभ परामर्श:")}</strong>{" "}
                  {isHi ? item.guidanceHi : item.guidanceEn}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: DYNAMIC CHECKER */}
        {viewMode === "checker" && (
          <div className="flex-1 overflow-y-auto space-y-4 py-2 pr-1">
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 space-y-2.5">
              <label className="text-xs font-semibold text-slate-300 block">
                {activeType === "griha_pravesh"
                  ? t("Select Any Proposed House Entry Date:", "गृह प्रवेश हेतु प्रस्तावित कोई भी तारीख चुनें:")
                  : t("Select Any Proposed Vehicle Purchase Date:", "वाहन खरीद हेतु प्रस्तावित कोई भी तारीख चुनें:")}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={customCheckDate}
                  onChange={(e) => setCustomCheckDate(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </div>

            {/* Verdict Display */}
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
                  {t("Vedic Guidance & Shastric Factors:", "शास्त्रसम्मत परामर्श व नियम:")}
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
                  <span className="font-bold">{t("Recommended Auspicious Window:", "शुभ मुहूर्त समय:")}</span>
                  <span className="font-mono font-bold">{isHi ? customEvaluation.shubhWindowHi : customEvaluation.shubhWindowEn}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 shrink-0 text-center">
          <p className="text-[10px] text-slate-400">
            {t("Calculated according to classical Muhurat Ganapati & Brihat Samhita principles.", "मुहूर्त गणपति एवं वृहत्संहिता के प्रामाणिक सूत्रों पर आधारित।")}
          </p>
        </div>
      </div>
    </div>
  );
};
