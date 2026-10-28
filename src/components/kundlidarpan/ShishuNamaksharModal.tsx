"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  User,
  Sparkles,
  Moon,
  Compass,
  Star,
  Calendar,
  Clock,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import { NAKSHATRA_NAMAKSHAR_DATA, type NakshatraNamaksharItem } from "../../data/muhuratData";
import {
  calculatePlanetaryPositions,
  calculateJulianDay,
  calculateLahiriAyanamsha,
  mapLongitudeToJyotish,
} from "../../lib/vedicEngine/calculationEngine";

interface ShishuNamaksharModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShishuNamaksharModal: React.FC<ShishuNamaksharModalProps> = ({ isOpen, onClose }) => {
  const { t, isHi } = useLanguage();
  const [activeTab, setActiveTab] = useState<"calculator" | "manual">("calculator");

  // Baby DOB Inputs
  const [bDay, setBDay] = useState<number>(() => new Date().getDate());
  const [bMonth, setBMonth] = useState<number>(() => new Date().getMonth() + 1);
  const [bYear, setBYear] = useState<number>(() => new Date().getFullYear());
  const [bTime, setBTime] = useState<string>("10:30");

  // Manual selectors fallback
  const [selectedNakshatraId, setSelectedNakshatraId] = useState<number>(1);
  const [selectedPada, setSelectedPada] = useState<number>(1);

  // Calculate Baby's exact Nakshatra & Pada from Date & Time of Birth
  const calculatedBabyBirth = useMemo(() => {
    const [hStr, mStr] = bTime.split(":");
    const hour = parseInt(hStr, 10) || 12;
    const minute = parseInt(mStr, 10) || 0;

    let utcH = hour - 5.5 - minute / 60;
    let utcD = bDay;
    if (utcH < 0) {
      utcH += 24;
      utcD -= 1;
    }

    const jd = calculateJulianDay(bYear, bMonth, utcD, Math.floor(utcH), Math.round((utcH % 1) * 60));
    const ayanamsa = calculateLahiriAyanamsha(jd);
    const planets = calculatePlanetaryPositions(jd, ayanamsa);
    const moonJ = mapLongitudeToJyotish(planets.Moon.sidereal);

    return {
      nakshatraId: moonJ.nakshatraIndex + 1, // 1-indexed to match NAKSHATRA_NAMAKSHAR_DATA
      pada: moonJ.pada,
      rashiName: moonJ.rashi,
      nakshatraName: moonJ.nakshatra,
    };
  }, [bDay, bMonth, bYear, bTime]);

  const activeNakId = activeTab === "calculator" ? calculatedBabyBirth.nakshatraId : selectedNakshatraId;
  const activeP = activeTab === "calculator" ? calculatedBabyBirth.pada : selectedPada;

  const currentNakshatra: NakshatraNamaksharItem = useMemo(() => {
    return NAKSHATRA_NAMAKSHAR_DATA.find((n) => n.id === activeNakId) || NAKSHATRA_NAMAKSHAR_DATA[0];
  }, [activeNakId]);

