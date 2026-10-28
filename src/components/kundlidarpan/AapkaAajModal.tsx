"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Star,
  Sparkles,
  Moon,
  Sun,
  ShieldCheck,
  Calendar,
  Clock,
  Compass,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import type { UserProfile } from "../../types";
import {
  evaluatePersonalizedAapkaAaj,
  calculateDailyAstronomySnapshot,
  type PersonalizedAapkaAajResult,
} from "../../lib/vedicEngine/dynamicMuhuratEngine";
import {
  calculatePlanetaryPositions,
  calculateJulianDay,
  calculateLahiriAyanamsha,
  mapLongitudeToJyotish,
  NAKSHATRAS,
  RASHIS,
} from "../../lib/vedicEngine/calculationEngine";

interface AapkaAajModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onOpenOnboarding?: () => void;
}

const RASHIS_HI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
const NAKSHATRAS_HI = [
  "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा",
  "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वाफाल्गुनी", "उत्तराफाल्गुनी",
  "हस्त", "चित्रा", "स्वाति", "विशाखा", "अनुराधा", "ज्येष्ठा",
  "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा",
  "पूर्वाभाद्रपद", "उत्तराभाद्रपद", "रेवती"
];

export const AapkaAajModal: React.FC<AapkaAajModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onOpenOnboarding,
}) => {
  const { t, isHi } = useLanguage();

  // Target date offset (0 = today, 1 = tomorrow, or custom)
  const [selectedDateOption, setSelectedDateOption] = useState<"today" | "tomorrow" | "custom">("today");
  const [customDateStr, setCustomDateStr] = useState<string>(() => {
    const now = new Date();
    return now.toISOString().split("T")[0];
  });

  // Calculate actual Target Date
  const targetDate = useMemo(() => {
    if (selectedDateOption === "tomorrow") {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      return d;
    }
    if (selectedDateOption === "custom" && customDateStr) {
      const parts = customDateStr.split("-").map(Number);
      if (parts.length === 3) {
        return new Date(parts[0], parts[1] - 1, parts[2]);
      }
    }
    return new Date();
  }, [selectedDateOption, customDateStr]);

  // Derive native Moon position from profile birth details if set
  const profileDerivedMoon = useMemo(() => {
    if (userProfile?.birthDate) {
      const parts = userProfile.birthDate.split("-").map(Number);
      if (parts.length === 3) {
        let hour = 12;
        let minute = 0;
        if (userProfile.birthTime) {
          const timeParts = userProfile.birthTime.split(":").map(Number);
          hour = timeParts[0] || 12;
          minute = timeParts[1] || 0;
        }
        let utcH = hour - 5.5 - minute / 60;
        let utcD = parts[2];
        if (utcH < 0) {
          utcH += 24;
          utcD -= 1;
        }
        const jd = calculateJulianDay(parts[0], parts[1], utcD, Math.floor(utcH), Math.round((utcH % 1) * 60));
        const ayanamsa = calculateLahiriAyanamsha(jd);
        const planets = calculatePlanetaryPositions(jd, ayanamsa);
        const moonJ = mapLongitudeToJyotish(planets.Moon.sidereal);
        return {
          nakshatraIdx: moonJ.nakshatraIndex,
          rashiIdx: moonJ.rashiIndex,
        };
      }
    }
    return null;
  }, [userProfile]);

  // Fallback state if user wants to override/manually select their Janma Rashi & Nakshatra
  const [manualNakshatraIdx, setManualNakshatraIdx] = useState<number>(() => {
    return profileDerivedMoon?.nakshatraIdx ?? 3; // Default Rohini
  });
  const [manualRashiIdx, setManualRashiIdx] = useState<number>(() => {
    return profileDerivedMoon?.rashiIdx ?? 1; // Default Taurus (Vrishabha)
  });

  const activeNakshatraIdx = profileDerivedMoon?.nakshatraIdx ?? manualNakshatraIdx;
  const activeRashiIdx = profileDerivedMoon?.rashiIdx ?? manualRashiIdx;

  // True Astronomical Calculation
  const result: PersonalizedAapkaAajResult = useMemo(() => {
    return evaluatePersonalizedAapkaAaj(activeNakshatraIdx, activeRashiIdx, targetDate);
  }, [activeNakshatraIdx, activeRashiIdx, targetDate]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/40 rounded-3xl max-w-xl w-full p-5 sm:p-6 text-slate-100 shadow-2xl relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Star className="w-5 h-5 fill-amber-400/20" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-lg text-white">
                  {t("Your Cosmic Day (आपका आज)", "आपका आज")}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono uppercase font-bold">
                  {t("Dynamic Vedic", "सटीक वैदिक")}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {t("Real-time Tara Bal, Chandra Bal & Panchang alignment", "वास्तविक तारा बल, चंद्र बल एवं आज का गोचर")}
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

        {/* Date Filter Bar */}
        <div className="flex items-center gap-2 py-2.5 border-b border-white/5 shrink-0 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedDateOption("today")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              selectedDateOption === "today"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            {t("Today (आज)", "आज")}
          </button>
          <button
            type="button"
            onClick={() => setSelectedDateOption("tomorrow")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              selectedDateOption === "tomorrow"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            {t("Tomorrow (कल)", "कल")}
          </button>
          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-[11px] text-slate-400 hidden sm:inline">{t("Pick Date:", "तारीख चुनें:")}</span>
            <input
              type="date"
              value={customDateStr}
              onChange={(e) => {
                setCustomDateStr(e.target.value);
                setSelectedDateOption("custom");
              }}
              className="bg-slate-900 border border-white/10 rounded-xl px-2.5 py-1 text-xs text-amber-300 outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto space-y-3.5 py-2.5 pr-1">
          {/* Active Janma Basis Indicator */}
          <div className="p-3 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">{t("Calculated For:", "गणना आधार:")}</span>
              <span className="font-bold text-amber-300">
                {isHi ? NAKSHATRAS_HI[activeNakshatraIdx] : NAKSHATRAS[activeNakshatraIdx].name} ({t("Nakshatra", "नक्षत्र")}) • {isHi ? RASHIS_HI[activeRashiIdx] : RASHIS[activeRashiIdx].name} ({t("Rashi", "राशि")})
              </span>
            </div>
            {!profileDerivedMoon && (
              <div className="flex items-center gap-1.5">
                <select
                  value={manualNakshatraIdx}
                  onChange={(e) => setManualNakshatraIdx(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-0.5 text-[11px] text-white"
                >
                  {NAKSHATRAS.map((nak, idx) => (
                    <option key={nak.name} value={idx}>
                      {isHi ? NAKSHATRAS_HI[idx] : nak.name}
                    </option>
                  ))}
                </select>
                <select
                  value={manualRashiIdx}
                  onChange={(e) => setManualRashiIdx(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-0.5 text-[11px] text-white"
                >
                  {RASHIS.map((ras, idx) => (
                    <option key={ras.name} value={idx}>
                      {isHi ? RASHIS_HI[idx] : ras.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* 1. TARA BAL CARD */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/15 via-slate-900 to-amber-950/25 border border-amber-500/40 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Sparkles size={14} className="text-amber-400" />
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  {t("Tara Bal (तारा बल)", "तारा बल")}
                </span>
              </div>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                  result.taraBal.isAuspicious
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                }`}
              >
                {isHi ? result.taraBal.nameHi : result.taraBal.nameEn} ({isHi ? result.taraBal.qualityHi : result.taraBal.qualityEn})
              </span>
            </div>

            <p className="text-xs text-slate-200 leading-relaxed">
              {isHi ? result.taraBal.guidanceHi : result.taraBal.guidanceEn}
            </p>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-white/5">
              <span>{t("Transit Moon Nakshatra:", "गोचर चंद्रमा नक्षत्र:")} <strong className="text-white">{result.snapshot.moon.nakshatraHi} (चरण {result.snapshot.moon.pada})</strong></span>
              <span className="font-mono text-amber-300 font-bold">{result.taraBal.scorePercentage}% {t("Power", "बल")}</span>
            </div>
          </div>

          {/* 2. CHANDRA BAL CARD */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Moon size={14} className="text-cyan-400" />
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                  {t("Chandra Bal (चंद्र बल एवं गोचर)", "चंद्र बल एवं गोचर")}
                </span>
              </div>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                  result.chandraBal.isAuspicious
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : "bg-rose-500/20 text-rose-300 border-rose-500/40"
                }`}
              >
                {isHi ? result.chandraBal.houseTitleHi : result.chandraBal.houseTitleEn}
              </span>
            </div>

            <p className="text-xs text-slate-200 leading-relaxed">
              {isHi ? result.chandraBal.guidanceHi : result.chandraBal.guidanceEn}
            </p>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-white/5">
              <span>{t("Transit Moon Rashi:", "गोचर चंद्र राशि:")} <strong className="text-white">{result.snapshot.moon.rashiHi}</strong></span>
              <span className="font-mono text-cyan-300 font-bold">{result.chandraBal.scorePercentage}% {t("Harmony", "अनुकूलता")}</span>
            </div>
          </div>

          {/* 3. TODAY'S PANCHANG SNAPSHOT */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="text-slate-400 text-[10px] block">{t("Tithi", "तिथि")}</span>
              <span className="font-bold text-slate-100">{result.snapshot.tithi.nameHi}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="text-slate-400 text-[10px] block">{t("Auspicious Abhijit", "शुभ अभिजीत मुहूर्त")}</span>
              <span className="font-bold text-emerald-400">{result.snapshot.muhurta.abhijit.start} - {result.snapshot.muhurta.abhijit.end}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="text-slate-400 text-[10px] block">{t("Rahu Kaal (Avoid Major Moves)", "राहु काल (बचें)")}</span>
              <span className="font-bold text-rose-400">{result.snapshot.muhurta.rahuKaal.start} - {result.snapshot.muhurta.rahuKaal.end}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="text-slate-400 text-[10px] block">{t("Solar Position", "सूर्य गोचर")}</span>
              <span className="font-bold text-amber-300">{result.snapshot.sun.rashiHi} {result.snapshot.sun.isKharmas ? "(खरमास)" : ""}</span>
            </div>
          </div>

          {/* 4. FAVORABLE ACTIVITIES & REMEDIES */}
          <div className="p-3.5 rounded-2xl bg-amber-950/20 border border-amber-500/20 space-y-2 text-xs">
            <span className="font-bold text-amber-300 block">
              {t("Recommended Activities for the Day:", "आज के लिए शुभ गतिविधियाँ:")}
            </span>
            <ul className="space-y-1 text-slate-300">
              {(isHi ? result.favorableActivitiesHi : result.favorableActivitiesEn).map((act, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>{act}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2 border-t border-amber-500/20 mt-2">
              <span className="font-bold text-orange-400 block mb-0.5">
                {t("Sacred Remedy for Today:", "आज का विशेष उपाय:")}
              </span>
              <p className="text-slate-200 italic">
                {isHi ? result.remedyHi : result.remedyEn}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 shrink-0 flex items-center justify-between gap-3">
          {!profileDerivedMoon && onOpenOnboarding && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenOnboarding();
              }}
              className="text-xs text-amber-400 hover:underline cursor-pointer"
            >
              {t("Save Birth Details for Auto-Sync →", "सटीक कुंडली विवरण सेव करें →")}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer transition-all"
          >
            {t("Close", "बंद करें")}
          </button>
        </div>
      </div>
    </div>
  );
};
