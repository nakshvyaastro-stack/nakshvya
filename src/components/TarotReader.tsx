import { useState } from "react";
import { Sparkles, RotateCcw, Eye, Compass, Moon, Sun, Star, Lock, AlertCircle } from "lucide-react";
import { useLanguage } from "../lib/languageContext";
import type { UserProfile } from "../types";
import {
  evaluateFeatureAccess,
  recordUserGeneration,
  getFeatureRuleSync,
  getUserGenerationCount,
} from "../lib/featurePricingStore";

interface TarotCard {
  nameEn: string;
  nameHi: string;
  arcanaEn: string;
  arcanaHi: string;
  symbol: string;
  planetaryAssociationEn: string;
  planetaryAssociationHi: string;
  meaningEn: string;
  meaningHi: string;
  adviceEn: string;
  adviceHi: string;
}

const TAROT_DECK: TarotCard[] = [
  {
    nameEn: "The Sun",
    nameHi: "द सन (सूर्य देव)",
    arcanaEn: "Major Arcana XIX",
    arcanaHi: "मेजर अरकाना XIX",
    symbol: "☀️",
    planetaryAssociationEn: "Surya (Sun) in Leo",
    planetaryAssociationHi: "सूर्य देव — सिंह राशि",
    meaningEn: "Radiance, vitality, triumph, clarity, and joyous breakthroughs in personal endeavors.",
    meaningHi: "तेज, आत्मबल, सफलता, स्पष्टता और व्यक्तिगत प्रयासों में शानदार विजय।",
    adviceEn: "Step out into the light without hesitation; your authenticity dispels all doubts.",
    adviceHi: "बिना किसी संकोच के आगे बढ़ें; आपका आत्मविश्वास और सत्य सभी शंकाओं को दूर करेगा।",
  },
  {
    nameEn: "The High Priestess",
    nameHi: "द हाई प्रीस्टेस (ज्ञान व अंतर्ज्ञान)",
    arcanaEn: "Major Arcana II",
    arcanaHi: "मेजर अरकाना II",
    symbol: "🌙",
    planetaryAssociationEn: "Chandra (Moon) in Cancer",
    planetaryAssociationHi: "चंद्रमा देव — कर्क राशि",
    meaningEn: "Intuition, sacred secrets, spiritual stillness, and subconscious revelations.",
    meaningHi: "गूढ़ अंतर्ज्ञान, आध्यात्मिक शांति, दैवीय रहस्य और आंतरिक चेतना का जागरण।",
    adviceEn: "Listen to the quiet voice within before making commitments. The answers are already known to you.",
    adviceHi: "कोई भी निर्णय लेने से पूर्व अपनी अंतरात्मा की आवाज सुनें। उत्तर आपके भीतर ही विद्यमान है।",
  },
  {
    nameEn: "The Wheel of Fortune",
    nameHi: "द व्हील ऑफ फॉर्च्यून (भाग्य चक्र)",
    arcanaEn: "Major Arcana X",
    arcanaHi: "मेजर अरकाना X",
    symbol: "☸️",
    planetaryAssociationEn: "Brihaspati (Jupiter) in Sagittarius",
    planetaryAssociationHi: "देवगुरु बृहस्पति — धनु राशि",
    meaningEn: "Karmic turning points, destiny's pivot, cyclic evolution, and fortuitous elevation.",
    meaningHi: "कर्म चक्र का परिवर्तन, भाग्य का साथ, जीवन में नया मोड़ और अप्रत्याशित सफलता।",
    adviceEn: "Accept destiny's ebb and flow with calm equanimity. When fortune smiles, act decisively.",
    adviceHi: "समय के बदलाव को सहजता से स्वीकारें; जब शुभ अवसर आए, पूरे विश्वास से आगे बढ़ें।",
  },
  {
    nameEn: "The Magician",
    nameHi: "द मैजिशियन (सामर्थ्य व संकल्प)",
    arcanaEn: "Major Arcana I",
    arcanaHi: "मेजर अरकाना I",
    symbol: "✨",
    planetaryAssociationEn: "Budha (Mercury) in Gemini",
    planetaryAssociationHi: "बुध देव — मिथुन राशि",
    meaningEn: "Mastery of elemental skills, focused intention, inventive genius, and manifest reality.",
    meaningHi: "कौशल, दृढ़ संकल्प, बौद्धिक कुशलता और विचारों को वास्तविकता में बदलने की शक्ति।",
    adviceEn: "All the instruments you require are already at your command. Concentrate your will.",
    adviceHi: "लक्ष्य प्राप्ति के सारे साधन आपके पास हैं; अपनी एकाग्रता और सामर्थ्य पर विश्वास रखें।",
  },
  {
    nameEn: "The Star",
    nameHi: "द स्टार (आशा व मार्गदर्शन)",
    arcanaEn: "Major Arcana XVII",
    arcanaHi: "मेजर अरकाना XVII",
    symbol: "🌟",
    planetaryAssociationEn: "Shani (Saturn) & Rahu in Aquarius",
    planetaryAssociationHi: "शनि व राहु — कुंभ राशि",
    meaningEn: "Restored hope, serene inspiration, celestial blessing, and healing after stormy trials.",
    meaningHi: "आशा की नई किरण, मानसिक शांति, ईश्वरीय अनुकंपा और कठिनाइयों के बाद सुखद समय।",
    adviceEn: "Keep unwavering faith in the universe's design; your path is quietly blessed.",
    adviceHi: "ईश्वर और समय पर पूर्ण विश्वास रखें; आपका भविष्य सुरक्षित और उज्ज्वल है।",
  },
  {
    nameEn: "The Hermit",
    nameHi: "द हरमिट (आत्मचिंतन व एकांत)",
    arcanaEn: "Major Arcana IX",
    arcanaHi: "मेजर अरकाना IX",
    symbol: "🕯️",
    planetaryAssociationEn: "Budha (Mercury) in Virgo",
    planetaryAssociationHi: "बुध देव — कन्या राशि",
    meaningEn: "Introspective wisdom, solitary quest for truth, inner lamp of guidance, and measured counsel.",
    meaningHi: "गहन आत्मचिंतन, सत्य की खोज, एकांत में विचार और विवेकपूर्ण मार्ग की पहचान।",
    adviceEn: "Withdraw temporarily from noise to hear your inner voice; truth resides within quiet depths.",
    adviceHi: "बाहरी कोलाहल से दूर रहकर अपनी आत्मा की सुनें; सही दिशा आपको अपने विवेक से ही मिलेगी।",
  },
  {
    nameEn: "The Empress",
    nameHi: "द एम्प्रेस (समृद्धि व सृजन)",
    arcanaEn: "Major Arcana III",
    arcanaHi: "मेजर अरकाना III",
    symbol: "🌸",
    planetaryAssociationEn: "Shukra (Venus) in Taurus",
    planetaryAssociationHi: "शुक्र देव — वृषभ राशि",
    meaningEn: "Fertility, creative abundance, sensory delights, and nurturing growth.",
    meaningHi: "धन-समृद्धि, पारिवारिक सुख, रचनात्मकता और प्रेम का विस्तार।",
    adviceEn: "Cultivate beauty around your home and workspace; allow ideas to ripen naturally.",
    adviceHi: "अपने वातावरण को सुंदर और सकारात्मक बनाएं; विचारों को स्वाभाविक रूप से फलने-फूलने दें।",
  },
  {
    nameEn: "The Chariot",
    nameHi: "द चैरियट (विजय रथ)",
    arcanaEn: "Major Arcana VII",
    arcanaHi: "मेजर अरकाना VII",
    symbol: "🛡️",
    planetaryAssociationEn: "Mangal (Mars) & Chandra in Cancer",
    planetaryAssociationHi: "मंगल व चंद्रमा — कर्क राशि",
    meaningEn: "Determination, conquest of conflicting impulses, momentum, and purposeful triumph.",
    meaningHi: "दृढ़ संकल्प, चुनौतियों पर विजय, निरंतर गतिशीलता और सुनियोजित सफलता।",
    adviceEn: "Harness opposing forces with disciplined reins. Victory belongs to the focused mind.",
    adviceHi: "अनुशासन और धैर्य से परिस्थितियों को नियंत्रित करें। विजय निश्चित रूप से आपकी होगी।",
  },
  {
    nameEn: "Strength",
    nameHi: "स्ट्रेंथ (धैर्य व आत्मबल)",
    arcanaEn: "Major Arcana VIII",
    arcanaHi: "मेजर अरकाना VIII",
    symbol: "🦁",
    planetaryAssociationEn: "Surya (Sun) in Leo",
    planetaryAssociationHi: "सूर्य देव — सिंह राशि",
    meaningEn: "Compassionate fortitude, gentle patience overcoming raw instinct, moral resilience.",
    meaningHi: "आत्मिक बल, क्षमा, करुणा और विपरीत परिस्थितियों में अडिग रहने का सामर्थ्य।",
    adviceEn: "Win through gentleness and emotional mastery rather than aggression or confrontation.",
    adviceHi: "क्रोध और जल्दबाजी के बजाय शांति और समझदारी से काम लें; यही आपकी सबसे बड़ी शक्ति है।",
  },
];

