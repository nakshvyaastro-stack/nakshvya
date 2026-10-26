"use client";

import React, { useState, useMemo } from "react";
import { X, User, Sparkles, Moon, Compass, Star } from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import { NAKSHATRA_NAMAKSHAR_DATA, type NakshatraNamaksharItem } from "../../data/muhuratData";

interface ShishuNamaksharModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShishuNamaksharModal: React.FC<ShishuNamaksharModalProps> = ({ isOpen, onClose }) => {
  const { t, isHi } = useLanguage();
  const [selectedNakshatraId, setSelectedNakshatraId] = useState<number>(1);
  const [selectedPada, setSelectedPada] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const currentNakshatra: NakshatraNamaksharItem = useMemo(() => {
    return NAKSHATRA_NAMAKSHAR_DATA.find((n) => n.id === selectedNakshatraId) || NAKSHATRA_NAMAKSHAR_DATA[0];
  }, [selectedNakshatraId]);

  const currentSyllable = useMemo(() => {
    return currentNakshatra.syllables.find((s) => s.pada === selectedPada) || currentNakshatra.syllables[0];
  }, [currentNakshatra, selectedPada]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/30 rounded-3xl max-w-xl w-full p-5 sm:p-6 text-slate-100 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">
                {t("Shishu Namakshar (शिशु नामाक्षर)", "शिशु नामाक्षर")}
              </h3>
              <p className="text-xs text-slate-400">
                {t("Baby's name first letter from birth Nakshatra & Charan", "जन्म नक्षत्र से शिशु के नाम का पहला अक्षर")}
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

        {/* Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-3 shrink-0">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t("Select Birth Nakshatra:", "जन्म नक्षत्र चुनें:")}
            </label>
            <select
              value={selectedNakshatraId}
              onChange={(e) => setSelectedNakshatraId(Number(e.target.value))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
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
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedPada === p
                      ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                      : "bg-slate-900 text-slate-400 hover:text-white border border-white/10"
                  }`}
                >
                  {t(`Pada ${p}`, `चरण ${p}`)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Big Auspicious Letter Card */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 py-1">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/20 via-slate-900 to-amber-950/30 border border-amber-500/40 text-center relative overflow-hidden">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold mb-3 border border-amber-500/30">
              <Sparkles size={12} />
              <span>{t("Auspicious First Syllable / Letter", "शुभ नामाक्षर")}</span>
            </div>

            <div className="font-display font-black text-6xl sm:text-7xl text-amber-300 drop-shadow-[0_0_25px_rgba(245,158,11,0.4)] my-1">
              {isHi ? currentSyllable.charHi : `${currentSyllable.charHi} (${currentSyllable.charEn})`}
            </div>

            <p className="text-xs text-slate-300 mt-2">
              {t("Recommended starting sound for the infant's official and Vedic name", "शिशु के पुकारने एवं राशि नामकरण हेतु सर्वोचित प्रथम ध्वनि")}
            </p>
          </div>

          {/* Nakshatra Cosmic Details */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
              <span className="text-slate-500 block text-[10px]">{t("Rashi (Zodiac)", "राशि")}</span>
              <span className="text-white font-bold">{isHi ? currentNakshatra.rashiHi : currentNakshatra.rashiEn}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
              <span className="text-slate-500 block text-[10px]">{t("Ruling Lord", "नक्षत्र स्वामी")}</span>
              <span className="text-amber-300 font-bold">{isHi ? currentNakshatra.rulingPlanetHi : currentNakshatra.rulingPlanetEn}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
              <span className="text-slate-500 block text-[10px]">{t("Presiding Deity", "अधिष्ठाता देव")}</span>
              <span className="text-cyan-300 font-bold">{isHi ? currentNakshatra.deityHi : currentNakshatra.deityEn}</span>
            </div>
          </div>

          {/* Sample Names */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 space-y-2">
            <span className="text-xs font-bold text-amber-300 block">
              {t("Popular Vedic Names starting with this sound:", "इस अक्षर से शुरू होने वाले लोकप्रिय सुंदर नाम:")}
            </span>
            <div className="flex flex-wrap gap-2">
              {(isHi ? currentSyllable.sampleNamesHi : currentSyllable.sampleNamesEn).map((name, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs font-semibold"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 pt-3 mt-2 flex items-center justify-between text-xs text-slate-400 shrink-0">
          <span>{t("Verified via Muhurat Chintamani & Parashari Jyotish", "मुहूर्त चिंतामणि एवं पाराशरी ज्योतिष सम्मत")}</span>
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
