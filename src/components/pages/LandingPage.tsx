import React, { useEffect, useState } from "react";
import {
  Phone,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Star,
  Compass,
  HeartHandshake,
  HeartCrack,
  Clock,
  ChevronRight,
  Award,
  HelpCircle,
  TrendingUp,
  Download,
  Flame,
  Zap,
  Globe2,
  Calendar,
} from "lucide-react";
import type { Counsellor, PageRoute, UserProfile } from "../../types";
import { SEED_COUNSELLORS } from "../../data/counsellors";
import { updateSEO, injectOrganizationAndWebsiteSchema, injectFaqSchema } from "../../lib/seo";
import { isProfileFullySet } from "../../lib/profileSanitizer";
import { LivePanchangWidget } from "../panchang/LivePanchangWidget";
import { FreeVedicServices } from "../kundlidarpan/FreeVedicServices";
import { useLanguage } from "../../lib/languageContext";
import { getFeatureRuleSync } from "../../lib/featurePricingStore";

interface LandingPageProps {
  onNavigate: (route: PageRoute) => void;
  onStartChat: (counsellor: Counsellor) => void;
  onStartCall: (counsellor: Counsellor) => void;
  userProfile: UserProfile;
  onOpenOnboarding?: () => void;
}

const FAQ_ITEMS_LOCALIZED = [
  {
    question_en: "Why should I consult Nakshvya for online Vedic astrology?",
    question_hi: "ऑनलाइन वैदिक ज्योतिष परामर्श के लिए नक्षव्या को क्यों चुनें?",
    answer_en: "Nakshvya combines canonical Parashari Vedic Jyotish with high-speed Multi-LLM AI orchestration. Get instant predictions, daily horoscopes, true sidereal Kundli calculations, and live certified astrologer consultations 24 hours a day.",
    answer_hi: "नक्षव्या प्रामाणिक पराशरी ज्योतिष को अत्याधुनिक एआई से जोड़ता है। तुरंत भविष्यफल, दैनिक राशिफल, सटीक कुंडली गणना और प्रमाणित ज्योतिषियों से 24 घंटे परामर्श प्राप्त करें।",
  },
  {
    question_en: "How accurate are the free AI Kundli and Life Timeline reports?",
    question_hi: "निःशुल्क एआई कुंडली और जीवन चक्र रिपोर्ट कितनी सटीक हैं?",
    answer_en: "Our calculation engine is built on Lahiri Ayanamsa (Chitra Paksha) with high-precision Swiss Ephemeris data. It computes exact planetary longitudes, Vimshottari Mahadasha progression trees, and Ashtakavarga points with 100% mathematical accuracy.",
    answer_hi: "हमारा गणना इंजन उच्च परिशुद्धता वाले स्विस एफिमेरिस और लाहिड़ी अयनांश (चित्रापक्ष) पर आधारित है, जो 100% गणितीय शुद्धता के साथ सटीक ग्रह स्थिति प्रदान करता है।",
  },
  {
    question_en: "How does the Nakshvya PWA app installation work?",
    question_hi: "नक्षव्या PWA ऐप कैसे इंस्टॉल करें?",
    answer_en: "You can install Nakshvya directly on your Android, iOS, or Desktop home screen without searching through app stores! Simply click the 'Install App' button to get a full native app experience with offline wisdom access.",
    answer_hi: "आप ऐप स्टोर पर खोजे बिना सीधे अपने एंड्रॉइड, आईफोन या डेस्कटॉप पर 'Install App' बटन दबाकर नक्षव्या को तुरंत एक नेटिव ऐप की तरह इंस्टॉल कर सकते हैं।",
  },
  {
    question_en: "Is my personal birth data and conversation history private?",
    question_hi: "क्या मेरा व्यक्तिगत जन्म विवरण और चैट इतिहास पूर्णतः सुरक्षित है?",
    answer_en: "Yes, 100%. All personal birth details, consultation voice calls, and chat transcripts are end-to-end protected. Your personal contact details are never exposed.",
    answer_hi: "हाँ, शत-प्रतिशत। आपका जन्म विवरण, ऑडियो कॉल और चैट ट्रांसक्रिप्ट एंड-टू-एंड एन्क्रिप्टेड हैं और आपकी व्यक्तिगत जानकारी सदैव गोपनीय रखी जाती है।",
  },
  {
    question_en: "What languages are supported for AI consultation?",
    question_hi: "एआई परामर्श के लिए कौन-कौन सी भाषाएं उपलब्ध हैं?",
    answer_en: "Nakshvya supports consultation in Hindi, Hinglish, English, Tamil, Telugu, Kannada, Bengali, Marathi, and Gujarati.",
    answer_hi: "नक्षव्या हिंदी, हिंग्लिश, इंग्लिश, तमिल, तेलुगु, कन्नड़, बंगाली, मराठी एवं गुजराती में पूर्ण परामर्श का समर्थन करता है।",
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onStartChat,
  onStartCall,
  userProfile,
  onOpenOnboarding,
}) => {
  const { dict, t, isHi } = useLanguage();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const kundliRule = getFeatureRuleSync("kundli");
  const matchingRule = getFeatureRuleSync("kundli_matching");
  const loveRule = getFeatureRuleSync("love_problem");
  const tarotRule = getFeatureRuleSync("tarot");

  const faqItems = FAQ_ITEMS_LOCALIZED.map((item) => ({
    question: isHi ? item.question_hi : item.question_en,
    answer: isHi ? item.answer_hi : item.answer_en,
  }));

  const handleAction = (page: PageRoute) => {
    onNavigate(page);
  };

  useEffect(() => {
    updateSEO({
      title: "Nakshvya — AI Vedic Astrologer & Live Jyotish Consultations",
      description: "Consult India's top verified AI & human Vedic astrologers, tarot readers, and numerologists on call and chat. Free online Kundli, Gun Milan, and daily horoscopes.",
      canonicalPath: "/",
      keywords: [
        "nakshvya 247",
        "ai astrologer",
        "talk to astrologer",
        "vedic astrology app",
        "free kundli",
        "gun milan",
        "tarot reading",
      ],
    });
    injectOrganizationAndWebsiteSchema();
    injectFaqSchema(faqItems);
  }, [faqItems]);

  const featuredAstrologers = SEED_COUNSELLORS.slice(0, 4);

  return (
    <div className="w-full text-[#1A1024] pb-28 sm:pb-20">
      {/* FREE UNLIMITED SOLUTIONS & MULTILINGUAL ANNOUNCEMENT BANNER */}
      <div className="w-full bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-amber-500/15 border-b border-amber-500/30 py-2.5 px-3 text-center">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-amber-800">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            {t("✦ 100% Free Vedic Guidance — Unlimited Free Kundli & Astrology Chat ✦", "✦ 100% निःशुल्क वैदिक समाधान — मुफ़्त जन्म कुंडली एवं ज्योतिष परामर्श ✦")}
          </span>
          <span className="hidden md:inline text-amber-900/40">•</span>
          <span className="text-[#4B4655] font-medium text-[11px]">
            {t("🌐 Available in 8+ Languages: हिन्दी • English • मराठी • ગુજરાતી • বাংলা • தமிழ்", "🌐 उपलब्ध 8+ भाषाओं में: हिन्दी • English • मराठी • ગુજરાતી • বাংলা • தமிழ்")}
          </span>
        </div>
      </div>

      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 px-4 overflow-hidden border-b border-amber-900/10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="max-w-2xl text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-100/80 border border-purple-300/60 text-[#3B0759] text-xs font-semibold uppercase tracking-wider mb-6 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-[#ED9A0C] animate-ping" />
              <span>{t("24/7 Vedic Jyotish & Live Consultations", "24/7 वैदिक ज्योतिष एवं तुरंत परामर्श")}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#1A1024] leading-tight mb-6">
              {t("Your Personal Astrologer,", "आपका व्यक्तिगत वैदिक ज्योतिषी,")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3B0759] via-[#851E3E] to-[#ED9A0C]">
                {t("Available Anytime.", "सदैव आपके साथ।")}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#5A5266] mb-8 leading-relaxed">
              {dict.landing.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleAction({ page: "consult" })}
                className="btn-cosmic-primary text-sm px-6 py-3.5 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-orange-200" />
                <span>{dict.landing.startFreeConsultation} →</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction({ page: "kundli" })}
                className="btn-cosmic-teal text-sm px-6 py-3.5 flex items-center gap-2"
              >
                <Compass className="w-4 h-4" />
                <span>{dict.landing.generateKundli}</span>
              </button>
            </div>

            <div className="flex items-center gap-6 mt-8 pt-6 border-t border-amber-900/10 text-xs text-[#5A5266]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" /> {t("100% Private & Encrypted", "100% निजी एवं पूर्णतः गोपनीय")}
              </span>
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> {t("4.9/5 Rating (50K+ Readings)", "4.9/5 रेटिंग (50K+ परामर्श)")}
              </span>
            </div>
          </div>

          {/* Quick Preview Card */}
          <div className="w-full md:w-[360px] shrink-0 card-paper p-6 relative group border-amber-500/30 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#3B0759] flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-orange-400" /> {t("Free Birth Chart", "निःशुल्क जन्म कुंडली")}
              </span>
              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full border border-amber-300">
                SWISS EPHEMERIS
              </span>
            </div>
            <h3 className="font-display font-bold text-xl text-[#1A1024] mb-2">
              {t("Instant Janma Kundli", "तुरंत जन्म कुंडली")}
            </h3>
            <p className="text-xs text-[#5A5266] mb-5 leading-relaxed">
              {t("Calculate exact D1 Rashi, Navamsha D9, Mahadasha timeline, and Lagna Lord placements in seconds.", "सटीक लग्न चार्ट, नवमांश D9, विंशोत्तरी महादशा और ग्रह स्थिति की तुरंत गणना।")}
            </p>

            <div className="space-y-2.5 mb-5 text-xs">
              <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-900/10 flex items-center justify-between">
                <span className="text-[#5A5266]">{t("Ayanamsa", "अयनांश")}</span>
                <span className="font-semibold text-[#3B0759]">{t("Lahiri (Chitra Paksha)", "लाहिड़ी (चित्रा पक्ष)")}</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-900/10 flex items-center justify-between">
                <span className="text-[#5A5266]">{t("Vedic Shastra Core", "वैदिक शास्त्र आधार")}</span>
                <span className="font-semibold text-amber-700">{t("Parashari & Jaimini Engine", "पाराशरी एवं जैमिनी इंजन")}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleAction({ page: "kundli" })}
              className="w-full py-3 btn-cosmic-primary text-xs flex items-center justify-center gap-2"
            >
              <span>{dict.landing.generateKundli}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. STATS BAR */}
      <section className="border-b border-amber-900/10 bg-gradient-to-r from-amber-50/60 via-white to-purple-50/40 py-8 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl font-display font-bold text-[#3B0759]">50,000+</div>
            <div className="text-xs text-[#5A5266] font-medium mt-1">{t("Readings Completed", "परामर्श पूर्ण")}</div>
          </div>
          <div>
            <div className="text-3xl font-display font-bold text-[#D97706]">1,200+</div>
            <div className="text-xs text-[#5A5266] font-medium mt-1">{t("Verified Vedic Astrologers", "प्रमाणित वैदिक ज्योतिषी")}</div>
          </div>
          <div>
            <div className="text-3xl font-display font-bold text-[#6B21A8]">{t("12 Languages", "12 भाषाएँ")}</div>
            <div className="text-xs text-[#5A5266] font-medium mt-1">{t("Hindi, English, Vernacular", "हिंदी, इंग्लिश व क्षेत्रीय भाषाएं")}</div>
          </div>
          <div>
            <div className="text-3xl font-display font-bold text-amber-600">4.9 / 5 ★</div>
            <div className="text-xs text-[#5A5266] font-medium mt-1">{t("Average User Satisfaction", "औसत यूज़र संतुष्टि")}</div>
          </div>
        </div>
      </section>

      {/* 2.5 LIVE REAL-TIME PANCHANG WIDGET */}
      <section className="max-w-6xl mx-auto pt-10 px-4">
        <LivePanchangWidget onNavigate={onNavigate} />
      </section>

      {/* 2.8 KUNDLIDARPAN INSPIRATION: FREE VEDIC SERVICES */}
      <FreeVedicServices
        onNavigate={onNavigate}
        userProfile={userProfile}
        onOpenOnboarding={onOpenOnboarding}
      />

      {/* 3. FEATURE SERVICES GRID */}
      <section className="max-w-6xl mx-auto py-16 px-4">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="font-display text-3xl font-bold text-[#1A1024] mb-3">
            {t("Explore Vedic Wisdom Tools", "प्रामाणिक वैदिक ज्योतिष टूल्स")}
          </h2>
          <p className="text-sm text-[#5A5266]">
            {t("Powered by high-precision astronomical ephemeris and classical Vedic reasoning.", "उच्च परिशुद्धता खगोलीय एफिमेरिस एवं वैदिक विश्लेषण पर आधारित।")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <button
            type="button"
            onClick={() => onNavigate({ page: "festivals" })}
            className="card-paper p-6 text-left flex flex-col justify-between group border-amber-500/30 hover:border-amber-500 hover:shadow-lg transition-all"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-800 mb-4 group-hover:scale-110 transition-transform">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[#1A1024] group-hover:text-[#3B0759] transition-colors mb-2">{t("Vrat-Tyohar Calendar", "व्रत-त्योहार कैलेंडर")}</h3>
              <p className="text-xs text-[#5A5266] leading-relaxed">
                {t("All monthly sacred fasts and festivals in one place with tithi, nakshatra, and Shubh Puja Muhurats.", "महीने के सभी व्रत और त्योहार एक जगह — वैदिक तिथि, नक्षत्र, शुभ मुहूर्त एवं संपूर्ण पूजा विधि सहित।")}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#D97706] mt-6 flex items-center gap-1">
              {t("Open Calendar", "खोलें →")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: "horoscope" })}
            className="card-paper p-6 border-amber-900/10 hover:border-amber-500/40 hover:shadow-lg transition-all text-left flex flex-col justify-between group"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 transition-transform">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[#1A1024] group-hover:text-[#3B0759] transition-colors mb-2">{t("Daily Panchang & Rashifal", "दैनिक पंचांग व राशिफल")}</h3>
              <p className="text-xs text-[#5A5266] leading-relaxed">
                {t("Tithi, Nakshatra, Yoga, Karana, Rahu Kaal, and 12-sign daily horoscope based on real Moon transit.", "तिथि, नक्षत्र, योग, करण, राहुकाल एवं चंद्रमा के वास्तविक गोचर आधारित 12 राशियों का दैनिक भविष्यफल।")}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#D97706] mt-6 flex items-center gap-1">
              {t("View Muhurat & Horoscope", "खोलें →")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: "kundli" })}
            className="card-paper p-6 border-amber-900/10 hover:border-amber-500/40 hover:shadow-lg transition-all text-left flex flex-col justify-between group relative"
          >
            {kundliRule.badgeText && (
              <span className="absolute top-4 right-4 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                {kundliRule.badgeText}
              </span>
            )}
            <div>
              <div className="w-12 h-12 rounded-xl bg-teal-100 border border-teal-300 flex items-center justify-center text-teal-800 mb-4 group-hover:scale-110 transition-transform">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[#1A1024] group-hover:text-[#3B0759] transition-colors mb-2">{t("Get Free Kundli", "मुफ़्त जन्म कुंडली")}</h3>
              <p className="text-xs text-[#5A5266] leading-relaxed">
                {t("Full 12 house division, planetary strengths, Ashtakavarga points, and Vimshottari Mahadasha.", "संपूर्ण 12 भाव विभाजन, ग्रह बल, अष्टकवर्ग अंक एवं विंशोत्तरी महादशा।")}
              </p>
            </div>
            <span className="text-xs font-semibold text-teal-700 mt-6 flex items-center gap-1">
              {t("Check Kundli", "कुंडली देखें")} <ChevronRight className="w-4 h-4" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: "kundli-matching" })}
            className="card-paper p-6 border-amber-900/10 hover:border-rose-400/50 hover:shadow-lg transition-all text-left flex flex-col justify-between group relative"
          >
            {matchingRule.badgeText && (
              <span className="absolute top-4 right-4 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-900 border border-rose-300">
                {matchingRule.badgeText}
              </span>
            )}
            <div>
              <div className="w-12 h-12 rounded-xl bg-rose-100 border border-rose-300 flex items-center justify-center text-rose-700 mb-4 group-hover:scale-110 transition-transform">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[#1A1024] group-hover:text-[#3B0759] transition-colors mb-2">{t("36 Guna Milan", "36 गुण मिलान")}</h3>
              <p className="text-xs text-[#5A5266] leading-relaxed">
                {t("Ashta Koota matching, Nadi Dosha check, Manglik compatibility, and remedy suggestions.", "अष्टकूट मिलान, नाड़ी दोष जांच, मांगलिक अनुकूलता एवं शास्त्रसम्मत उपाय।")}
              </p>
            </div>
            <span className="text-xs font-semibold text-rose-700 mt-6 flex items-center gap-1">
              {t("Match Compatibility", "गुण मिलान जांचें")} <ChevronRight className="w-4 h-4" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: "love-problem" })}
            className="card-paper p-6 text-left flex flex-col justify-between group relative border-rose-300 hover:border-rose-500/60 hover:shadow-lg transition-all"
          >
            {loveRule.badgeText && (
              <span className="absolute top-4 right-4 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-900 border border-rose-300">
                {loveRule.badgeText}
              </span>
            )}
            <div>
              <div className="w-12 h-12 rounded-xl bg-rose-100 border border-rose-300 flex items-center justify-center text-rose-700 mb-4 group-hover:scale-110 transition-transform">
                <HeartCrack className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[#1A1024] group-hover:text-[#3B0759] transition-colors mb-2">{t("Love Problem Radar", "लव समस्या निवारण")}</h3>
              <p className="text-xs text-[#5A5266] leading-relaxed">
                {t("Breakup fact-check, 5th & 7th bhava analysis, Prashna Kundli fallback, and reunion timing.", "ब्रेकअप फैक्ट-चेक, 5वें व 7वें भाव का विश्लेषण, प्रश्न कुंडली एवं पैच-अप समय।")}
              </p>
            </div>
            <span className="text-xs font-semibold text-rose-700 mt-6 flex items-center gap-1">
              {t("Fact-Check Love", "प्रेम समस्या जांचें")} <ChevronRight className="w-4 h-4" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: "remedies" })}
            className="card-paper p-6 border-amber-900/10 hover:border-purple-400/50 hover:shadow-lg transition-all text-left flex flex-col justify-between group relative"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-purple-100 border border-purple-300 flex items-center justify-center text-[#3B0759] mb-4 group-hover:scale-110 transition-transform">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[#1A1024] group-hover:text-[#3B0759] transition-colors mb-2">{t("Vedic Remedies & Mantras", "वैदिक उपाय एवं मंत्र")}</h3>
              <p className="text-xs text-[#5A5266] leading-relaxed">
                {t("Authentic planetary remedies, mantra japa, and dosha shanti rituals for peace and prosperity.", "शांति, सुख और समृद्धि के लिए प्रामाणिक ग्रह उपाय, मंत्र जाप एवं दोष शांति विधियां।")}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#3B0759] mt-6 flex items-center gap-1">
              {t("View Remedies", "उपाय देखें")} <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      </section>

      {/* 4. NAKSHVYA VEDIC CONSULTATION */}
      <section className="py-16 px-4 border-y border-amber-900/10 bg-gradient-to-r from-amber-50/50 via-purple-50/30 to-amber-50/50">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-8">
            <h2 className="font-display text-3xl font-bold text-[#1A1024] mb-2">
              {t("Meet Nakshvya Jyotish", "मिलिए नक्षव्या वैदिक ज्योतिष से")}
            </h2>
            <p className="text-sm text-[#5A5266]">
              {t("Authentic Vedic Jyotish guidance, rooted in thousands of years of classical Shastras.", "सैकड़ों वर्षों के शास्त्रीय ग्रंथों के सूक्ष्म नियमों पर आधारित प्रामाणिक वैदिक परामर्श।")}
            </p>
          </div>

          <div className="card-paper p-8 max-w-2xl mx-auto flex flex-col md:flex-row items-center gap-8 border-amber-500/30 shadow-xl">
            <img
              src="/logo.png"
              alt="Nakshvya"
              className="w-32 h-32 rounded-full object-cover shadow-[0_0_35px_rgba(245,158,11,0.3)] border-2 border-amber-500/50 hover:scale-105 transition-transform shrink-0"
            />
            <div className="flex-1 text-center md:text-left">
              <h3 className="font-bold text-2xl text-[#1A1024] mb-2">{t("Nakshvya Jyotish", "नक्षव्या ज्योतिष")}</h3>
              <p className="text-sm text-[#5A5266] mb-6">
                {t("Instant, accurate readings synthesizing Vedic astrology, Kundli analysis, and Numerology — 100% Free.", "वैदिक ज्योतिष, कुंडली विश्लेषण एवं अंक ज्योतिष का अत्यंत सटीक व त्वरित समन्वय — 100% निःशुल्क।")}
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4">
                <button
                  type="button"
                  onClick={() => onStartChat(SEED_COUNSELLORS[0])}
                  className="w-full sm:w-auto py-3 px-6 btn-cosmic-teal text-sm flex items-center justify-center gap-2 font-semibold"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t("Start Free Chat", "मुफ़्त चैट शुरू करें")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onStartCall(SEED_COUNSELLORS[0])}
                  className="w-full sm:w-auto py-3 px-6 btn-cosmic-primary text-sm flex items-center justify-center gap-2 font-semibold"
                >
                  <Phone className="w-4 h-4" />
                  <span>{t("Free Voice Call", "निःशुल्क ऑडियो कॉल")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PWA INSTALL BANNER */}
      <section className="max-w-6xl mx-auto py-16 px-4">
        <div className="card-paper p-8 md:p-12 border-amber-500/30 relative overflow-hidden bg-gradient-to-r from-amber-50 via-white to-purple-50/60 flex flex-col md:flex-row items-center justify-between gap-8 shadow-lg">
          <div className="max-w-xl text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-[#3B0759] text-xs font-bold mb-4 border border-purple-300">
              <Download className="w-3.5 h-3.5" />
              <span>{t("Install Mobile PWA App", "मोबाइल ऐप इंस्टॉल करें")}</span>
            </div>
            <h2 className="font-display text-3xl font-bold text-[#1A1024] mb-3">
              {t("Get Nakshvya on Your Home Screen", "नक्षव्या को अपनी होम स्क्रीन पर जोड़ें")}
            </h2>
            <p className="text-sm text-[#5A5266] leading-relaxed">
              {t("Enjoy 1-click access, instant notifications for Rahu Kaal, daily horoscope alerts, and smooth offline Kundli browsing. No App Store download required!", "1-क्लिक एक्सेस, राहुकाल और दैनिक राशिफल की सूचनाएं और ऑफ़लाइन कुंडली ब्राउज़िंग। ऐप स्टोर सर्च की आवश्यकता नहीं!")}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
            <button
              onClick={() => {
                window.dispatchEvent(new CustomEvent('nakshvya:pwa-install-request'));
              }}
              className="btn-cosmic-primary text-sm px-8 py-4 flex items-center gap-2 shadow-xl shadow-orange-500/20"
            >
              <Download className="w-4 h-4" />
              <span>{t("Install App Now (Free)", "अभी ऐप जोड़ें (मुफ़्त)")}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 6. FAQ ACCORDION */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#3B0759] tracking-wider mb-2">
            <HelpCircle className="w-4 h-4" />
            <span>{dict.landing.faqTitle}</span>
          </div>
          <h2 className="font-display text-3xl font-bold text-[#1A1024]">
            {dict.landing.faqSubtitle}
          </h2>
        </div>

        <div className="space-y-4">
          {faqItems.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div
                key={idx}
                className="card-paper overflow-hidden transition-all border-amber-900/10 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 font-semibold text-sm md:text-base text-[#1A1024] hover:text-[#3B0759]"
                >
                  <span>{faq.question}</span>
                  <ChevronRight
                    className={`w-5 h-5 text-[#D97706] shrink-0 transition-transform ${
                      isOpen ? "rotate-90" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="p-5 pt-0 text-xs md:text-sm text-[#5A5266] leading-relaxed border-t border-amber-900/10">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6.5 DATA PRIVACY POLICY NOTICE */}
      <section className="max-w-6xl mx-auto px-4 mt-4">
        <div className="card-paper p-6 sm:p-8 border-emerald-500/30 bg-gradient-to-r from-emerald-50/70 via-white to-amber-50/40 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700 shrink-0 mt-0.5">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#1A1024]">
                {t("Data Privacy & Protection Policy", "डेटा गोपनीयता एवं सुरक्षा नीति")}
              </h3>
              <p className="text-xs sm:text-sm text-[#5A5266] mt-1 leading-relaxed max-w-2xl">
                {t(
                  "We collect your Email ID, Mobile Number, and Date/Time/Place of Birth solely to generate accurate Kundli charts and personalize your consultations. Your data is encrypted, never shared or sold to third parties, and compliant with India's DPDP Act.",
                  "हम आपकी ईमेल आईडी, मोबाइल नंबर और जन्म तिथि/समय/स्थान का उपयोग केवल सटीक कुंडली निर्माण एवं व्यक्तिगत परामर्श के लिए करते हैं। आपका डेटा पूर्णतः एन्क्रिप्टेड है और किसी तीसरे पक्ष के साथ साझा नहीं किया जाता।"
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: "privacy" })}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
          >
            {t("View Privacy Policy", "गोपनीयता नीति देखें")}
          </button>
        </div>
      </section>

      {/* 7. FOOTER CTA */}
      <section className="max-w-6xl mx-auto px-4 mt-8">
        <div className="card-paper p-8 md:p-12 text-center bg-gradient-to-r from-amber-100/70 via-white to-purple-100/60 border-amber-500/30 shadow-xl">
          <h2 className="font-display text-3xl font-bold text-[#1A1024] mb-3">
            {t("Ready for Deep Astrological Guidance?", "गहन ज्योतिषीय मार्गदर्शन के लिए तैयार हैं?")}
          </h2>
          <p className="text-sm text-[#5A5266] max-w-xl mx-auto mb-8">
            {t("Join over 50,000 seekers receiving daily Vedic insights and free consultations.", "50,000 से अधिक जातकों के साथ जुड़ें जो प्रतिदिन प्रामाणिक वैदिक मार्गदर्शन एवं निःशुल्क परामर्श प्राप्त कर रहे हैं।")}
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: "consult" })}
            className="btn-cosmic-primary text-sm px-8 py-4"
          >
            {t("Start Your First Consultation", "अपना पहला परामर्श शुरू करें")}
          </button>
        </div>
      </section>
    </div>
  );
};
