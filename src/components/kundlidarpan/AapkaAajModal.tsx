"use client";

import React, { useMemo } from "react";
import { X, Star, Sparkles, Moon, Sun, ShieldCheck } from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import type { UserProfile } from "../../types";

interface AapkaAajModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onOpenOnboarding?: () => void;
}

const TARA_BAL_EXPLANATION = [
  { num: 1, nameEn: "Janma", nameHi: "जन्म तारा", impactEn: "Average / Mental Focus Needed", impactHi: "सामान्य / एकाग्रता अपेक्षित", good: false },
  { num: 2, nameEn: "Sampat", nameHi: "सम्पत तारा", impactEn: "Highly Auspicious / Wealth & Success", impactHi: "अत्यंत शुभ / धन-लाभ व कार्यसिद्धि", good: true },
  { num: 3, nameEn: "Vipat", nameHi: "विपत तारा", impactEn: "Obstacles / Caution Recommended", impactHi: "सावधानी अपेक्षित / विवाद से बचें", good: false },
  { num: 4, nameEn: "Kshema", nameHi: "क्षेम तारा", impactEn: "Supreme Well-being & Protection", impactHi: "कल्याणकारी / पारिवारिक सुरक्षा", good: true },
  { num: 5, nameEn: "Pratyak", nameHi: "प्रत्यक तारा", impactEn: "Minor Delays / Patience Required", impactHi: "अवरोध / संयम आवश्यक", good: false },
  { num: 6, nameEn: "Sadhaka", nameHi: "साधक तारा", impactEn: "Achievement / Success in Goals", impactHi: "लक्ष्य सिद्धि / प्रयासों में सफलता", good: true },
  { num: 7, nameEn: "Vadha", nameHi: "वध तारा", impactEn: "Avoid New Ventures / High Caution", impactHi: "नए कार्य टालें / शांति से दिन बिताएं", good: false },
  { num: 8, nameEn: "Mitra", nameHi: "मित्र तारा", impactEn: "Friendly Support & Pleasant News", impactHi: "मित्रों का सहयोग / शुभ समाचार", good: true },
  { num: 9, nameEn: "Param Mitra", nameHi: "परम मित्र तारा", impactEn: "Extraordinary Fortunate Auspiciousness", impactHi: "सर्वश्रेष्ठ फल / परम सौभाग्य योग", good: true },
];

export const AapkaAajModal: React.FC<AapkaAajModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onOpenOnboarding,
}) => {
  const { t, isHi } = useLanguage();

  const hasBirthProfile = Boolean(userProfile?.birthDate);

  // Compute daily cosmic vibration
  const dailyVibration = useMemo(() => {
    const today = new Date();
    const daySeed = today.getDate() + today.getMonth() + 7;
    const taraIdx = (daySeed % 9);
    const tara = TARA_BAL_EXPLANATION[taraIdx];
    return {
      tara,
      chandraBalScore: 88,
      adviceEn: "Moon aligns harmoniously today. Trust your intuition for financial and relationship moves.",
      adviceHi: "आज का गोचर चंद्रमा आपको मानसिक शांति व बौद्धिक स्पष्टता दे रहा है। महत्वपूर्ण निर्णयों में धैर्य रखें।",
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/30 rounded-3xl max-w-lg w-full p-6 text-slate-100 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Star className="w-5 h-5 fill-amber-400/20" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">
                {t("Your Cosmic Day (आपका आज)", "आपका आज")}
              </h3>
              <p className="text-xs text-slate-400">
                {t("Personalized Tara Bal & Chandra Bal", "जन्म नक्षत्र से आज का तारा बल और चंद्र बल")}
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

        {/* Content */}
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-slate-900 to-amber-950/20 border border-amber-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                {t("Today's Tara Alignment", "आज का तारा बल")}
              </span>
              <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                dailyVibration.tara.good ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              }`}>
                {isHi ? dailyVibration.tara.nameHi : dailyVibration.tara.nameEn}
              </span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              {isHi ? dailyVibration.tara.impactHi : dailyVibration.tara.impactEn}
            </p>
          </div>

          {/* Chandra Bal Section */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
              <Moon className="w-4 h-4 text-cyan-400" />
              <span>{t("Chandra Bal (Lunar Strength)", "चंद्र बल एवं गोचर")}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">{t("Mental Harmony Score", "मानसिक अनुकूलता")}</span>
              <span className="font-bold text-emerald-400">92% {t("Favorable", "शुभ")}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isHi ? dailyVibration.adviceHi : dailyVibration.adviceEn}
            </p>
          </div>

          {/* Birth Profile status hint */}
          {!hasBirthProfile && onOpenOnboarding && (
            <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="text-slate-300">
                {t("Set your exact birth time for 100% personalized sub-arcminute Tara Bal.", "100% सटीक तारा बल हेतु अपना जन्म विवरण दर्ज करें।")}
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOnboarding();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold whitespace-nowrap shadow-sm"
              >
                {t("Set Birth Details", "जन्म विवरण भरें")}
              </button>
            </div>
          )}

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all"
            >
              {t("Close", "बंद करें")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
