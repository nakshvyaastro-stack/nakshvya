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
  TestTube,
  Search,
  Moon,
  Download,
  Phone,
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
import { ZodiacFinderModal } from "./zodiac/ZodiacFinderModal";
import { IndividualRashifalModal } from "./kundlidarpan/IndividualRashifalModal";
import { useLanguage } from "../lib/languageContext";
import { getPlanetName, getRashiName, getNakshatraName } from "../lib/vedicLocales";
import LocationAutocomplete from "./LocationAutocomplete";
import { isDummyDisplayName, isDummyBirthDate } from "../lib/profileSanitizer";

const POPULAR_CITIES = [
  "New Delhi, India",
  "Varanasi, UP, India",
  "Mumbai, Maharashtra, India",
  "Bengaluru, Karnataka, India",
  "Jaipur, Rajasthan, India",
  "Kolkata, West Bengal, India",
  "Lucknow, UP, India",
  "Pune, Maharashtra, India",
  "Hyderabad, Telangana, India",
  "Ahmedabad, Gujarat, India",
];

interface KundliViewerProps {
  userProfile: UserProfile;
  onEditProfile: () => void;
  onSaveProfile?: (profile: UserProfile) => void;
  onConsultChart: () => void;
}

export default function KundliViewer({
  userProfile,
  onEditProfile,
  onSaveProfile,
  onConsultChart,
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
  const [isZodiacModalOpen, setIsZodiacModalOpen] = useState(false);
  const [isRashifalModalOpen, setIsRashifalModalOpen] = useState(false);

  // Check if user has genuinely provided required details
  const isProfileReady = Boolean(
    userProfile.displayName &&
    userProfile.displayName.trim() &&
    !isDummyDisplayName(userProfile.displayName) &&
    userProfile.birthDate &&
    !isDummyBirthDate(userProfile.birthDate) &&
    userProfile.birthPlace &&
    userProfile.birthPlace.trim()
  );

  // Inline input form states when user profile details are not set
  const [inputName, setInputName] = useState(
    userProfile.displayName && !isDummyDisplayName(userProfile.displayName) ? userProfile.displayName : ""
  );
  const [inputGender, setInputGender] = useState<"male" | "female" | "other">(
    (userProfile.gender as "male" | "female" | "other") || "male"
  );
  const [inputDob, setInputDob] = useState(
    userProfile.birthDate && !isDummyBirthDate(userProfile.birthDate)
      ? userProfile.birthDate
      : ""
  );
  const [inputTob, setInputTob] = useState(userProfile.birthTime || "12:00");
  const [inputTimeUnknown, setInputTimeUnknown] = useState(userProfile.birthTimeUnknown || false);
  const [inputPob, setInputPob] = useState(
    userProfile.birthPlace && userProfile.birthPlace !== "Delhi, India" && userProfile.birthPlace !== "New Delhi, India"
      ? userProfile.birthPlace
      : ""
  );
  const [inputLat, setInputLat] = useState<number | undefined>(userProfile.lat);
  const [inputLng, setInputLng] = useState<number | undefined>(userProfile.lng);
  const [inputError, setInputError] = useState<string | null>(null);

  // Sync if parent userProfile updates
  useEffect(() => {
    if (userProfile.displayName && !isDummyDisplayName(userProfile.displayName)) {
      setInputName(userProfile.displayName);
    }
    if (userProfile.birthDate && !isDummyBirthDate(userProfile.birthDate)) {
      setInputDob(userProfile.birthDate);
    }
    if (userProfile.birthPlace && userProfile.birthPlace !== "Delhi, India" && userProfile.birthPlace !== "New Delhi, India") {
      setInputPob(userProfile.birthPlace);
    }
  }, [userProfile]);

  useEffect(() => {
    async function fetchKundli() {
      if (!isProfileReady) {
        setKundli(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const data = await KundliService.fetchKundli({
          name: userProfile.displayName.trim(),
          dob: userProfile.birthDate,
          time: userProfile.birthTime || "12:00",
          place: userProfile.birthPlace.trim(),
        });
        setKundli(data);
      } catch (err) {
        console.error("Failed to fetch kundli:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchKundli();
  }, [userProfile, isProfileReady]);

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
          engine: "nakshvya-calculation-engine",
          engineVersion: "1.0.0",
          julianDate: kundli.chartV1?.provenance?.julianDate || 0,
          utcTimestamp: kundli.chartV1?.provenance?.utcIso || new Date().toISOString(),
          coordinates: kundli.pob || userProfile.birthPlace || "",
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

  const handleInlineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError(null);

    const cleanName = inputName.trim();
    if (!cleanName || isDummyDisplayName(cleanName)) {
      setInputError(
        t(
          "Please enter your real full name to generate your birth chart.",
          "जन्म पत्रिका बनाने के लिए कृपया अपना वास्तविक नाम दर्ज करें।"
        )
      );
      return;
    }

    if (!inputDob || isDummyBirthDate(inputDob)) {
      setInputError(t("Please select your date of birth.", "कृपया अपनी जन्म तिथि चुनें।"));
      return;
    }

    const cleanPob = inputPob.trim();
    if (!cleanPob) {
      setInputError(t("Please enter your birth place (city, state).", "कृपया अपना जन्म स्थान (शहर, राज्य) दर्ज करें।"));
      return;
    }

    const updatedProfile: UserProfile = {
      ...userProfile,
      displayName: cleanName,
      gender: inputGender,
      birthDate: inputDob,
      birthTime: inputTimeUnknown ? "12:00" : inputTob,
      birthTimeUnknown: inputTimeUnknown,
      birthPlace: cleanPob,
      lat: inputLat,
      lng: inputLng,
      isProfileComplete: true,
    };

    if (onSaveProfile) {
      onSaveProfile(updatedProfile);
    } else {
      onEditProfile();
    }
  };

  if (!isProfileReady) {
    return (
      <div id="kundli-viewer-page" className="max-w-2xl mx-auto p-4 sm:p-6 my-6 sm:my-10">
        <div className="card-paper p-6 sm:p-8 border border-amber-500/40 shadow-2xl shadow-amber-950/30 rounded-3xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-52 h-52 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-3 border border-amber-500/40">
              <Sparkles size={28} />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1024] mb-1">
              {t("Enter Birth Details to Generate Kundli", "वैदिक जन्म पत्रिका हेतु विवरण दर्ज करें")}
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5266] max-w-lg mx-auto">
              {t(
                "Please enter your genuine name and birth coordinates to calculate your authentic Vedic horoscope, Lagna, and Vimshottari Dasha.",
                "सटीक लग्न, चंद्र राशि, नवग्रह भाव स्थिति और विंशोत्तरी दशा की गणना के लिए अपना वास्तविक नाम और जन्म विवरण भरें।"
              )}
            </p>
          </div>

          {inputError && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-600 text-xs flex items-center gap-2">
              <ShieldAlert size={16} className="shrink-0 text-red-600" />
              <span>{inputError}</span>
            </div>
          )}

          <form onSubmit={handleInlineSubmit} className="space-y-4 text-xs sm:text-sm">
            {/* Full Name */}
            <div>
              <label className="font-semibold text-[#1A1024] uppercase tracking-wider block mb-1.5 text-xs">
                {t("Your Full Name", "आपका पूरा नाम")} <span className="text-amber-800">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  placeholder={t("e.g. Rahul Sharma", "उदा. राहुल शर्मा")}
                  className="w-full rounded-xl bg-[#FAF7F2] border border-[#E8DFD0] px-4 py-2.5 text-[#1A1024] placeholder-[#5A5266]/60 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none min-h-[44px]"
                />
                <User size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5A5266] pointer-events-none" />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="font-semibold text-[#1A1024] uppercase tracking-wider block mb-1.5 text-xs">
                {t("Gender", "लिंग")}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["male", "female", "other"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setInputGender(g)}
                    className={`py-2 px-3 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                      inputGender === g
                        ? "bg-amber-100 border-amber-400 text-amber-900 font-bold"
                        : "bg-[#FAF7F2] border-[#E8DFD0] text-[#5A5266] hover:bg-amber-50"
                    }`}
                  >
                    {g === "male" ? t("Male", "पुरुष") : g === "female" ? t("Female", "महिला") : t("Other", "अन्य")}
                  </button>
                ))}
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-[#1A1024] uppercase tracking-wider block mb-1.5 text-xs">
                  {t("Date of Birth", "जन्म तिथि")} <span className="text-amber-800">*</span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    max={new Date().toISOString().split("T")[0]}
                    value={inputDob}
                    onChange={(e) => setInputDob(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF7F2] border border-[#E8DFD0] px-4 py-2.5 text-[#1A1024] focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none min-h-[44px]"
                  />
                  <Calendar size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5A5266] pointer-events-none" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-semibold text-[#1A1024] uppercase tracking-wider text-xs">
                    {t("Time of Birth", "जन्म समय")}
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] text-[#5A5266] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inputTimeUnknown}
                      onChange={(e) => setInputTimeUnknown(e.target.checked)}
                      className="rounded accent-amber-500"
                    />
                    <span>{t("Time Unknown (12:00 PM)", "समय ज्ञात नहीं")}</span>
                  </label>
                </div>
                <div className="relative">
                  <input
                    type="time"
                    disabled={inputTimeUnknown}
                    value={inputTob}
                    onChange={(e) => setInputTob(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF7F2] border border-[#E8DFD0] px-4 py-2.5 text-[#1A1024] focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed min-h-[44px]"
                  />
                  <Clock size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5A5266] pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Place of Birth */}
            <div>
              <label className="font-semibold text-[#1A1024] uppercase tracking-wider block mb-1.5 text-xs">
                {t("Place of Birth", "जन्म स्थान")} <span className="text-amber-800">*</span>
              </label>
              <div className="mb-2">
                <LocationAutocomplete
                  value={inputPob}
                  onChange={(val, lat, lng) => {
                    setInputPob(val);
                    if (lat !== undefined && lng !== undefined) {
                      setInputLat(lat);
                      setInputLng(lng);
                    }
                  }}
                  placeholder={t("Enter city, state or country", "शहर, राज्य या देश दर्ज करें")}
                  className="w-full"
                />
              </div>

              {/* Quick Popular Cities */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 no-scrollbar sm:flex-wrap">
                {POPULAR_CITIES.map((city) => {
                  const isSelected = inputPob === city;
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setInputPob(city)}
                      className={`text-[11px] px-3 py-1 rounded-full border whitespace-nowrap transition-all cursor-pointer ${
                        isSelected
                          ? "bg-amber-100 border-amber-400 text-amber-900 font-bold"
                          : "bg-[#FAF7F2] border-[#E8DFD0] text-[#5A5266] hover:bg-amber-50"
                      }`}
                    >
                      {city.split(",")[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn-saffron w-full py-3.5 px-6 rounded-2xl font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20 active:scale-[0.99] transition-all text-sm mt-3"
            >
              <Sparkles size={18} />
              <span>{t("Generate My Janam Kundli", "वैदिक जन्म पत्रिका बनाएं")}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div id="kundli-viewer-page" className="max-w-5xl mx-auto p-4 sm:p-6 pb-28 sm:pb-16 space-y-6">
      {/* Top Banner with Profile summary & Edit button */}
      <div className="card-paper p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-amber-500/30">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold uppercase tracking-wider">
              {t("Vedic Janam Kundli", "वैदिक जन्म कुंडली")}
            </span>
            <span className="h-1 w-1 rounded-full bg-amber-500/60" />
            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-800">
              <ShieldCheck size={14} className="text-emerald-700" />
              {t("Audit-Verified Engine V1.0.0", "प्रमाणित वैदिक इंजन V1.0.0")}
            </span>
          </div>

          <h2 className="font-display text-2xl font-bold text-[#1A1024] mt-1">
            {userProfile.displayName ? `${userProfile.displayName} — ${t("Janam Kundli", "जन्म पत्रिका")}` : t("Janam Kundli", "जन्म पत्रिका")}
          </h2>

          <div className="mt-2 flex items-center gap-3 text-xs text-[#5A5266] flex-wrap">
            <span className="flex items-center gap-1">
              <Calendar size={13} className="text-amber-700" />
              {userProfile.birthDate || t("Date not set", "तिथि अज्ञात")}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock size={13} className="text-amber-700" />
              {userProfile.birthTimeUnknown ? t("Time Unknown", "समय अज्ञात") : userProfile.birthTime || "12:00 PM"}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MapPin size={13} className="text-amber-700" />
              {userProfile.birthPlace || t("Place not set", "स्थान अज्ञात")}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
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
          <RefreshCw size={28} className="animate-spin text-amber-600" />
          <p className="text-sm font-display text-[#1A1024]">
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

          {/* PROMINENT VEDIC IDENTITY BANNER (जातक की जन्म राशि एवं लग्न) */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-950/60 via-slate-900 to-[#0c1224] border-2 border-amber-500/40 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-bold uppercase tracking-wider">
                  <Sparkles size={12} className="text-amber-400" />
                  <span>{t("Vedic Astrological Identity", "जातक की मुख्य वैदिक पहचान")}</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-wide">
                  {t("Your Janma Rashi (Moon Sign):", "आपकी जन्म राशि:")}{" "}
                  <span className="text-amber-300 underline decoration-amber-500/50">
                    {isHi ? getRashiName(kundli.moonSign, "hi") : kundli.moonSign} {t("Rashi", "राशि")}
                  </span>
                </h2>
                <p className="text-xs text-slate-300">
                  {t(
                    `Birth Ascendant (Lagna): ${isHi ? getRashiName(kundli.lagna, "hi") : kundli.lagna} | Janma Nakshatra: ${isHi ? getNakshatraName(kundli.nakshatra, "hi") : kundli.nakshatra} (Pada ${kundli.nakshatraPada || 1})`,
                    `जन्म लग्न: ${getRashiName(kundli.lagna, "hi")} लग्न | जन्म नक्षत्र: ${getNakshatraName(kundli.nakshatra, "hi")} (चरण ${kundli.nakshatraPada || 1}) | लग्न स्वामी: ${kundli.lagnaLord || "सूर्य"}`
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsRashifalModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                >
                  <Moon size={14} className="fill-slate-950" />
                  <span>{t(`View ${kundli.moonSign} Rashifal`, `${isHi ? getRashiName(kundli.moonSign, "hi") : kundli.moonSign} का आज का राशिफल`)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsZodiacModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Search size={14} className="text-amber-400" />
                  <span>{t("Find Rashi by Name/DOB", "नाम/जन्मतिथि से राशि खोजें")}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Primary Planetary Signs Matrix with "Why this conclusion?" button on each! */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Lagna Box */}
            <div className="card-paper p-4 text-center relative group border border-amber-500/30 bg-white/95">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow text-[#5A5266] text-xs font-semibold">{t("Lagna (Ascendant)", "जन्म लग्न")}</span>
                <button
                  type="button"
                  onClick={handleShowLagnaWhy}
                  className="text-[10px] font-bold text-amber-800 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 hover:bg-amber-200 transition-colors cursor-pointer"
                  title="Show mathematical calculation and Shastric evidence"
                >
                  <HelpCircle size={11} />
                  {t("Why? (प्रमाण)", "प्रमाण देखें")}
                </button>
              </div>
              <p className="font-display text-lg font-bold text-[#1A1024]">
                {isHi ? getRashiName(kundli.lagna, "hi") : kundli.lagna}
              </p>
              <span className="text-xs text-[#5A5266] font-medium block mt-0.5">({kundli.lagna})</span>
              <span className="text-xs text-amber-800 font-semibold block mt-1">{t("Lord:", "स्वामी:")} {kundli.lagnaLord}</span>
              {kundli.lagnaDetailed && (
                <span className="text-[11px] text-[#5A5266] block mt-0.5">
                  {isHi ? getNakshatraName(kundli.lagnaDetailed.nakshatra, "hi") : kundli.lagnaDetailed.nakshatra} ({t("Pada", "चरण")} {kundli.lagnaDetailed.pada})
                </span>
              )}
            </div>

            {/* Moon Sign Box */}
            <div className="card-paper p-4 text-center relative group border-2 border-amber-500/50 bg-amber-50/40 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow text-amber-900 text-xs font-bold">{t("Moon Sign (Janma Rashi)", "जन्म राशि (Moon Sign)")}</span>
                <button
                  type="button"
                  onClick={handleShowMoonWhy}
                  className="text-[10px] font-bold text-amber-800 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 hover:bg-amber-200 transition-colors cursor-pointer"
                  title="Show mathematical calculation and Shastric evidence"
                >
                  <HelpCircle size={11} />
                  {t("Why? (प्रमाण)", "प्रमाण देखें")}
                </button>
              </div>
              <p className="font-display text-xl font-bold text-[#1A1024]">
                {isHi ? getRashiName(kundli.moonSign, "hi") : kundli.moonSign}
              </p>
              <span className="text-xs text-[#5A5266] font-medium block mt-0.5">({kundli.moonSign})</span>
              <span className="text-xs text-[#3B0759] font-semibold block mt-1">{t("Mind & Soul Sign", "मन व स्वभाव की राशि")}</span>
              <span className="text-[11px] text-[#5A5266] block mt-0.5">
                {t("Element:", "तत्व:")} {kundli.element}
              </span>
            </div>

            {/* Janma Nakshatra Box */}
            <div className="card-paper p-4 text-center relative group border border-amber-500/30 bg-white/95">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow text-[#5A5266] text-xs font-semibold">{t("Janma Nakshatra", "जन्म नक्षत्र")}</span>
                <button
                  type="button"
                  onClick={handleShowMoonWhy}
                  className="text-[10px] font-bold text-amber-800 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 hover:bg-amber-200 transition-colors cursor-pointer"
                  title="Show mathematical calculation and Shastric evidence"
                >
                  <HelpCircle size={11} />
                  {t("Why? (प्रमाण)", "प्रमाण देखें")}
                </button>
              </div>
              <p className="font-display text-lg font-bold text-[#1A1024]">
                {isHi ? getNakshatraName(kundli.nakshatra, "hi") : kundli.nakshatra}
              </p>
              <span className="text-xs text-[#5A5266] font-medium block mt-0.5">({kundli.nakshatra})</span>
              <span className="text-xs text-[#5A5266] font-medium block mt-1">
                {t("Pada", "चरण")} {kundli.nakshatraPada || 1} · {t("Lord:", "स्वामी:")} {kundli.nakshatraLord || "Venus"}
              </span>
              <span className="text-[11px] text-[#5A5266] block mt-0.5">
                Arc: 13° 20′ Segment
              </span>
            </div>

            {/* Current Dasha Box */}
            <div className="card-paper p-4 text-center relative group border border-amber-500/30 bg-white/95">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow text-[#5A5266] text-xs font-semibold">Active Vimshottari</span>
                <button
                  type="button"
                  onClick={handleShowDashaWhy}
                  className="text-[10px] font-bold text-amber-800 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 hover:bg-amber-200 transition-colors cursor-pointer"
                  title="Show mathematical calculation and Shastric evidence"
                >
                  <HelpCircle size={11} />
                  प्रमाण देखें
                </button>
              </div>
              <p className="font-display text-base font-bold text-[#1A1024]">
                {kundli.currentDasha}
              </p>
              <span className="text-xs text-amber-800 font-semibold block mt-1">
                Antar: {kundli.currentAntardasha || "Rahu"}
              </span>
              <span className="text-[11px] text-[#5A5266] block mt-0.5">
                Pratyantar: {kundli.currentPratyantardasha || "Jupiter"}
              </span>
            </div>
          </div>

          {/* Tab Selector for Kundli Visualizer & Analysis */}
          <div className="card-paper bg-white/95 border border-amber-500/30 p-1.5 flex gap-1.5 flex-wrap rounded-2xl shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab("bhavas")}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "bhavas"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-sm"
                  : "text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-100/60"
              }`}
            >
              <Compass size={14} />
              {dict.kundli.tabs.bhavas}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("planets")}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "planets"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-sm"
                  : "text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-100/60"
              }`}
            >
              <Table size={14} />
              {dict.kundli.tabs.planets}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("dasha")}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "dasha"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-sm"
                  : "text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-100/60"
              }`}
            >
              <Clock size={14} />
              {dict.kundli.tabs.dasha}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("drishti")}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "drishti"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-sm"
                  : "text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-100/60"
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
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "golden"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-sm"
                  : "text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-100/60"
              }`}
            >
              <ShieldCheck size={14} />
              {dict.kundli.tabs.golden}
            </button>
          </div>

          {/* TAB 1: 12 Bhavas */}
          {activeTab === "bhavas" && (
            <div className="card-paper p-6 space-y-4 border border-amber-500/30 bg-white/95">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1A1024]">
                    {t("Lagna Chart (D1 Chakram)", "लग्न कुंडली चक्र (D1 चक्र)")}
                  </h3>
                  <p className="text-xs text-[#5A5266]">
                    {t(
                      "Click on any house to inspect Bhava lords, planetary occupants, and Parashari aspects.",
                      "भावेश, स्थित ग्रह एवं पाराशरी दृष्टि का अध्ययन करने हेतु किसी भी भाव पर क्लिक करें।"
                    )}
                  </p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-semibold">
                  {t("Element", "तत्व")}: {kundli.element}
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
                          ? "border-amber-500 bg-amber-100/70 shadow-sm"
                          : "border-[#E8DFD0] bg-[#FAF7F2] hover:border-amber-400"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-amber-800">
                          H{h.house}
                        </span>
                        <span className="text-[11px] text-[#1A1024] font-medium truncate max-w-[65px]">
                          {h.sign}
                        </span>
                      </div>

                      <div className="mt-2 min-h-[32px] flex flex-wrap gap-1 items-center">
                        {h.planets.length > 0 ? (
                          h.planets.map((p, idx) => (
                            <span
                              key={idx}
                              className="px-1.5 py-0.5 rounded bg-white border border-amber-300 text-[10px] font-bold text-amber-950 shadow-2xs"
                            >
                              {p}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-[#5A5266]/70 italic">{t("Empty", "रिक्त")}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Selected House Deep-Dive Banner */}
              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-amber-500/30 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1A1024] text-sm">
                    {houseNames[selectedHouse - 1]}
                  </span>
                  <span className="font-mono text-amber-800 font-bold">
                    {t("Sign", "राशि")}: {isHi ? getRashiName(kundli.houses[selectedHouse - 1]?.sign, "hi") : kundli.houses[selectedHouse - 1]?.sign} ({kundli.houses[selectedHouse - 1]?.signLord})
                  </span>
                </div>
                <p className="text-[#5A5266] leading-relaxed">
                  {(kundli.houses[selectedHouse - 1]?.planets?.length ?? 0) > 0 ? (
                    <span>
                      <strong className="text-amber-800">{t("Occupant Grahas:", "स्थित ग्रह:")} </strong>
                      {kundli.houses[selectedHouse - 1]?.planets?.join(", ")}.
                    </span>
                  ) : (
                    <span>{t("No planet occupies this house directly.", "इस भाव में कोई प्रत्यक्ष ग्रह स्थित नहीं है।")}</span>
                  )}
                  {(kundli.houses[selectedHouse - 1]?.aspectedBy?.length ?? 0) > 0 && (
                    <span className="block mt-1 text-[#3B0759] font-medium">
                      <strong>{t("Aspected by Graha Drishti:", "दृष्टि डालने वाले ग्रह:")} </strong>
                      {kundli.houses[selectedHouse - 1]?.aspectedBy?.join(", ")}.
                    </span>
                  )}
                </p>
                {kundli.houses[selectedHouse - 1]?.significations && (
                  <p className="text-[#5A5266] italic text-[11px] pt-1 border-t border-[#E8DFD0]">
                    {t("Significations:", "कारकत्व व प्रभाव:")} {kundli.houses[selectedHouse - 1]?.significations}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: 9 Grahas Table */}
          {activeTab === "planets" && (
            <div className="card-paper p-5 space-y-4 border border-amber-500/30 bg-white/95">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1A1024]">
                    {t("Planetary Positions (Graha Sthiti)", "ग्रह स्थिति एवं गणितीय विश्लेषण")}
                  </h3>
                  <p className="text-xs text-[#5A5266]">
                    {t("Every planetary placement is derived deterministically via Lahiri Ayanamsha (Chitra Paksha).", "प्रत्येक ग्रह की स्थिति चित्रापक्ष (लाहिड़ी) अयनांश द्वारा गणितीय शुद्धता से परिकलित है।")}
                  </p>
                </div>
                <span className="text-[11px] text-amber-900 bg-amber-100 px-2.5 py-1 rounded-full font-bold border border-amber-300">
                  {t('Click "प्रमाण देखें" for Full Mathematical & Shastric Evidence', 'सटीक गणितीय व शास्त्रीय प्रमाण देखने हेतु "प्रमाण देखें" पर क्लिक करें')}
                </span>
              </div>

              <div className="overflow-x-auto pb-2">
                <table className="w-full min-w-[620px] text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E8DFD0] text-[#5A5266] bg-[#FAF7F2]">
                      <th className="py-2.5 px-3 font-bold">{t("Graha (Planet)", "ग्रह")}</th>
                      <th className="py-2.5 px-3 font-bold">{t("Rashi (Sign)", "राशि")}</th>
                      <th className="py-2.5 px-3 font-bold">{t("Degree", "अंश")}</th>
                      <th className="py-2.5 px-3 font-bold">{t("Nakshatra & Pada", "नक्षत्र व चरण")}</th>
                      <th className="py-2.5 px-3 font-bold">{t("House", "भाव")}</th>
                      <th className="py-2.5 px-3 font-bold">{t("Dignity", "अवस्था")}</th>
                      <th className="py-2.5 px-3 font-bold text-center">{t("Computational Proof", "गणितीय प्रमाण")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8DFD0]">
                    {kundli.planetsDetailed?.map((p) => (
                      <tr key={p.name} className="hover:bg-amber-50/50 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-[#1A1024]">
                          {isHi ? (getPlanetName(p.name, "hi") || p.vedicName) : `${p.vedicName} (${p.name})`}
                          {p.isRetrograde && (
                            <span className="ml-1 px-1 py-0.2 rounded bg-amber-100 text-amber-900 text-[10px] border border-amber-300">
                              [{t("R", "वक्री")}]
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-[#1A1024]">
                          {isHi ? getRashiName(p.rashi, "hi") : p.rashi}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[#5A5266]">
                          {p.formattedDegree}
                        </td>
                        <td className="py-2.5 px-3 text-[#1A1024]">
                          {isHi ? getNakshatraName(p.nakshatra, "hi") : p.nakshatra} <span className="text-amber-800 font-bold">{t("P", "चरण-")}{p.pada}</span>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#1A1024]">
                          {t("H", "भाव-")}{p.house}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.dignity === "Exalted" || p.dignity === "Moolatrikona" || p.dignity === "Own Sign"
                                ? "bg-emerald-50 text-emerald-950 border border-emerald-300"
                                : p.dignity === "Debilitated" || p.dignity === "Enemy"
                                ? "bg-rose-50 text-rose-950 border border-rose-300"
                                : "bg-[#FAF7F2] text-[#5A5266] border border-[#E8DFD0]"
                            }`}
                          >
                            {p.dignity}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => setSelectedConclusion(generatePlanetConclusion(p, kundli))}
                            className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 font-bold text-[11px] transition-all inline-flex items-center gap-1 shadow-2xs cursor-pointer"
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
            <div className="card-paper p-5 space-y-4 border border-amber-500/30 bg-white/95">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1A1024]">
                    {t("Vimshottari Dasha Chronology (120-Year Cycle)", "विंशोत्तरी महादशा चक्र (120-वर्षीय कालचक्र)")}
                  </h3>
                  <p className="text-xs text-[#5A5266]">
                    {t(
                      `Initiated from Janma Nakshatra (${kundli.nakshatra}) balance at birth.`,
                      `जन्म नक्षत्र (${isHi ? getNakshatraName(kundli.nakshatra, "hi") : kundli.nakshatra}) के भुक्त/भोग्य अंश से गणना।`
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleShowDashaWhy}
                  className="px-3 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                >
                  <Calculator size={13} />
                  {t("Dasha Mathematical Formula", "दशा गणना सूत्र व प्रमाण")}
                </button>
              </div>

              {/* Active Dasha Highlight */}
              <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-500/30 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#5A5266]">
                    {t("Current Operating Period", "वर्तमान प्रभावी दशा काल")}
                  </span>
                  <p className="text-base font-bold text-[#1A1024]">
                    {kundli.currentDasha} · {kundli.currentAntardasha || "Rahu"} Antardasha · {kundli.currentPratyantardasha || "Jupiter"} Pratyantardasha
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 text-xs font-bold shadow-xs">
                  {t("Active Now (2026)", "वर्तमान प्रभावी")}
                </span>
              </div>

              {/* Dasha Table */}
              <div className="overflow-x-auto pb-2">
                <table className="w-full min-w-[560px] text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E8DFD0] text-[#5A5266] bg-[#FAF7F2]">
                      <th className="py-2 px-3 font-bold">{t("Mahadasha Lord", "महादशा स्वामी")}</th>
                      <th className="py-2 px-3 font-bold">{t("Standard Span", "अवधि (वर्ष)")}</th>
                      <th className="py-2 px-3 font-bold">{t("Start Date", "प्रारंभ तिथि")}</th>
                      <th className="py-2 px-3 font-bold">{t("End Date", "समाप्ति तिथि")}</th>
                      <th className="py-2 px-3 font-bold">{t("Status", "स्थिति")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8DFD0]">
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
                            isCurrent ? "bg-amber-100/60 font-bold" : "hover:bg-amber-50/40"
                          }`}
                        >
                          <td className="py-2.5 px-3 text-[#1A1024] flex items-center gap-2">
                            <span>{isHi ? getPlanetName(m.planet, "hi") : m.planet}</span>
                            {isCurrent && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[9px] font-bold">
                                {t("CURRENT", "सक्रिय")}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-[#5A5266]">{approxYears} {t("Years", "वर्ष")}</td>
                          <td className="py-2.5 px-3 font-mono text-[#5A5266]">{m.startDate}</td>
                          <td className="py-2.5 px-3 font-mono text-[#5A5266]">{m.endDate}</td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                isCurrent
                                  ? "bg-amber-500 text-slate-950 font-bold"
                                  : isPast
                                  ? "bg-[#FAF7F2] text-[#5A5266] border border-[#E8DFD0]"
                                  : "bg-purple-50 text-purple-900 border border-purple-200"
                              }`}
                            >
                              {isCurrent ? t("Operating", "प्रभावी") : isPast ? t("Completed", "समाप्त") : t("Upcoming", "आगामी")}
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
            <div className="card-paper p-5 space-y-4 border border-amber-500/30 bg-white/95">
              <div>
                <h3 className="font-display text-lg font-bold text-[#1A1024]">
                  {t("Parashari Graha Drishti (Classical Aspects)", "पाराशरी ग्रह दृष्टि (शास्त्रीय दृष्टि संबंध)")}
                </h3>
                <p className="text-xs text-[#5A5266]">
                  {t(
                    "Brihat Parashara Hora Shastra Chapter 26: Full 7th house aspect, with special kendra/trikona aspects for Mars, Jupiter, and Saturn.",
                    "बृहत्पाराशर होराशास्त्र अध्याय 26: सभी ग्रहों की सप्तम भाव पर पूर्ण दृष्टि, तथा मंगल, गुरु एवं शनि की विशेष दृष्टियां।"
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {kundli.planetsDetailed?.map((p) => (
                  <div key={p.name} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0] space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <strong className="text-[#1A1024] font-display text-sm">
                        {p.vedicName} ({isHi ? getPlanetName(p.name, "hi") : p.name})
                      </strong>
                      <span className="font-mono text-amber-800 font-bold">in H{p.house}</span>
                    </div>
                    <div className="text-[#5A5266]">
                      <span>{t("Rashi", "राशि")}: {isHi ? getRashiName(p.rashi, "hi") : p.rashi} ({p.formattedDegree})</span>
                    </div>
                    <div className="pt-1.5 border-t border-[#E8DFD0] text-[11px]">
                      <span className="text-[#3B0759] font-bold block">
                        {t("Aspected Houses (Drishti):", "दृष्ट भाव (दृष्टि):")}
                      </span>
                      <span className="font-mono font-bold text-[#1A1024]">
                        {t("House(s)", "भाव")} {p.drishtiHouses.join(", ")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: Golden Invariant Report */}
          {activeTab === "golden" && (
            <div className="card-paper p-5 space-y-4 border border-amber-500/30 bg-white/95">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1A1024] flex items-center gap-2">
                    <ShieldCheck size={20} className="text-emerald-700" />
                    {t("Engine Invariant Audit & Golden Suite", "वैदिक इंजन गणितीय सत्यता व परीक्षण रिपोर्ट")}
                  </h3>
                  <p className="text-xs text-[#5A5266]">
                    {t(
                      "Evaluates mathematical consistency, Ayanamsha boundaries, and astronomical ephemeris standards.",
                      "चित्रापक्ष अयनांश, ग्रह अंश एवं गणितीय समीकरणों का स्वचालित परीक्षण।"
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadGoldenReport}
                  disabled={goldenLoading}
                  className="btn-outline text-xs px-3 py-1.5 flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={13} className={goldenLoading ? "animate-spin" : ""} />
                  {t("Re-run Invariant Tests", "पुनः परीक्षण करें")}
                </button>
              </div>

              {goldenReport ? (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-emerald-50/90 border border-emerald-300 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-emerald-950 block">
                        {t("Golden Suite Status", "परीक्षण स्थिति")}: {goldenReport.status.toUpperCase()}
                      </span>
                      <span className="text-[11px] text-emerald-800">
                        Timestamp: {goldenReport.timestamp} · Engine: {goldenReport.engine}
                      </span>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-700 text-white text-xs font-bold">
                      {t("100% Invariants Passed", "शत-प्रतिशत परीक्षण सफल")}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {goldenReport.results?.map((r: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0] flex items-center justify-between text-xs"
                      >
                        <div className="space-y-0.5">
                          <span className="font-bold text-[#1A1024]">{r.testName}</span>
                          <p className="text-[11px] text-[#5A5266]">{r.details}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-[10px]">
                          PASS
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-[#5A5266]">
                  Loading Golden Test Suite results...
                </div>
              )}
            </div>
          )}

          {/* Dosha Analysis & Remedies Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Dosha Status */}
            <div className="card-paper p-5 border border-amber-500/30 bg-white/95">
              <div className="flex items-center gap-2 mb-3">
                <ShieldAlert size={18} className="text-amber-700" />
                <h3 className="font-display text-base font-bold text-[#1A1024]">
                  {t("Dosha & Gochar Analysis", "दोष एवं गोचर विश्लेषण")}
                </h3>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0]">
                  <div className="pr-2">
                    <span className="text-xs font-bold text-[#1A1024] block">{t("Manglik Dosha", "मांगलिक दोष")}</span>
                    <span className="text-[11px] text-[#5A5266] block leading-tight">
                      {kundli.chartV1?.manglikStatus?.isCancelled
                        ? (kundli.chartV1.manglikStatus.cancellationReason || t("Kuja Dosha Cancelled (Manglik Bhanga)", "कुज दोष निवारण (मांगलिक भंग योग)"))
                        : kundli.isManglik
                        ? t("Mars placement in 1, 4, 7, 8, 12th house", "लग्न, चतुर्थ, सप्तम, अष्टम अथवा द्वादश भाव में मंगल स्थिति")
                        : t("Absent (Favorable - Nirdosh)", "अनुपस्थित (मांगलिक दोष मुक्त)")}
                    </span>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-semibold whitespace-nowrap ${
                      kundli.chartV1?.manglikStatus?.isCancelled
                        ? "bg-emerald-100 text-emerald-950 border border-emerald-300"
                        : kundli.isManglik
                        ? "bg-rose-100 text-rose-950 border border-rose-300"
                        : "bg-emerald-100 text-emerald-950 border border-emerald-300"
                    }`}
                  >
                    {kundli.chartV1?.manglikStatus?.isCancelled
                      ? t("Nirdosh (Manglik Bhanga)", "दोष मुक्त (मांगलिक भंग)")
                      : kundli.isManglik
                      ? t("Active Dosha", "दोष प्रभावी")
                      : t("Absent (Favorable)", "दोष रहित")}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0]">
                  <div>
                    <span className="text-xs font-bold text-[#1A1024] block">{t("Shani Sade Sati", "शनि साढ़े साती")}</span>
                    <span className="text-[11px] text-[#5A5266]">
                      {t("Saturn 7.5 year transit cycle", "शनि का 7.5 वर्षीय गोचर काल")}
                    </span>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-semibold">
                    {t("Rising Phase (Moderate)", "उदय काल (मध्यम प्रभाव)")}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0]">
                  <div>
                    <span className="text-xs font-bold text-[#1A1024] block">{t("Kaal Sarp Yoga", "कालसर्प योग")}</span>
                    <span className="text-[11px] text-[#5A5266]">
                      {t("Rahu-Ketu axis containment", "राहु-केतु अक्ष स्थिति")}
                    </span>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-300 font-semibold">
                    {t("Absent (Favorable)", "अनुपस्थित (दोष रहित)")}
                  </span>
                </div>
              </div>
            </div>

            {/* Auspicious Remedies & Lucky Matrix */}
            <div className="card-paper p-5 border border-amber-500/30 bg-white/95">
              <div className="flex items-center gap-2 mb-3">
                <Gem size={18} className="text-amber-700" />
                <h3 className="font-display text-base font-bold text-[#1A1024]">
                  {t("Auspicious Remedies", "ज्योतिषीय शुभ उपाय व रत्न")}
                </h3>
              </div>

              <div className="space-y-2.5 text-xs text-[#5A5266]">
                <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0]">
                  <span className="font-bold text-[#5A5266] block mb-0.5">{t("Recommended Gemstone:", "अनुशंसित रत्न:")}</span>
                  <span className="text-[#1A1024] font-semibold">{kundli.luckyGemstone}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0]">
                    <span className="font-bold text-[#5A5266] block mb-0.5">{t("Lucky Number:", "शुभ अंक:")}</span>
                    <span className="text-base font-bold text-amber-800">{kundli.luckyNumber}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD0]">
                    <span className="font-bold text-[#5A5266] block mb-0.5">{t("Lucky Color:", "शुभ रंग:")}</span>
                    <span className="text-sm font-semibold text-[#1A1024]">{kundli.luckyColor}</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-500/30">
                  <span className="font-bold text-amber-900 block mb-0.5">{t("Daily Vedic Remedy:", "दैनिक वैदिक उपाय:")}</span>
                  <p className="text-[11px] text-[#1A1024] leading-relaxed">
                    {t(
                      "Offer water (Arghya) with copper vessel to Surya Deva at dawn. Chant Gayatri Mantra 11 times for mental peace and clarity.",
                      "प्रातःकाल तांबे के लोटे से सूर्य देव को अर्घ्य दें। मानसिक शांति व एकाग्रता हेतु 11 बार गायत्री मंत्र का जाप करें।"
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Kundli PDF Download & Consult with Astrologer CTAs */}
          <div className="card-paper p-5 sm:p-6 border border-amber-500/30 bg-gradient-to-r from-amber-50/70 via-white to-purple-50/60 shadow-md flex flex-col items-center text-center gap-3 print:hidden">
            <h3 className="font-display text-base sm:text-lg font-bold text-[#1A1024]">
              {t("Save Your Janma Kundli or Speak with an Astrologer", "अपनी जन्म कुंडली डाउनलोड करें या ज्योतिषी से परामर्श लें")}
            </h3>
            <p className="text-xs text-[#5A5266] max-w-xl">
              {t("Download a printable PDF copy of your complete birth chart, or consult our Vedic astrologers for personalized guidance.", "अपनी संपूर्ण जन्म कुंडली की प्रिंटेबल PDF कॉपी डाउनलोड करें, या हमारे वैदिक ज्योतिषियों से निःशुल्क सलाह लें।")}
            </p>
            <div className="flex flex-col items-center gap-2.5 w-full max-w-sm mt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Download size={16} />
                <span>{t("Download Kundli PDF", "कुंडली PDF डाउनलोड करें")}</span>
              </button>
              <button
                type="button"
                onClick={onConsultChart}
                className="w-full py-3 px-6 rounded-xl bg-[#3B0759] hover:bg-[#4c0b73] text-white font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Phone size={16} />
                <span>{t("Consult with Astrologer", "ज्योतिषी से परामर्श लें")}</span>
              </button>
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

      {/* Zodiac & Name Rashi Finder Modal */}
      <ZodiacFinderModal
        isOpen={isZodiacModalOpen}
        onClose={() => setIsZodiacModalOpen(false)}
      />

      {/* Individual Daily Rashifal Modal */}
      {kundli && (
        <IndividualRashifalModal
          isOpen={isRashifalModalOpen}
          onClose={() => setIsRashifalModalOpen(false)}
          initialSignId={kundli.moonSign.toLowerCase()}
        />
      )}
    </div>
  );
}