  const currentSyllable = useMemo(() => {
    return currentNakshatra.syllables.find((s) => s.pada === activeP) || currentNakshatra.syllables[0];
  }, [currentNakshatra, activeP]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/40 rounded-3xl max-w-xl w-full p-5 sm:p-6 text-slate-100 shadow-2xl relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-lg text-white">
                  {t("Shishu Namakshar (शिशु नामाक्षर)", "शिशु नामाक्षर")}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase font-mono font-bold">
                  {t("108 Pada Matrix", "108 पाद नामाक्षर")}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {t("Baby's auspicious name first syllable & Nakshatra Charan", "जन्म नक्षत्र के चरण से शिशु के नाम का पहला अक्षर")}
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

        {/* Tab Switcher: DOB Calculator vs Manual Nakshatra */}
        <div className="flex items-center gap-2 py-2.5 border-b border-white/5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("calculator")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "calculator"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            <Calendar size={14} />
            <span>{t("Calculate from Birth Time", "जन्म समय से निकालें")}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("manual")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "manual"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            <Compass size={14} />
            <span>{t("Select Nakshatra Directly", "नक्षत्र अनुसार चुनें")}</span>
          </button>
        </div>

        {/* Input Controls */}
        <div className="shrink-0 my-2">
          {activeTab === "calculator" ? (
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 space-y-2">
              <span className="text-xs font-semibold text-slate-300 block">
                {t("Enter Baby's Birth Details:", "शिशु का जन्म विवरण दर्ज करें:")}
              </span>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="text-[10px] text-slate-500 block mb-1">{t("Day", "दिन")}</label>
                  <select
                    value={bDay}
                    onChange={(e) => setBDay(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-white"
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
                    value={bMonth}
                    onChange={(e) => setBMonth(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-white"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 block mb-1">{t("Year", "वर्ष")}</label>
                  <select
                    value={bYear}
                    onChange={(e) => setBYear(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-white"
                  >
                    {Array.from({ length: 15 }, (_, i) => 2026 - i).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 block mb-1">{t("Time", "समय")}</label>
                  <input
                    type="time"
                    value={bTime}
                    onChange={(e) => setBTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-1 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-slate-900/90 border border-white/10">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  {t("Select Birth Nakshatra:", "जन्म नक्षत्र चुनें:")}
                </label>
                <select
                  value={selectedNakshatraId}
                  onChange={(e) => setSelectedNakshatraId(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-amber-500"
                >
                  {NAKSHATRA_NAMAKSHAR_DATA.map((nak) => (
                    <option key={nak.id} value={nak.id}>
                      {nak.id}. {isHi ? nak.nameHi : nak.nameEn} ({isHi ? nak.rashiHi : nak.rashiEn})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  {t("Select Charan / Pada (चरण):", "चरण (पाद) चुनें:")}
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSelectedPada(p)}
                      className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                        selectedPada === p
                          ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                          : "bg-slate-950 text-slate-400 hover:text-white border border-slate-700"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Big Auspicious Letter Card */}
        <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 py-1">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/20 via-slate-900 to-amber-950/30 border border-amber-500/40 text-center relative overflow-hidden">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold mb-2 border border-amber-500/30">
              <Sparkles size={12} />
              <span>{t("Auspicious First Syllable / Letter (शुभ नामाक्षर)", "शुभ नामाक्षर")}</span>
            </div>

            <div className="font-display font-black text-6xl text-amber-300 drop-shadow-[0_0_25px_rgba(245,158,11,0.4)] my-1">
              {isHi ? currentSyllable.charHi : `${currentSyllable.charHi} (${currentSyllable.charEn})`}
            </div>

            <p className="text-xs text-slate-300 mt-1">
              {t("Recommended starting sound for the infant's official and Vedic name", "शिशु के पुकारने एवं राशि नामकरण हेतु सर्वोचित प्रथम ध्वनि")}
            </p>
          </div>

          {/* Nakshatra & Astrological Lineage */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
              <span className="text-slate-500 block text-[10px]">{t("Rashi (Zodiac)", "राशि")}</span>
              <span className="text-white font-bold">{isHi ? currentNakshatra.rashiHi : currentNakshatra.rashiEn}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
              <span className="text-slate-500 block text-[10px]">{t("Ruling Planet", "नक्षत्र स्वामी")}</span>
              <span className="text-amber-300 font-bold">{isHi ? currentNakshatra.rulingPlanetHi : currentNakshatra.rulingPlanetEn}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
              <span className="text-slate-500 block text-[10px]">{t("Charan / Pada", "पाद (चरण)")}</span>
              <span className="text-emerald-400 font-bold">{t("Pada", "चरण")} {activeP}</span>
            </div>
          </div>

          {/* Modern & Vedic Name Suggestions */}
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
            <span className="text-xs font-bold text-amber-300 block">
              {t("Vedic & Modern Baby Name Ideas:", "सुझाए गए शुभ नाम विचार:")}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(isHi ? currentSyllable.sampleNamesHi : currentSyllable.sampleNamesEn).map((nm, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs font-semibold"
                >
                  ✨ {nm}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 shrink-0 text-center">
          <p className="text-[10px] text-slate-400">
            {t("Calculated strictly according to Jyotish Shastra Nakshatra Pada Charan Vidhi.", "शास्त्रसम्मत 108 नक्षत्र पाद नामाक्षर पद्धति पर आधारित।")}
          </p>
        </div>
      </div>
    </div>
  );
};
