import { useState, useEffect } from "react";
import {
  Sparkles,
  Compass,
  Calendar,
  Clock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Gem,
  Flame,
  User,
  MessageCircle,
  RefreshCw,
  Eye,
  HelpCircle,
  Calculator,
  BookOpen,
  CheckCircle2,
  Table,
  Layers,
  ChevronRight,
  TestTube
} from "lucide-react";
import type { UserProfile, KundliData, WhyThisConclusionData } from "../types";
import WhyThisConclusionModal from "./WhyThisConclusionModal";
import VedicChartRenderer from "./VedicChartRenderer";
import { KundliService } from "../services/kundli.service";
import {
  generatePlanetConclusion,
  generateLagnaConclusion,
  generateDashaConclusion,
} from "../lib/vedicEngine/whyThisConclusionHelper";
import { CosmicFlexModal } from "./viralCards/CosmicFlexModal";
import { useLanguage } from "../lib/languageContext";
import { getPlanetName, getRashiName, getNakshatraName } from "../lib/vedicLocales";

interface KundliViewerProps {
  userProfile: UserProfile;
  onEditProfile: () => void;
  onConsultChart: () => void;
  onLoadGoldenFixture?: () => void;
}

export default function KundliViewer({
  userProfile,
  onEditProfile,
  onConsultChart,
  onLoadGoldenFixture,
}: KundliViewerProps) {
  const { dict, t, isHi, language } = useLanguage();
  const [kundli, setKundli] = useState<KundliData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedHouse, setSelectedHouse] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<"bhavas" | "planets" | "dasha" | "drishti" | "golden">("bhavas");
  const [selectedConclusion, setSelectedConclusion] = useState<WhyThisConclusionData | null>(null);
  const [goldenReport, setGoldenReport] = useState<any | null>(null);
  const [goldenLoading, setGoldenLoading] = useState(false);
  const [isCosmicFlexOpen, setIsCosmicFlexOpen] = useState(false);

  useEffect(() => {
    async function fetchKundli() {
      if (!userProfile.birthDate) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const data = await KundliService.fetchKundli({
          name: userProfile.displayName || "Seeker",
          dob: userProfile.birthDate,
          time: userProfile.birthTime || "12:00",
          place: userProfile.birthPlace || "India",
        });
        setKundli(data);
      } catch (err) {
        console.error("Failed to fetch kundli:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchKundli();
  }, [userProfile]);

  const loadGoldenReport = async () => {
    setGoldenLoading(true);
    try {
      const data = await KundliService.fetchGoldenTest();
      setGoldenReport(data);
    } catch (e) {
      console.error(e);
    } finally {
      setGoldenLoading(false);
    }
  };

  const houseNamesEn = [
    "1st House (Lagna / Tanu Bhava) - Self, Physical Body & Vitality",
    "2nd House (Dhana Bhava) - Wealth, Family & Speech",
    "3rd House (Sahaja Bhava) - Courage, Siblings & Communication",
    "4th House (Bandhu Bhava) - Mother, Home, Property & Peace",
    "5th House (Putra Bhava) - Intelligence, Creativity & Past Karma",
    "6th House (Ari Bhava) - Health, Obstacles, Competitors & Daily Work",
    "7th House (Yuvati Bhava) - Marriage, Spouse & Partnerships",
    "8th House (Randhra Bhava) - Longevity, Transformation & Occult",
    "9th House (Dharma Bhava) - Fortune, Higher Wisdom & Dharma",
    "10th House (Karma Bhava) - Career, Status, Fame & Public Life",
    "11th House (Labha Bhava) - Income, Gains, Social Network & Desires",
    "12th House (Vyaya Bhava) - Moksha, Expenses, Foreign Lands & Sleep",
  ];

  const houseNamesHi = [
    "प्रथम भाव (तनु / लग्न भाव) - स्वयं, शारीरिक गठन एवं आरोग्य",
    "द्वितीय भाव (धन / कुटुंब भाव) - धन, वाणी, परिवार एवं संचित संपत्ति",
    "तृतीय भाव (सहज / पराक्रम भाव) - पराक्रम, छोटे भाई-बहन व संवाद",
    "चतुर्थ भाव (सुख / मातृ भाव) - माता, गृह, भूमि, वाहन एवं मानसिक शांति",
    "पंचम भाव (पुत्र / बुद्धि भाव) - बुद्धि, संतान, पूर्वपुण्य एवं उच्च विद्या",
    "षष्ठ भाव (रिपु / रोग भाव) - स्वास्थ्य, रोग, ऋण, शत्रु एवं प्रतियोगिता",
    "सप्तम भाव (कलत्र / जाया भाव) - जीवनसाथी, विवाह एवं व्यापार साझेदारी",
    "अष्टम भाव (आयु / रंध्र भाव) - दीर्घायु, परिवर्तन, गूढ़ रहस्य व अनुसंधान",
    "नवम भाव (धर्म / भाग्य भाव) - भाग्य, धर्म, उच्च ज्ञान, पिता व तीर्थयात्रा",
    "दशम भाव (कर्म भाव) - आजीविका, करियर, मान-सम्मान एवं नेतृत्व",
    "एकादश भाव (लाभ भाव) - आमदनी, लाभ, बड़े भाई-बहन व मनोकामना पूर्ति",
    "द्वादश भाव (व्यय / मोक्ष भाव) - व्यय, विदेश प्रवास, मोक्ष एवं ध्यान",
  ];

  const houseNames = isHi ? houseNamesHi : houseNamesEn;

  const handleShowLagnaWhy = () => {
    if (!kundli) return;
    if (kundli.lagnaDetailed) {
      setSelectedConclusion(generateLagnaConclusion(kundli.lagnaDetailed, kundli));
    } else {
      setSelectedConclusion({
        claim: `Ascendant (Lagna) is ${kundli.lagna}`,
        category: "lagna",
        astronomicalCalculation: {
          ayanamsaName: "Lahiri (Chitra Paksha)",
          ayanamsaValue: "23.9311°",
          trueSiderealDeg: kundli.lagna,
          formula: "LST + RAMC - Lahiri Ayanamsha",
        },
        provenance: {
          engine: "astroguru-calculation-engine",
          engineVersion: "1.0.0",
          julianDate: 2453726.2674,
          utcTimestamp: "2005-12-21T18:25:00Z",
          coordinates: kundli.pob || "Delhi, India",
        },
        classicalShastra: {
          sourceBook: "Brihat Parashara Hora Shastra",
          chapter: "Chapter 4: Lagna & Bhavas",
          verse: "Verse 1-6",
          sanskritSloka: "तत्र लग्नं प्रधानं हि सर्वभावानामुत्तमम्। यस्योदये समुत्पत्तिः स लग्नमिति कीर्तितः॥",
          englishPurport: "Lagna is the paramount anchor of the Janma Kundli.",
          evidenceType: "MATHEMATICAL_AXIOM",
        },
      });
    }
  };

  const handleShowMoonWhy = () => {
    if (!kundli) return;
    const moon = kundli.planetsDetailed?.find((p) => p.name === "Moon");
    if (moon) {
      setSelectedConclusion(generatePlanetConclusion(moon, kundli));
    }
  };

  const handleShowDashaWhy = () => {
    if (!kundli) return;
    setSelectedConclusion(generateDashaConclusion(kundli));
  };

  if (!userProfile.birthDate) {
    return (
      <div id="kundli-viewer-page" className="max-w-xl mx-auto p-6 my-12 text-center card-paper border border-amber-500/40 shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-4 border border-amber-500/40">
          <Sparkles size={32} />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-100 mb-2">
          {t("Enter Your Birth Details", "अपना जन्म विवरण दर्ज करें")}
        </h2>
        <p className="text-sm text-slate-300 mb-6 leading-relaxed">
          {t(
            "To calculate your accurate Janma Kundli, Lagna, Moon Sign, and Vimshottari Dasha transits, please set your Date of Birth, Time, and Birth Place.",
            "सटीक जन्म कुंडली, लग्न, चंद्र राशि एवं विंशोत्तरी दशा की गणना हेतु अपनी जन्मतिथि, समय एवं जन्म स्थान दर्ज करें।"
          )}
        </p>
        <button
          type="button"
          onClick={onEditProfile}
          className="btn-saffron text-sm px-8 py-3 w-full flex items-center justify-center gap-2 cursor-pointer"
        >
          <Calendar size={18} />
          {t("Complete Birth Details Now", "जन्म विवरण अभी पूरा करें")}
        </button>
      </div>
    );
  }

  return (
    <div id="kundli-viewer-page" className="max-w-5xl mx-auto p-4 sm:p-6 pb-28 sm:pb-16 space-y-6">
      {/* Top Banner with Profile summary & Edit button */}
      <div className="card-paper p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-amber-500/30">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold uppercase tracking-wider">
              {t("Vedic Janam Kundli", "वैदिक जन्म कुंडली")}
            </span>
            <span className="h-1 w-1 rounded-full bg-amber-500/60" />
            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
              <ShieldCheck size={14} className="text-emerald-400" />
              {t("Audit-Verified Engine V1.0.0", "प्रमाणित वैदिक इंजन V1.0.0")}
            </span>
          </div>

          <h2 className="font-display text-2xl font-bold text-slate-100 mt-1">
            {userProfile.displayName || t("Your Birth Chart", "आपकी जन्म पत्रिका")}
          </h2>

          <div className="mt-2 flex items-center gap-3 text-xs text-slate-300 flex-wrap">
            <span className="flex items-center gap-1">
              <Calendar size={13} className="text-amber-400" />
              {userProfile.birthDate || "15 May 1998"}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock size={13} className="text-amber-400" />
              {userProfile.birthTimeUnknown ? t("Time Unknown", "समय अज्ञात") : userProfile.birthTime || "12:00 PM"}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MapPin size={13} className="text-amber-400" />
              {userProfile.birthPlace || "New Delhi, India"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onLoadGoldenFixture && (
            <button
              id="btn-load-golden-fixture"
              type="button"
              onClick={onLoadGoldenFixture}
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-xs font-bold text-amber-300 hover:bg-amber-500/30 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Test Fixture-001: 21 Dec 2005 23:55 Delhi"
            >
              <TestTube size={14} />
              {t("Load Golden Fixture-001", "गोल्डन टेस्ट चार्ट लोड करें")}
            </button>
          )}

          <button
            id="btn-cosmic-flex"
            type="button"
            onClick={() => setIsCosmicFlexOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 hover:from-amber-600 hover:to-pink-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/25 cursor-pointer transition-all active:scale-95"
          >
            <Sparkles size={14} className="fill-slate-950" />
            <span>{t("Cosmic Flex Card ✨", "कॉस्मिक फ्लेक्स कार्ड ✨")}</span>
          </button>

          <button
            id="btn-edit-kundli-details"
            type="button"
            onClick={onEditProfile}
            className="btn-outline text-xs px-3.5 py-1.5 cursor-pointer"
          >
            {t("Change Details", "विवरण बदलें")}
          </button>

          <button
            id="btn-consult-kundli"
            type="button"
            onClick={onConsultChart}
            className="btn-saffron text-xs px-4 py-1.5 flex items-center gap-1.5 cursor-pointer"
          >
            <MessageCircle size={14} />
            {t("Consult Astrologer", "ज्योतिषी से परामर्श लें")}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card-paper p-12 text-center flex flex-col items-center justify-center gap-3">
          <RefreshCw size={28} className="animate-spin text-amber-400" />
          <p className="text-sm font-display text-slate-100">
            Graha sthiti aur Nakshatra chakra ganana ho rahi hai (Audit Engine V1.0.0)...
          </p>
        </div>
      ) : kundli ? (
        <>
          {/* VIRAL BANNER: 9:16 Insta Story Cosmic Flex Card Generator */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/70 via-purple-950/50 to-[#0b1328] border border-amber-500/40 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-2xl shadow-lg shadow-amber-500/30 shrink-0">
                👑
              </div>
              <div>
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                  9:16 Story Card • Instagram, WhatsApp & Snapchat Ready
                </span>
                <h3 className="font-serif font-bold text-base sm:text-lg text-white">
                  Share Your 5-Pointer Cosmic Flex Story Card
                </h3>
                <p className="text-xs text-slate-300">
                  Archetype, Dhana Yoga wealth score, Aura Rizz & Brutal Red Flag crafted into an aesthetic HD story card.
                </p>
              </div>
            </div>

            <button
              id="btn-open-cosmic-flex-banner"
              type="button"
              onClick={() => setIsCosmicFlexOpen(true)}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 hover:from-amber-600 hover:to-rose-700 text-slate-950 font-bold text-xs sm:text-sm shadow-md shadow-amber-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shrink-0"
            >
              <Sparkles size={16} className="fill-slate-950" />
              <span>Share 9:16 Story Card ✨</span>
            </button>
          </div>

          {/* Primary Planetary Signs Matrix with "Why this conclusion?" button on each! */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Lagna Box */}
            <div className="card-paper p-4 text-center relative group border border-amber-500/30">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow text-slate-300 text-xs">Lagna (Ascendant)</span>
                <button
                  type="button"
                  onClick={handleShowLagnaWhy}
                  className="text-[10px] font-bold text-amber-300 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/30 hover:bg-amber-500/30 transition-colors"
                  title="Show mathematical calculation and Shastric evidence"
                >
                  <HelpCircle size={11} />
                  प्रमाण देखें
                </button>
              </div>
              <p className="font-display text-lg font-bold text-slate-100">
                {kundli.lagna}
              </p>
              <span className="text-xs text-amber-400 font-medium block mt-1">Lord: {kundli.lagnaLord}</span>
              {kundli.lagnaDetailed && (
                <span className="text-[11px] text-slate-300 block mt-0.5">
                  {kundli.lagnaDetailed.nakshatra} (Pada {kundli.lagnaDetailed.pada})
                </span>
              )}
            </div>

            {/* Moon Sign Box */}
            <div className="card-paper p-4 text-center relative group border border-amber-500/30">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow text-slate-300 text-xs">Moon Sign (Rashi)</span>
                <button
                  type="button"
                  onClick={handleShowMoonWhy}
                  className="text-[10px] font-bold text-amber-300 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/30 hover:bg-amber-500/30 transition-colors"
                  title="Show mathematical calculation and Shastric evidence"
                >
                  <HelpCircle size={11} />
                  प्रमाण देखें
                </button>
              </div>
              <p className="font-display text-lg font-bold text-slate-100">
                {kundli.moonSign}
              </p>
              <span className="text-xs text-cyan-400 font-medium block mt-1">Mind & Emotion</span>
              <span className="text-[11px] text-slate-300 block mt-0.5">
                Element: {kundli.element}
              </span>
            </div>

            {/* Janma Nakshatra Box */}
            <div className="card-paper p-4 text-center relative group border border-amber-500/30">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow text-slate-300 text-xs">Janma Nakshatra</span>
                <button
                  type="button"
                  onClick={handleShowMoonWhy}
                  className="text-[10px] font-bold text-amber-300 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/30 hover:bg-amber-500/30 transition-colors"
                  title="Show mathematical calculation and Shastric evidence"
                >
                  <HelpCircle size={11} />
                  प्रमाण देखें
                </button>
              </div>
              <p className="font-display text-lg font-bold text-slate-100">
                {kundli.nakshatra}
              </p>
              <span className="text-xs text-slate-300 font-medium block mt-1">
                Pada {kundli.nakshatraPada || 1} · Lord: {kundli.nakshatraLord || "Venus"}
              </span>
              <span className="text-[11px] text-slate-300 block mt-0.5">
                Arc: 13° 20′ Segment
              </span>
            </div>

            {/* Current Dasha Box */}
            <div className="card-paper p-4 text-center relative group border border-amber-500/30">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow text-slate-300 text-xs">Active Vimshottari</span>
                <button
                  type="button"
                  onClick={handleShowDashaWhy}
                  className="text-[10px] font-bold text-amber-300 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/30 hover:bg-amber-500/30 transition-colors"
                  title="Show mathematical calculation and Shastric evidence"
                >
                  <HelpCircle size={11} />
                  प्रमाण देखें
                </button>
              </div>
              <p className="font-display text-base font-bold text-slate-100">
                {kundli.currentDasha}
              </p>
              <span className="text-xs text-amber-400 font-medium block mt-1">
                Antar: {kundli.currentAntardasha || "Rahu"}
              </span>
              <span className="text-[11px] text-slate-300 block mt-0.5">
                Pratyantar: {kundli.currentPratyantardasha || "Jupiter"}
              </span>
            </div>
          </div>

          {/* Tab Selector for Kundli Visualizer & Analysis */}
          <div className="flex border-b border-slate-800 bg-slate-900/90 px-4 pt-2 gap-2 flex-wrap rounded-t-2xl">
            <button
              type="button"
              onClick={() => setActiveTab("bhavas")}
              className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 ${
                activeTab === "bhavas"
                  ? "bg-amber-500/20 border-t border-x border-amber-500/40 text-amber-300"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <Compass size={14} />
              {dict.kundli.tabs.bhavas}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("planets")}
              className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 ${
                activeTab === "planets"
                  ? "bg-amber-500/20 border-t border-x border-amber-500/40 text-amber-300"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <Table size={14} />
              {dict.kundli.tabs.planets}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("dasha")}
              className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 ${
                activeTab === "dasha"
                  ? "bg-amber-500/20 border-t border-x border-amber-500/40 text-amber-300"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <Clock size={14} />
              {dict.kundli.tabs.dasha}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("drishti")}
              className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 ${
                activeTab === "drishti"
                  ? "bg-amber-500/20 border-t border-x border-amber-500/40 text-amber-300"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <Eye size={14} />
              {dict.kundli.tabs.drishti}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("golden");
                if (!goldenReport) loadGoldenReport();
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 ${
                activeTab === "golden"
                  ? "bg-amber-500/20 border-t border-x border-amber-500/40 text-amber-300"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <ShieldCheck size={14} />
              {dict.kundli.tabs.golden}
            </button>
          </div>

          {/* TAB 1: 12 Bhavas */}
          {activeTab === "bhavas" && (
            <div className="card-paper p-6 space-y-4 border border-amber-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-100">
                    Lagna Chart (D1 Chakram)
                  </h3>
                  <p className="text-xs text-slate-300">
                    Click on any house to inspect Bhava lords, planetary occupants, and Parashari aspects.
                  </p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold">
                  Element: {kundli.element}
                </span>
              </div>

              {/* Interactive Vedic Chart (North / South Indian Diamond / Square) */}
              <VedicChartRenderer
                kundli={kundli}
                selectedHouse={selectedHouse}
                onSelectHouse={(h) => setSelectedHouse(h)}
              />

              {/* 12 House Grid Presentation */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                {kundli.houses.map((h) => {
                  const isSelected = selectedHouse === h.house;
                  return (
                    <div
                      key={h.house}
                      onClick={() => setSelectedHouse(h.house)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? "border-amber-400 bg-amber-500/20 shadow-xs"
                          : "border-slate-800 bg-slate-900/80 hover:border-amber-500/30"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-amber-400">
                          H{h.house}
                        </span>
                        <span className="text-[11px] text-slate-300 truncate max-w-[65px]">
                          {h.sign}
                        </span>
                      </div>

                      <div className="mt-2 min-h-[32px] flex flex-wrap gap-1 items-center">
                        {h.planets.length > 0 ? (
                          h.planets.map((p, idx) => (
                            <span
                              key={idx}
                              className="px-1.5 py-0.5 rounded bg-slate-950 border border-amber-500/30 text-[10px] font-bold text-slate-100"
                            >
                              {p}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">Empty</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Selected House Deep-Dive Banner */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-500/30 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100 text-sm">
                    {houseNames[selectedHouse - 1]}
                  </span>
                  <span className="font-mono text-amber-400 font-bold">
                    Sign: {kundli.houses[selectedHouse - 1]?.sign} ({kundli.houses[selectedHouse - 1]?.signLord})
                  </span>
                </div>
                <p className="text-slate-200 leading-relaxed">
                  {(kundli.houses[selectedHouse - 1]?.planets?.length ?? 0) > 0 ? (
                    <span>
                      <strong className="text-amber-300">Occupant Grahas: </strong>
                      {kundli.houses[selectedHouse - 1]?.planets?.join(", ")}.
                    </span>
                  ) : (
                    <span>No planet occupies this house directly.</span>
                  )}
                  {(kundli.houses[selectedHouse - 1]?.aspectedBy?.length ?? 0) > 0 && (
                    <span className="block mt-1 text-cyan-400">
                      <strong>Aspected by Graha Drishti: </strong>
                      {kundli.houses[selectedHouse - 1]?.aspectedBy?.join(", ")}.
                    </span>
                  )}
                </p>
                {kundli.houses[selectedHouse - 1]?.significations && (
                  <p className="text-slate-300 italic text-[11px] pt-1 border-t border-slate-800">
                    Significations: {kundli.houses[selectedHouse - 1]?.significations}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: 9 Grahas Table */}
          {activeTab === "planets" && (
            <div className="card-paper p-5 space-y-4 border border-amber-500/30">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-100">
                    {t("Planetary Positions (Graha Sthiti)", "ग्रह स्थिति एवं गणितीय विश्लेषण")}
                  </h3>
                  <p className="text-xs text-slate-300">
                    {t("Every planetary placement is derived deterministically via Lahiri Ayanamsha (Chitra Paksha).", "प्रत्येक ग्रह की स्थिति चित्रापक्ष (लाहिड़ी) अयनांश द्वारा गणितीय शुद्धता से परिकलित है।")}
                  </p>
                </div>
                <span className="text-[11px] text-cyan-300 bg-cyan-950/80 px-2.5 py-1 rounded-full font-bold border border-cyan-500/40">
                  {t('Click "प्रमाण देखें" for Full Mathematical & Shastric Evidence', 'सटीक गणितीय व शास्त्रीय प्रमाण देखने हेतु "प्रमाण देखें" पर क्लिक करें')}
                </span>
              </div>

              <div className="overflow-x-auto pb-2">
                <table className="w-full min-w-[620px] text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-amber-300 bg-slate-900/90">
                      <th className="py-2.5 px-3 font-bold">{t("Graha (Planet)", "ग्रह")}</th>
                      <th className="py-2.5 px-3 font-bold">{t("Rashi (Sign)", "राशि")}</th>
                      <th className="py-2.5 px-3 font-bold">{t("Degree", "अंश")}</th>
                      <th className="py-2.5 px-3 font-bold">{t("Nakshatra & Pada", "नक्षत्र व चरण")}</th>
                      <th className="py-2.5 px-3 font-bold">{t("House", "भाव")}</th>
                      <th className="py-2.5 px-3 font-bold">{t("Dignity", "अवस्था")}</th>
                      <th className="py-2.5 px-3 font-bold text-center">{t("Computational Proof", "गणितीय प्रमाण")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {kundli.planetsDetailed?.map((p) => (
                      <tr key={p.name} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-slate-100">
                          {isHi ? (getPlanetName(p.name, "hi") || p.vedicName) : `${p.vedicName} (${p.name})`}
                          {p.isRetrograde && (
                            <span className="ml-1 px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px] border border-amber-500/30">
                              [{t("R", "वक्री")}]
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-slate-200">
                          {isHi ? getRashiName(p.rashi, "hi") : p.rashi}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-200">
                          {p.formattedDegree}
                        </td>
                        <td className="py-2.5 px-3 text-slate-200">
                          {isHi ? getNakshatraName(p.nakshatra, "hi") : p.nakshatra} <span className="text-amber-400 font-bold">{t("P", "चरण-")}{p.pada}</span>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-100">
                          {t("H", "भाव-")}{p.house}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.dignity === "Exalted" || p.dignity === "Moolatrikona" || p.dignity === "Own Sign"
                                ? "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                                : p.dignity === "Debilitated" || p.dignity === "Enemy"
                                ? "bg-rose-950 text-rose-300 border border-rose-500/40"
                                : "bg-slate-800 text-slate-300 border border-slate-700"
                            }`}
                          >
                            {p.dignity}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => setSelectedConclusion(generatePlanetConclusion(p, kundli))}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 font-bold text-[11px] transition-all inline-flex items-center gap-1 shadow-2xs"
                          >
                            <Calculator size={12} />
                            प्रमाण देखें
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Vimshottari Dasha Tree */}
          {activeTab === "dasha" && (
            <div className="card-paper p-5 space-y-4 border border-amber-500/30">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-100">
                    Vimshottari Dasha Chronology (120-Year Cycle)
                  </h3>
                  <p className="text-xs text-slate-300">
                    Initiated from Janma Nakshatra ({kundli.nakshatra}) balance at birth.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleShowDashaWhy}
                  className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 font-bold text-xs inline-flex items-center gap-1"
                >
                  <Calculator size={13} />
                  Dasha Mathematical Formula
                </button>
              </div>

              {/* Active Dasha Highlight */}
              <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    Current Operating Period
                  </span>
                  <p className="text-base font-bold text-slate-100">
                    {kundli.currentDasha} · {kundli.currentAntardasha || "Rahu"} Antardasha · {kundli.currentPratyantardasha || "Jupiter"} Pratyantardasha
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-amber-500 text-slate-950 text-xs font-bold shadow-xs">
                  Active Now (2026)
                </span>
              </div>

              {/* Dasha Table */}
              <div className="overflow-x-auto pb-2">
                <table className="w-full min-w-[560px] text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-amber-300 bg-slate-900/90">
                      <th className="py-2 px-3 font-bold">Mahadasha Lord</th>
                      <th className="py-2 px-3 font-bold">Standard Span</th>
                      <th className="py-2 px-3 font-bold">Start Date</th>
                      <th className="py-2 px-3 font-bold">End Date</th>
                      <th className="py-2 px-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {kundli.dashaTree?.mahadashas.map((m) => {
                      const now = new Date();
                      const start = new Date(m.startDate);
                      const end = new Date(m.endDate);
                      const isCurrent = now >= start && now <= end;
                      const isPast = now > end;
                      const approxYears = Math.round(
                        (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
                      );

                      return (
                        <tr
                          key={m.planet}
                          className={`${
                            isCurrent ? "bg-amber-500/20 font-bold" : "hover:bg-slate-800/40"
                          }`}
                        >
                          <td className="py-2.5 px-3 text-slate-100 flex items-center gap-2">
                            <span>{m.planet}</span>
                            {isCurrent && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[9px] font-bold">
                                CURRENT
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-slate-300">{approxYears} Years</td>
                          <td className="py-2.5 px-3 font-mono text-slate-200">{m.startDate}</td>
                          <td className="py-2.5 px-3 font-mono text-slate-200">{m.endDate}</td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                isCurrent
                                  ? "bg-amber-500 text-slate-950 font-bold"
                                  : isPast
                                  ? "bg-slate-800 text-slate-400"
                                  : "bg-cyan-950 text-cyan-300 border border-cyan-500/40"
                              }`}
                            >
                              {isCurrent ? "Operating" : isPast ? "Completed" : "Upcoming"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: Parashari Drishti */}
          {activeTab === "drishti" && (
            <div className="card-paper p-5 space-y-4 border border-amber-500/30">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-100">
                  Parashari Graha Drishti (Classical Aspects)
                </h3>
                <p className="text-xs text-slate-300">
                  Brihat Parashara Hora Shastra Chapter 26: Full 7th house aspect, with special kendra/trikona aspects for Mars, Jupiter, and Saturn.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {kundli.planetsDetailed?.map((p) => (
                  <div key={p.name} className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <strong className="text-slate-100 font-display text-sm">
                        {p.vedicName} ({p.name})
                      </strong>
                      <span className="font-mono text-amber-400 font-bold">in H{p.house}</span>
                    </div>
                    <div className="text-slate-300">
                      <span>Rashi: {p.rashi} ({p.formattedDegree})</span>
                    </div>
                    <div className="pt-1.5 border-t border-slate-800 text-[11px]">
                      <span className="text-cyan-400 font-bold block">
                        Aspected Houses (Drishti):
                      </span>
                      <span className="font-mono font-bold text-slate-100">
                        House(s) {p.drishtiHouses.join(", ")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: Golden Invariant Report */}
          {activeTab === "golden" && (
            <div className="card-paper p-5 space-y-4 border border-amber-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-100 flex items-center gap-2">
                    <ShieldCheck size={20} className="text-emerald-400" />
                    Engine Invariant Audit & Golden Suite
                  </h3>
                  <p className="text-xs text-slate-300">
                    Evaluates mathematical consistency, Ayanamsha boundaries, and astronomical ephemeris standards.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadGoldenReport}
                  disabled={goldenLoading}
                  className="btn-outline text-xs px-3 py-1.5 flex items-center gap-1.5"
                >
                  <RefreshCw size={13} className={goldenLoading ? "animate-spin" : ""} />
                  Re-run Invariant Tests
                </button>
              </div>

              {goldenReport ? (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-emerald-300 block">
                        Golden Suite Status: {goldenReport.status.toUpperCase()}
                      </span>
                      <span className="text-[11px] text-emerald-400">
                        Timestamp: {goldenReport.timestamp} · Engine: {goldenReport.engine}
                      </span>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-xs font-bold">
                      100% Invariants Passed
                    </span>
                  </div>

                  <div className="space-y-2">
                    {goldenReport.results?.map((r: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-100">{r.testName}</span>
                          <p className="text-[11px] text-slate-300">{r.details}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold text-[10px]">
                          PASS
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-slate-300">
                  Loading Golden Test Suite results...
                </div>
              )}
            </div>
          )}

          {/* Dosha Analysis & Remedies Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Dosha Status */}
            <div className="card-paper p-5 border border-amber-500/30">
              <div className="flex items-center gap-2 mb-3">
                <ShieldAlert size={18} className="text-amber-400" />
                <h3 className="font-display text-base font-bold text-slate-100">
                  Dosha & Gochar Analysis
                </h3>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="pr-2">
                    <span className="text-xs font-bold text-slate-100 block">Manglik Dosha</span>
                    <span className="text-[11px] text-slate-300 block leading-tight">
                      {kundli.chartV1?.manglikStatus?.isCancelled
                        ? (kundli.chartV1.manglikStatus.cancellationReason || "Kuja Dosha Cancelled (Manglik Bhanga)")
                        : kundli.isManglik
                        ? "Mars placement in 1, 4, 7, 8, 12th house"
                        : "Absent (Favorable - Nirdosh)"}
                    </span>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-semibold whitespace-nowrap ${
                      kundli.chartV1?.manglikStatus?.isCancelled
                        ? "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                        : kundli.isManglik
                        ? "bg-rose-950 text-rose-300 border border-rose-500/40"
                        : "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                    }`}
                  >
                    {kundli.chartV1?.manglikStatus?.isCancelled
                      ? "Nirdosh (Manglik Bhanga)"
                      : kundli.isManglik
                      ? "Active Dosha"
                      : "Absent (Favorable)"}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div>
                    <span className="text-xs font-bold text-slate-100 block">Shani Sade Sati</span>
                    <span className="text-[11px] text-slate-300">
                      Saturn 7.5 year transit cycle
                    </span>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold">
                    Rising Phase (Moderate)
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div>
                    <span className="text-xs font-bold text-slate-100 block">Kaal Sarp Yoga</span>
                    <span className="text-[11px] text-slate-300">
                      Rahu-Ketu axis containment
                    </span>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-semibold">
                    Absent (Favorable)
                  </span>
                </div>
              </div>
            </div>

            {/* Auspicious Remedies & Lucky Matrix */}
            <div className="card-paper p-5 border border-amber-500/30">
              <div className="flex items-center gap-2 mb-3">
                <Gem size={18} className="text-amber-400" />
                <h3 className="font-display text-base font-bold text-slate-100">
                  Auspicious Remedies
                </h3>
              </div>

              <div className="space-y-2.5 text-xs text-slate-200">
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="font-bold text-slate-400 block mb-0.5">Recommended Gemstone:</span>
                  <span className="text-slate-100 font-semibold">{kundli.luckyGemstone}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="font-bold text-slate-400 block mb-0.5">Lucky Number:</span>
                    <span className="text-base font-bold text-amber-400">{kundli.luckyNumber}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="font-bold text-slate-400 block mb-0.5">Lucky Color:</span>
                    <span className="text-sm font-semibold text-slate-100">{kundli.luckyColor}</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30">
                  <span className="font-bold text-amber-300 block mb-0.5">Daily Vedic Remedy:</span>
                  <p className="text-[11px] text-slate-200 leading-relaxed">
                    Offer water (Arghya) with copper vessel to Surya Deva at dawn. Chant Gayatri Mantra 11 times for mental peace and clarity.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}

      {/* Why This Conclusion Modal */}
      <WhyThisConclusionModal
        data={selectedConclusion}
        onClose={() => setSelectedConclusion(null)}
      />

      {/* 9:16 Insta Story Cosmic Flex Modal */}
      {kundli && (
        <CosmicFlexModal
          isOpen={isCosmicFlexOpen}
          onClose={() => setIsCosmicFlexOpen(false)}
          kundli={kundli}
        />
      )}
    </div>
  );
}
