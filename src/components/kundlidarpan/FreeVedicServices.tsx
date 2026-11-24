"use client";

import React, { useState } from "react";
import {
  Star,
  Moon,
  Sun,
  Calendar,
  Home,
  User,
  Sparkles,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import type { PageRoute, UserProfile } from "../../types";
import { useLanguage } from "../../lib/languageContext";
import { getFeatureRuleSync } from "../../lib/featurePricingStore";
import { AapkaAajModal } from "./AapkaAajModal";
import { VivahMuhuratModal } from "./VivahMuhuratModal";
import { GrihaVahanModal } from "./GrihaVahanModal";
import { NumerologyModal } from "./NumerologyModal";
import { ShishuNamaksharModal } from "./ShishuNamaksharModal";
import { IndividualRashifalModal } from "./IndividualRashifalModal";
import { ZodiacFinderModal } from "../zodiac/ZodiacFinderModal";

interface FreeVedicServicesProps {
  onNavigate: (route: PageRoute) => void;
  userProfile?: UserProfile;
  onOpenOnboarding?: () => void;
}

export const FreeVedicServices: React.FC<FreeVedicServicesProps> = ({
  onNavigate,
  userProfile = {} as UserProfile,
  onOpenOnboarding,
}) => {
  const { t, isHi } = useLanguage();
  const vedicRule = getFeatureRuleSync("vedic_tools");

  // Active Modals state
  const [isAapkaAajOpen, setIsAapkaAajOpen] = useState(false);
  const [isRashifalOpen, setIsRashifalOpen] = useState(false);
  const [isZodiacOpen, setIsZodiacOpen] = useState(false);
  const [isVivahOpen, setIsVivahOpen] = useState(false);
  const [isGrihaVahanOpen, setIsGrihaVahanOpen] = useState(false);
  const [grihaVahanInitialTab, setGrihaVahanInitialTab] = useState<"griha_pravesh" | "vahan">("griha_pravesh");
  const [isNumerologyOpen, setIsNumerologyOpen] = useState(false);
  const [isShishuOpen, setIsShishuOpen] = useState(false);

  const services = [
    {
      id: "find_rashi",
      icon: Moon,
      iconEmoji: null,
      titleEn: "Find Your Rashi",
      titleHi: "अपनी राशि जानें",
      descEn: "Discover your authentic Janma Moon sign and Sun sign by Date of Birth or Name letters.",
      descHi: "जन्मतिथि या अपने नाम के पहले अक्षर से अपनी असली जन्म चंद्र राशि व सूर्य राशि जानें।",
      action: () => setIsZodiacOpen(true),
    },
    {
      id: "aapka_aaj",
      icon: Star,
      iconEmoji: null,
      titleEn: "Your Cosmic Day (Aapka Aaj)",
      titleHi: "आपका आज",
      descEn: "Daily Tara Bal and Chandra Bal calculated from your birth Nakshatra — specifically for you.",
      descHi: "आपके जन्म नक्षत्र से आज का तारा बल और चंद्र बल — सिर्फ़ आपके लिए।",
      action: () => setIsAapkaAajOpen(true),
    },
    {
      id: "aaj_ka_rashifal",
      icon: Moon,
      iconEmoji: null,
      titleEn: "Today's Rashifal",
      titleHi: "आज का राशिफल",
      descEn: "12 signs individual daily horoscope, Chandra-bal, and practical astrological remedies for today.",
      descHi: "12 राशियों का व्यक्तिगत दैनिक राशिफल, करियर, प्रेम, धन व अचूक उपाय।",
      action: () => setIsRashifalOpen(true),
    },
    {
      id: "sampoorna_panchang",
      icon: Sun,
      iconEmoji: null,
      titleEn: "Complete Panchang",
      titleHi: "संपूर्ण पंचांग",
      descEn: "Tithi, Nakshatra, Yoga, Rahu Kaal, Choghadiya and auspicious Muhurats for any selected date.",
      descHi: "किसी भी तारीख़ की तिथि, नक्षत्र, योग, राहु काल, चौघड़िया आदि।",
      action: () => onNavigate({ page: "horoscope", initialTab: "panchang" }),
    },
    {
      id: "vrat_tyohar",
      icon: Calendar,
      iconEmoji: null,
      titleEn: "Vrat & Festival Calendar",
      titleHi: "व्रत-त्योहार कैलेंडर",
      descEn: "All monthly sacred fasts, Ekadashi, Purnima, and festival Puja Muhurats in one place.",
      descHi: "महीने के सभी व्रत और त्योहार एक जगह।",
      action: () => onNavigate({ page: "festivals" }),
    },
    {
      id: "vivah_muhurat",
      icon: null,
      iconEmoji: "💍",
      titleEn: "Vivah Muhurat",
      titleHi: "विवाह मुहूर्त",
      descEn: "Auspicious wedding dates & lifetime dynamic date evaluation engine.",
      descHi: "विवाह की शुभ तिथियाँ एवं किसी भी तारीख की वैदिक जांच।",
      action: () => setIsVivahOpen(true),
    },
    {
      id: "griha_pravesh_vahan",
      icon: Home,
      iconEmoji: null,
      titleEn: "Griha Pravesh & Vehicle",
      titleHi: "गृह प्रवेश व वाहन",
      descEn: "Auspicious dates and hours for new home warming or purchasing new vehicles.",
      descHi: "नए घर में प्रवेश या वाहन खरीद की शुभ तिथि और समय।",
      action: () => {
        setGrihaVahanInitialTab("griha_pravesh");
        setIsGrihaVahanOpen(true);
      },
    },
    {
      id: "ank_jyotish",
      icon: null,
      iconEmoji: "#",
      titleEn: "Numerology (Ank Jyotish)",
      titleHi: "अंक ज्योतिष",
      descEn: "Mulank, Bhagyank, lucky numbers, favorable days, and compatible dates.",
      descHi: "मूलांक, भाग्यांक, शुभ अंक, दिन और तिथियाँ।",
      action: () => setIsNumerologyOpen(true),
    },
    {
      id: "shishu_namakshar",
      icon: User,
      iconEmoji: null,
      titleEn: "Baby Name Initials",
      titleHi: "शिशु नामाक्षर",
      descEn: "First letter of baby's name determined accurately by birth Moon Nakshatra & Charan.",
      descHi: "जन्म नक्षत्र से शिशु के नाम का पहला अक्षर।",
      action: () => setIsShishuOpen(true),
    },
  ];

  return (
    <section className="w-full py-12 px-4 max-w-6xl mx-auto">
      {/* Top Banner inspired directly by kundlidarpan.in */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="text-xs sm:text-sm font-bold tracking-wide text-[#D97706] uppercase">
            {t("Free — No Login Required", "मुफ़्त — लॉगिन की ज़रूरत नहीं")}
          </span>
          {vedicRule.badgeText && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
              {vedicRule.badgeText}
            </span>
          )}
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A1024] tracking-tight mb-3">
          {t("Free Vedic Astrology Services", "मुफ़्त ज्योतिष सेवाएँ")}
        </h2>
        <p className="text-xs sm:text-sm text-[#5A5266] leading-relaxed">
          {t(
            "Daily Panchang, Muhurats, and Calculators — powered by the exact astronomical ephemeris used for Kundli reports.",
            "रोज़ का पंचांग, मुहूर्त और कैलकुलेटर — उसी खगोलीय गणना से जिससे कुंडली रिपोर्ट बनती है।"
          )}
        </p>
      </div>

      {/* 8 Clean Cards Grid (kundlidarpan.in style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {services.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              onClick={() => {
                if (!vedicRule.isEnabled) {
                  alert(
                    isHi
                      ? "यह सेवा वर्तमान में प्रशासनिक रखरखाव के अधीन है।"
                      : "This feature is temporarily under administrative maintenance."
                  );
                  return;
                }
                item.action();
              }}
              className="card-paper p-5 sm:p-6 text-left flex flex-col justify-between group cursor-pointer border border-amber-900/10 hover:border-amber-500/40 hover:shadow-xl hover:shadow-amber-500/10 transition-all rounded-2xl"
            >
              <div>
                {/* Soft warm icon container */}
                <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 mb-4 group-hover:scale-105 group-hover:bg-amber-200 transition-all text-xl font-bold">
                  {Icon ? <Icon className="w-6 h-6 text-amber-400" /> : item.iconEmoji}
                </div>

                {/* Title */}
                <h3 className="font-display font-bold text-base sm:text-lg text-[#1A1024] group-hover:text-[#3B0759] transition-colors mb-2">
                  {isHi ? item.titleHi : item.titleEn}
                </h3>

                {/* Description */}
                <p className="text-xs text-[#5A5266] leading-relaxed">
                  {isHi ? item.descHi : item.descEn}
                </p>
              </div>

              {/* Action Button: "खोलें →" */}
              <div className="mt-5 pt-3 border-t border-amber-900/10 flex items-center gap-1 text-xs font-bold text-[#D97706] group-hover:text-[#B45309]">
                <span>{t("Open →", "खोलें →")}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Modals */}
      <IndividualRashifalModal
        isOpen={isRashifalOpen}
        onClose={() => setIsRashifalOpen(false)}
        onNavigate={onNavigate}
      />

      <AapkaAajModal
        isOpen={isAapkaAajOpen}
        onClose={() => setIsAapkaAajOpen(false)}
        userProfile={userProfile}
        onOpenOnboarding={onOpenOnboarding}
      />

      <VivahMuhuratModal
        isOpen={isVivahOpen}
        onClose={() => setIsVivahOpen(false)}
      />

      <GrihaVahanModal
        isOpen={isGrihaVahanOpen}
        onClose={() => setIsGrihaVahanOpen(false)}
        initialTab={grihaVahanInitialTab}
      />

      <NumerologyModal
        isOpen={isNumerologyOpen}
        onClose={() => setIsNumerologyOpen(false)}
        userProfile={userProfile}
      />

      <ShishuNamaksharModal
        isOpen={isShishuOpen}
        onClose={() => setIsShishuOpen(false)}
      />

      <ZodiacFinderModal
        isOpen={isZodiacOpen}
        onClose={() => setIsZodiacOpen(false)}
      />
    </section>
  );
};
