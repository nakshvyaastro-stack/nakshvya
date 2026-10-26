"use client";

import React, { useState, useMemo } from "react";
import { X, Hash, Sparkles, Calendar, Award, Compass, Shield } from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import { calculateNumerology, type NumerologyReport } from "../../data/muhuratData";
import type { UserProfile } from "../../types";

interface NumerologyModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile?: UserProfile;
}

export const NumerologyModal: React.FC<NumerologyModalProps> = ({
  isOpen,
  onClose,
  userProfile,
}) => {
  const { t, isHi } = useLanguage();

  // Extract initial values from user profile if available
  const initialDate = useMemo(() => {
    if (userProfile?.birthDate) {
      const parts = userProfile.birthDate.split("-");
      if (parts.length === 3) {
        return {
          day: parseInt(parts[2], 10) || 15,
          month: parseInt(parts[1], 10) || 8,
          year: parseInt(parts[0], 10) || 1995,
        };
      }
    }
    return { day: 15, month: 8, year: 1995 };
  }, [userProfile]);

  const [day, setDay] = useState<number>(initialDate.day);
  const [month, setMonth] = useState<number>(initialDate.month);
  const [year, setYear] = useState<number>(initialDate.year);

  const report: NumerologyReport = useMemo(() => {
    return calculateNumerology(Number(day) || 1, Number(month) || 1, Number(year) || 2000);
  }, [day, month, year]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/30 rounded-3xl max-w-xl w-full p-5 sm:p-6 text-slate-100 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-lg">
              #
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">
                {t("Ank Jyotish (अंक ज्योतिष)", "अंक ज्योतिष (न्यूमेरोलॉजी)")}
              </h3>
              <p className="text-xs text-slate-400">
                {t("Mulank, Bhagyank, lucky numbers, days & colors", "मूलांक, भाग्यांक, शुभ अंक, दिन और तिथियाँ")}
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

        {/* Date of Birth Inputs */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 my-3 shrink-0">
          <span className="text-xs font-semibold text-slate-300 block mb-2">
            {t("Select Date of Birth (जन्म तिथि चुनें):", "जन्म तिथि का चयन करें:")}
          </span>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-slate-500 block mb-1">{t("Day", "दिन")}</label>
              <select
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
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
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
              >
                {[
                  "1 - Jan", "2 - Feb", "3 - Mar", "4 - Apr", "5 - May", "6 - Jun",
                  "7 - Jul", "8 - Aug", "9 - Sep", "10 - Oct", "11 - Nov", "12 - Dec"
                ].map((mName, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {mName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-500 block mb-1">{t("Year", "वर्ष")}</label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
              >
                {Array.from({ length: 90 }, (_, i) => 2026 - i).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results Body */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 py-1">
          {/* Mulank & Bhagyank Big Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/15 via-slate-900 to-amber-950/20 border border-amber-500/40 text-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block mb-1">
                {t("Mulank (Root No.)", "मूलांक")}
              </span>
              <div className="font-display font-extrabold text-4xl text-amber-300">
                {report.mulank}
              </div>
              <span className="text-[11px] text-slate-400 block mt-1">
                {isHi ? report.rulingPlanetHi : report.rulingPlanetEn}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-500/15 via-slate-900 to-cyan-950/20 border border-cyan-500/40 text-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 block mb-1">
                {t("Bhagyank (Destiny No.)", "भाग्यांक")}
              </span>
              <div className="font-display font-extrabold text-4xl text-cyan-300">
                {report.bhagyank}
              </div>
              <span className="text-[11px] text-slate-400 block mt-1">
                {t("Total Life Path Sum", "संपूर्ण जन्म तिथि योग")}
              </span>
            </div>
          </div>

          {/* Personality Traits */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Sparkles size={14} className="text-amber-400" />
              <span>{t("Core Personality & Inherent Talents", "मूल स्वभाव व जन्मजात प्रतिभा")}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isHi ? report.personalityTraitsHi : report.personalityTraitsEn}
            </p>
          </div>

          {/* Destiny & Career */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
              <Compass size={14} className="text-cyan-400" />
              <span>{t("Life Path & Career Destiny", "कर्म पथ एवं सर्वोत्तम करियर क्षेत्र")}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isHi ? report.destinyPathHi : report.destinyPathEn}
            </p>
          </div>

          {/* Lucky Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">{t("Lucky Numbers", "शुभ अंक")}</span>
              <span className="text-amber-300 font-bold text-sm">{report.luckyNumbers.join(", ")}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">{t("Lucky Days", "शुभ दिन")}</span>
              <span className="text-cyan-300 font-bold text-xs truncate block">{isHi ? report.luckyDaysHi.join(", ") : report.luckyDaysEn.join(", ")}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">{t("Lucky Colors", "शुभ रंग")}</span>
              <span className="text-emerald-300 font-bold text-xs truncate block">{isHi ? report.luckyColorsHi.join(", ") : report.luckyColorsEn.join(", ")}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">{t("Gemstone", "शुभ रत्न")}</span>
              <span className="text-purple-300 font-bold text-xs truncate block">{isHi ? report.luckyGemstoneHi : report.luckyGemstoneEn}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 pt-3 mt-2 flex items-center justify-between text-xs text-slate-400 shrink-0">
          <span>{t("Calculated per Cheiro & Vedic Numerology principles", "वैदिक अंक शास्त्र पद्धति सम्मत")}</span>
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
