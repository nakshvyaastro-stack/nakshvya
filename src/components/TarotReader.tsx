import { useState } from "react";
import { Sparkles, RotateCcw, Eye, Compass, Moon, Sun, Star } from "lucide-react";
import { useLanguage } from "../lib/languageContext";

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
    planetaryAssociationEn: "Guru (Jupiter) in Sagittarius",
    planetaryAssociationHi: "गुरु बृहस्पति — धनु राशि",
    meaningEn: "Karmic turning points, destiny, unexpected good fortune, and cycles of evolution.",
    meaningHi: "कर्म चक्र में सकारात्मक परिवर्तन, भाग्य का साथ, अप्रत्याशित उन्नति और नए अवसर।",
    adviceEn: "Embrace the shift willingly; what felt stalled is suddenly set into motion.",
    adviceHi: "परिवर्तन का सहर्ष स्वागत करें; रुके हुए कार्य अब तीव्र गति से आगे बढ़ेंगे।",
  },
  {
    nameEn: "The Magician",
    nameHi: "द मैजिशियन (संकल्प शक्ति)",
    arcanaEn: "Major Arcana I",
    arcanaHi: "मेजर अरकाना I",
    symbol: "✨",
    planetaryAssociationEn: "Budh (Mercury) in Gemini",
    planetaryAssociationHi: "बुध देव — मिथुन राशि",
    meaningEn: "Manifestation power, resourcefulness, articulate skill, and inspired creation.",
    meaningHi: "इच्छाशक्ति की सिद्धि, बुद्धि कौशल, वाकपटुता और रचनात्मक ऊर्जा का प्रकटीकरण।",
    adviceEn: "You hold all four elemental tools. Concentrate your will upon a single objective.",
    adviceHi: "आपके पास सभी आवश्यक साधन उपलब्ध हैं। अपनी ऊर्जा को एकाग्र कर लक्ष्य की ओर बढ़ें।",
  },
  {
    nameEn: "The Star",
    nameHi: "द स्टार (दिव्य आशा)",
    arcanaEn: "Major Arcana XVII",
    arcanaHi: "मेजर अरकाना XVII",
    symbol: "⭐",
    planetaryAssociationEn: "Shani (Saturn) in Aquarius",
    planetaryAssociationHi: "शनि देव — कुंभ राशि",
    meaningEn: "Hope, divine renewal, serene healing, and faith after passing through a storm.",
    meaningHi: "आशा की नई किरण, मानसिक शांति, कष्टों का निवारण और ईश्वर में अटूट विश्वास।",
    adviceEn: "Pour your heart out with generosity. The universe is recharging your spiritual battery.",
    adviceHi: "मन में सकारात्मक भाव रखें। ईश्वर आपकी प्रार्थनाओं को स्वीकार कर रहे हैं।",
  },
  {
    nameEn: "The Empress",
    nameHi: "द एम्प्रेस (समृद्धि व मातृत्व)",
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

export default function TarotReader() {
  const { t, isHi } = useLanguage();
  const [spreadMode, setSpreadMode] = useState<"one" | "three">("one");
  const [drawnCards, setDrawnCards] = useState<TarotCard[]>([]);
  const [isShuffling, setIsShuffling] = useState(false);

  const drawCards = () => {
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
      <div className="bg-[#0b101d] border border-amber-500/20 rounded-2xl p-5 sm:p-6 text-center max-w-xl mx-auto shadow-xl backdrop-blur-md">
        <span className="eyebrow text-amber-400 font-semibold uppercase tracking-wider text-xs">
          {t("Astro-Tarot Divination", "वैदिक टैरो मार्गदर्शन")}
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-100 mt-1">
          {t("Draw Your Destiny Cards", "अपने भाग्य का टैरो कार्ड चुनें")}
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
          {t(
            "Align your consciousness with celestial energies. Pick a spread to unveil cosmic guidance.",
            "ब्रह्मांडीय ऊर्जा से जुड़ें और अपने जीवन व भविष्य के मार्गदर्शन हेतु कार्ड निकालें।"
          )}
        </p>

        {/* Spread Selector */}
        <div className="mt-5 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSpreadMode("one");
              setDrawnCards([]);
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              spreadMode === "one"
                ? "bg-amber-500/20 border-amber-400 text-amber-300 font-bold shadow-md shadow-amber-500/10"
                : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-amber-500/40"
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
                ? "bg-amber-500/20 border-amber-400 text-amber-300 font-bold shadow-md shadow-amber-500/10"
                : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-amber-500/40"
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
            disabled={isShuffling}
            className="bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold hover:from-amber-400 hover:to-amber-500 px-6 py-2.5 text-sm inline-flex items-center gap-2 rounded-full shadow-lg shadow-amber-500/20 cursor-pointer transition-all"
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
                className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 flex flex-col justify-between shadow-xl transition-all hover:border-amber-400 hover:scale-[1.01]"
              >
                <div>
                  {spreadMode === "three" && (
                    <span className="eyebrow text-amber-400 block mb-2 text-center text-xs font-semibold uppercase tracking-wider">
                      {spreadLabels[idx]}
                    </span>
                  )}

                  <div className="w-full h-44 rounded-xl bg-slate-950 border border-amber-500/20 flex flex-col items-center justify-center p-4 shadow-inner mb-4">
                    <span className="text-5xl mb-2">{card.symbol}</span>
                    <h3 className="font-display text-lg font-bold text-slate-100 text-center">
                      {isHi ? card.nameHi : card.nameEn}
                    </h3>
                    <span className="text-[10px] text-amber-400/80 font-mono mt-0.5">
                      {isHi ? card.arcanaHi : card.arcanaEn}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="px-2.5 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 font-semibold text-[11px]">
                      {isHi ? card.planetaryAssociationHi : card.planetaryAssociationEn}
                    </div>

                    <p className="text-slate-200 leading-relaxed pt-1">
                      <strong className="text-slate-100">{t("Significance:", "रहस्य व फलादेश:")}</strong>{" "}
                      {isHi ? card.meaningHi : card.meaningEn}
                    </p>

                    <p className="text-slate-300 italic leading-relaxed pt-1">
                      <strong className="text-amber-300 not-italic">{t("Sacred Counsel:", "दिव्य परामर्श:")}</strong>{" "}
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
