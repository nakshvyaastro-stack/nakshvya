"use client";

import React, { useState, useMemo } from "react";
import { X, Hash, Sparkles, Calendar, Award, Compass, Shield, User, CheckCircle2 } from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import { calculateNumerology, type NumerologyReport } from "../../data/muhuratData";
import { calculateNamank } from "../../lib/vedicEngine/dynamicMuhuratEngine";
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
  const [nameInput, setNameInput] = useState<string>(userProfile?.displayName || "");

  const report: NumerologyReport = useMemo(() => {
    return calculateNumerology(Number(day) || 1, Number(month) || 1, Number(year) || 2000);
  }, [day, month, year]);

  const namankNumber: number = useMemo(() => {
    return calculateNamank(nameInput || "Astroguru");
  }, [nameInput]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/40 rounded-3xl max-w-xl w-full p-5 sm:p-6 text-slate-100 shadow-2xl relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-lg">
              #
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-lg text-white">
                  {t("Ank Jyotish (अंक ज्योतिष)", "अंक ज्योतिष (न्यूमेरोलॉजी)")}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase font-mono font-bold">
                  {t("Chaldean & Vedic", "कीरो एवं वैदिक")}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {t("Mulank, Bhagyank, Namank, lucky numbers & colors", "मूलांक, भाग्यांक, नामांक, शुभ अंक, दिन और रत्न")}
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

        {/* Inputs */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 my-2.5 shrink-0 space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <span className="text-xs font-semibold text-slate-300 block mb-1">
                {t("Date of Birth:", "जन्म तिथि:")}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                <select
                  value={day}
                  onChange={(e) => setDay(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-white"
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <select
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-white"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-white"
                >
                  {Array.from({ length: 80 }, (_, i) => 2026 - i).map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-300 block mb-1">
                {t("Your Name for Namank (नामांक हेतु नाम):", "नामांक हेतु अपना नाम दर्ज करें:")}
              </span>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={t("e.g. Sarthak Sharma", "उदा. सार्थक शर्मा")}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 py-1">
          {/* Trio Metrics: Mulank, Bhagyank, Namank */}
          <div className="grid grid-cols-3 gap-2 text-center">
            {/* Mulank */}
            <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500/20 to-slate-900 border border-amber-500/30">
              <span className="text-[10px] text-amber-300 font-bold uppercase tracking-wider block">
                {t("Mulank (मूलांक)", "मूलांक")}
              </span>
              <span className="font-display font-black text-4xl text-white my-1 block">
                {report.mulank}
              </span>
              <span className="text-[10px] text-slate-400 block">{t("Birth Day Sum", "जन्म दिन का योग")}</span>
            </div>

            {/* Bhagyank */}
            <div className="p-3 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-slate-900 border border-cyan-500/30">
              <span className="text-[10px] text-cyan-300 font-bold uppercase tracking-wider block">
                {t("Bhagyank (भाग्यांक)", "भाग्यांक")}
              </span>
              <span className="font-display font-black text-4xl text-white my-1 block">
                {report.bhagyank}
              </span>
              <span className="text-[10px] text-slate-400 block">{t("Full DOB Sum", "पूर्ण तिथि का योग")}</span>
            </div>

            {/* Namank */}
            <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-500/20 to-slate-900 border border-purple-500/30">
              <span className="text-[10px] text-purple-300 font-bold uppercase tracking-wider block">
                {t("Namank (नामांक)", "नामांक")}
              </span>
              <span className="font-display font-black text-4xl text-white my-1 block">
                {namankNumber}
              </span>
              <span className="text-[10px] text-slate-400 block">{t("Chaldean Sum", "नाम का अंक")}</span>
            </div>
          </div>

          {/* Ruling Planet & Traits */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs border-b border-white/5 pb-2">
              <span className="text-slate-400">{t("Ruling Planetary Lord:", "मूलांक स्वामी ग्रह:")}</span>
              <span className="font-bold text-amber-400 text-sm">
                {isHi ? report.rulingPlanetHi : report.rulingPlanetEn}
              </span>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-300 block mb-0.5">
                {t("Personality Characteristics:", "व्यक्तित्व लक्षण:")}
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isHi ? report.personalityTraitsHi : report.personalityTraitsEn}
              </p>
            </div>

            <div className="pt-1">
              <span className="text-xs font-semibold text-slate-300 block mb-0.5">
                {t("Destiny & Career Strengths:", "भाग्य एवं अनुकूल कार्यक्षेत्र:")}
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isHi ? report.destinyPathHi : report.destinyPathEn}
              </p>
            </div>
          </div>

          {/* Lucky Constants Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="text-slate-400 text-[10px] block">{t("Friendly Numbers", "शुभ / मित्र अंक")}</span>
              <span className="font-bold text-emerald-400 text-sm">{report.luckyNumbers.join(", ")}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="text-slate-400 text-[10px] block">{t("Cautious Numbers", "शत्रु / सावधान अंक")}</span>
              <span className="font-bold text-rose-400 text-sm">{report.unfriendlyNumbers.join(", ")}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="text-slate-400 text-[10px] block">{t("Lucky Days", "शुभ दिन")}</span>
              <span className="font-bold text-white">{isHi ? report.luckyDaysHi.join(", ") : report.luckyDaysEn.join(", ")}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="text-slate-400 text-[10px] block">{t("Lucky Colors", "शुभ रंग")}</span>
              <span className="font-bold text-amber-300">{isHi ? report.luckyColorsHi.join(", ") : report.luckyColorsEn.join(", ")}</span>
            </div>
          </div>

          {/* Gemstone */}
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs">
            <span className="text-slate-300 font-semibold">{t("Beneficial Gemstone (शुभ रत्न):", "अनुकूल शुभ रत्न:")}</span>
            <span className="font-bold text-amber-300">{isHi ? report.luckyGemstoneHi : report.luckyGemstoneEn}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 shrink-0 text-center">
          <p className="text-[10px] text-slate-400">
            {t("Calculated strictly using classical Pythagorean and Cheiro Chaldean Ank Vidya standards.", "कीरो चालडियन एवं प्राचीन भारतीय अंक शास्त्र के प्रामाणिक सूत्रों पर आधारित।")}
          </p>
        </div>
      </div>
    </div>
  );
};