interface TarotReaderProps {
  userProfile?: UserProfile;
  credits?: number;
  onOpenWallet?: () => void;
  onDeductCredits?: (amount: number, reason: string) => boolean;
}

export default function TarotReader({
  userProfile,
  credits = 100,
  onOpenWallet,
  onDeductCredits,
}: TarotReaderProps) {
  const { t, isHi } = useLanguage();
  const [spreadMode, setSpreadMode] = useState<"one" | "three">("one");
  const [drawnCards, setDrawnCards] = useState<TarotCard[]>([]);
  const [isShuffling, setIsShuffling] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);

  const rule = getFeatureRuleSync("tarot");
  const access = evaluateFeatureAccess("tarot", userProfile?.id, credits);
  const usedCount = getUserGenerationCount("tarot", userProfile?.id);

  const drawCards = () => {
    setAccessError(null);

    // 1. Check feature status
    if (!rule.isEnabled) {
      setAccessError(
        isHi
          ? "यह सेवा वर्तमान में प्रशासनिक रखरखाव के अधीन है।"
          : "This feature is temporarily under maintenance."
      );
      return;
    }

    // 2. Evaluate access
    const check = evaluateFeatureAccess("tarot", userProfile?.id, credits);
    if (!check.allowed) {
      setAccessError(
        isHi
          ? `आपके पास पर्याप्त क्रेडिट नहीं हैं। इसके लिए ${check.cost} क्रेडिट की आवश्यकता है।`
          : check.reason || `Requires ${check.cost} credits.`
      );
      if (onOpenWallet) {
        onOpenWallet();
      }
      return;
    }

    // Deduct credits if paid
    if (!check.isFree && check.cost > 0) {
      if (onDeductCredits) {
        const success = onDeductCredits(check.cost, "Tarot Reading");
        if (!success) {
          setAccessError(
            isHi
              ? "क्रेडिट कटौती में त्रुटि हुई। कृपया वॉलेट रीचार्ज करें।"
              : "Failed to deduct credits. Please recharge your wallet."
          );
          return;
        }
      }
    }

    // Record usage
    recordUserGeneration("tarot", userProfile?.id);

    setIsShuffling(true);
    setDrawnCards([]);

    setTimeout(() => {
      const shuffled = [...TAROT_DECK].sort(() => 0.5 - Math.random());
      const count = spreadMode === "one" ? 1 : 3;
      setDrawnCards(shuffled.slice(0, count));
      setIsShuffling(false);
    }, 700);
  };

  return (
    <div id="tarot-reader-view" className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="card-paper bg-white/95 border border-amber-500/30 rounded-2xl p-5 sm:p-7 text-center max-w-xl mx-auto shadow-xl backdrop-blur-md">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="eyebrow text-amber-700 font-bold uppercase tracking-wider text-xs">
            {t("Astro-Tarot Divination", "वैदिक टैरो मार्गदर्शन")}
          </span>
          {rule.badgeText && (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-300">
              {rule.badgeText}
            </span>
          )}
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1024] mt-1">
          {t("Draw Your Destiny Cards", "अपने भाग्य का टैरो कार्ड चुनें")}
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-[#5A5266] leading-relaxed">
          {t(
            "Align your consciousness with celestial energies. Pick a spread to unveil cosmic guidance.",
            "ब्रह्मांडीय ऊर्जा से जुड़ें और अपने जीवन व भविष्य के मार्गदर्शन हेतु कार्ड निकालें।"
          )}
        </p>

        {/* Dynamic Admin Quota Pill */}
        <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs bg-[#FAF7F2] border border-amber-500/20 text-[#1A1024]">
          {rule.accessMode === "free" ? (
            <span className="text-emerald-700 font-medium">
              🎁 {t("100% Free Forever", "प्रशासन द्वारा 100% निःशुल्क")}
            </span>
          ) : rule.accessMode === "freemium" ? (
            <span>
              {access.remainingFree > 0 ? (
                <span className="text-emerald-700 font-semibold">
                  ✨ {isHi ? `${access.remainingFree} निःशुल्क शेष` : `${access.remainingFree} Free Remaining`}
                </span>
              ) : (
                <span className="text-amber-800 font-medium">
                  💳 {isHi ? `फ्री सीमा पूर्ण (${rule.creditCost} क्रेडिट/रीडिंग)` : `Free quota used (${rule.creditCost} credits/draw)`}
                </span>
              )}
            </span>
          ) : (
            <span className="text-amber-800 font-medium">
              💎 {isHi ? `प्रीमियम सेवा (${rule.creditCost} क्रेडिट)` : `Premium (${rule.creditCost} credits)`}
            </span>
          )}
        </div>

        {accessError && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-left">
              <AlertCircle size={16} className="text-rose-600 shrink-0" />
              <span>{accessError}</span>
            </div>
            {onOpenWallet && (
              <button
                type="button"
                onClick={onOpenWallet}
                className="px-3 py-1 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700 text-[11px] shrink-0"
              >
                {t("Recharge", "रीचार्ज")}
              </button>
            )}
          </div>
        )}

        {/* Spread Selector */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSpreadMode("one");
              setDrawnCards([]);
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              spreadMode === "one"
                ? "bg-amber-500/20 border-amber-500 text-amber-900 font-bold shadow-sm"
                : "bg-[#FAF7F2] border-[#E8DFD0] text-[#5A5266] hover:border-amber-400"
            }`}
          >
            {t("One-Card Insight (Daily Oracle)", "एक कार्ड फलादेश (दैनिक मार्गदर्शन)")}
          </button>

          <button
            type="button"
            onClick={() => {
              setSpreadMode("three");
              setDrawnCards([]);
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              spreadMode === "three"
                ? "bg-amber-500/20 border-amber-500 text-amber-900 font-bold shadow-sm"
                : "bg-[#FAF7F2] border-[#E8DFD0] text-[#5A5266] hover:border-amber-400"
            }`}
          >
            {t("Three-Card Spread (Past • Present • Future)", "तीन कार्ड स्प्रेड (अतीत • वर्तमान • भविष्य)")}
          </button>
        </div>

        {/* Draw Button */}
        <div className="mt-6">
          <button
            id="btn-draw-tarot"
            type="button"
            onClick={drawCards}
            disabled={isShuffling || !rule.isEnabled}
            className="bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold hover:from-amber-400 hover:to-amber-500 px-6 py-2.5 text-sm inline-flex items-center gap-2 rounded-full shadow-lg shadow-amber-500/20 cursor-pointer transition-all disabled:opacity-50"
          >
            <Sparkles size={16} />
            {isShuffling
              ? t("Shuffling Celestial Deck...", "टैरो डेक शफल हो रहा है...")
              : drawnCards.length > 0
              ? t("Shuffle & Redraw", "पुनः शफल कर कार्ड चुनें")
              : t("Draw Cards", "कार्ड निकालें")}
          </button>
        </div>
      </div>

      {/* Drawn Cards Display */}
      {drawnCards.length > 0 && (
        <div
          className={`grid gap-4 sm:gap-6 ${
            spreadMode === "one" ? "max-w-md mx-auto grid-cols-1" : "grid-cols-1 md:grid-cols-3"
          }`}
        >
          {drawnCards.map((card, idx) => {
            const spreadLabels = [
              t("Past Influences", "अतीत का प्रभाव"),
              t("Present Circumstances", "वर्तमान स्थिति"),
              t("Future Outcome", "भविष्य का परिणाम"),
            ];
            return (
              <div
                key={idx}
                className="card-paper bg-white/95 border border-amber-500/30 rounded-2xl p-5 flex flex-col justify-between shadow-lg transition-all hover:border-amber-400 hover:shadow-xl"
              >
                <div>
                  {spreadMode === "three" && (
                    <span className="eyebrow text-amber-800 block mb-2 text-center text-xs font-bold uppercase tracking-wider">
                      {spreadLabels[idx]}
                    </span>
                  )}

                  <div className="w-full h-44 rounded-xl bg-[#FAF7F2] border border-amber-500/20 flex flex-col items-center justify-center p-4 shadow-inner mb-4">
                    <span className="text-5xl mb-2">{card.symbol}</span>
                    <h3 className="font-display text-lg font-bold text-[#1A1024] text-center">
                      {isHi ? card.nameHi : card.nameEn}
                    </h3>
                    <span className="text-[10px] text-amber-800 font-mono mt-0.5">
                      {isHi ? card.arcanaHi : card.arcanaEn}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="px-2.5 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-900 font-semibold text-[11px]">
                      {isHi ? card.planetaryAssociationHi : card.planetaryAssociationEn}
                    </div>

                    <p className="text-[#1A1024] leading-relaxed pt-1">
                      <strong className="text-[#3B0759]">{t("Significance:", "रहस्य व फलादेश:")}</strong>{" "}
                      {isHi ? card.meaningHi : card.meaningEn}
                    </p>

                    <p className="text-[#5A5266] italic leading-relaxed pt-1">
                      <strong className="text-amber-800 not-italic">{t("Sacred Counsel:", "दिव्य परामर्श:")}</strong>{" "}
                      {isHi ? card.adviceHi : card.adviceEn}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
