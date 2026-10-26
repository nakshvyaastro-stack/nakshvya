"use client";

import React, { useState } from "react";
import { X, HeartHandshake, Calendar, Clock, Sparkles } from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import { VIVAH_MUHURATS_2026, type VivahMuhuratItem } from "../../data/muhuratData";

interface VivahMuhuratModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MONTH_FILTER_TABS = [
  { num: 0, en: "All 2026", hi: "सभी 2026" },
  { num: 1, en: "Jan", hi: "जनवरी" },
  { num: 2, en: "Feb", hi: "फ़रवरी" },
  { num: 3, en: "Mar", hi: "मार्च" },
  { num: 4, en: "Apr", hi: "अप्रैल" },
  { num: 5, en: "May", hi: "मई" },
  { num: 6, en: "Jun", hi: "जून" },
  { num: 11, en: "Nov", hi: "नवंबर" },
  { num: 12, en: "Dec", hi: "दिसंबर" },
];

export const VivahMuhuratModal: React.FC<VivahMuhuratModalProps> = ({ isOpen, onClose }) => {
  const { t, isHi } = useLanguage();
  const [selectedMonth, setSelectedMonth] = useState<number>(0);

  if (!isOpen) return null;

  const filteredMuhurats = selectedMonth === 0
    ? VIVAH_MUHURATS_2026
    : VIVAH_MUHURATS_2026.filter((m) => m.month === selectedMonth);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/30 rounded-3xl max-w-2xl w-full p-5 sm:p-6 text-slate-100 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              💍
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">
                {t("Vivah Muhurat 2026 (विवाह मुहूर्त)", "विवाह मुहूर्त 2026")}
              </h3>
              <p className="text-xs text-slate-400">
                {t("Auspicious wedding dates with tithi, nakshatra & astrological reasoning", "विवाह की शुभ तिथियाँ, हर दिन का कारण सहित")}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Month Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-3 no-scrollbar shrink-0">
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
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 py-2">
          {filteredMuhurats.map((m) => (
            <div
              key={m.id}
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
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 pt-3 mt-2 flex items-center justify-between text-xs text-slate-400 shrink-0">
          <span>{t("Verified via Lahiri Ephemeris & Shuddha Muhurat Shastra", "शुद्ध मुहूर्त शास्त्र एवं लाहिड़ी पंचांग सम्मत")}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold"
          >
            {t("Close", "बंद करें")}
          </button>
        </div>
      </div>
    </div>
  );
};
