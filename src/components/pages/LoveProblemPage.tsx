import React, { useState, useEffect } from "react";
import {
  Heart,
  HeartHandshake,
  HeartCrack,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  Check,
  ChevronDown,
  ChevronUp,
  MapPin,
  User,
  Calendar,
  Clock,
  ArrowRight,
  Flame,
  HelpCircle,
  MessageCircle,
  Share2,
  Lock,
  RefreshCw,
  AlertCircle,
  ThumbsUp,
  Compass,
  ScrollText,
  Phone,
  Eye,
  CheckCircle2,
  CalendarDays,
  Target,
  Download,
} from "lucide-react";
import type {
  PageRoute,
  UserProfile,
  LoveProblemInput,
  LoveProblemResult,
  LoveProblemCategory,
  LoveTimeline,
  LoveContactStatus,
} from "../../types";
import { diagnoseLoveProblem } from "../../lib/vedicEngine/loveProblemEngine";
import { updateSEO } from "../../lib/seo";
import { useLanguage } from "../../lib/languageContext";
import { evaluateFeatureAccess, recordUserGeneration } from "../../lib/featurePricingStore";

interface LoveProblemPageProps {
  onNavigate: (route: PageRoute) => void;
  userProfile?: UserProfile;
  freeCredits?: number;
  paidCredits?: number;
  onDeductCredits?: (amount: number) => boolean;
  onOpenWallet?: () => void;
}

export const LoveProblemPage: React.FC<LoveProblemPageProps> = ({
  onNavigate,
  userProfile,
  freeCredits = 150,
  paidCredits = 0,
  onDeductCredits,
  onOpenWallet,
}) => {
  const { dict, t, isHi } = useLanguage();

  // User input states
  const [userName, setUserName] = useState(userProfile?.displayName || "");
  const [userGender, setUserGender] = useState<"male" | "female" | "other">(
    userProfile?.gender || "male"
  );
  const [userDob, setUserDob] = useState(userProfile?.birthDate || "");
  const [userTob, setUserTob] = useState(userProfile?.birthTime || "12:00");
  const [userPob, setUserPob] = useState(userProfile?.birthPlace || "");

  // Partner input states
  const [hasPartnerDetails, setHasPartnerDetails] = useState(false);
  const [partnerName, setPartnerName] = useState("");
  const [partnerGender, setPartnerGender] = useState<"male" | "female" | "other">(
    userGender === "male" ? "female" : "male"
  );
  const [partnerDob, setPartnerDob] = useState("");
  const [partnerTob, setPartnerTob] = useState("12:00");
  const [partnerPob, setPartnerPob] = useState("");

  // Problem configuration states
  const [category, setCategory] = useState<LoveProblemCategory>("breakup_nocontact");
  const [timeline, setTimeline] = useState<LoveTimeline>("1_to_3_months");
  const [contactStatus, setContactStatus] = useState<LoveContactStatus>("no_contact");
  const [customNotes, setCustomNotes] = useState("");

  // Calculation & Results
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [result, setResult] = useState<LoveProblemResult | null>(null);
  const [expandedFactorIdx, setExpandedFactorIdx] = useState<number | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    updateSEO({
      title: "Love Problems & Relationship Fact-Check Online: Vedic Astrology Diagnosis — Nakshvya",
      description:
        "Accurate Vedic Relationship Diagnosis & Breakup Fact-Check. Get real Parashari calculations on 5th & 7th bhavas, Dasha timing, and authentic remedies.",
      canonicalPath: "/love-problem",
      keywords: [
        "love problem solution",
        "breakup astrology",
        "love dispute vedic check",
        "patch up timing",
        "prashna kundli love",
        "nakshvya love radar",
      ],
    });
  }, []);

  // Sync if userProfile changes
  useEffect(() => {
    if (userProfile?.displayName && !userName) setUserName(userProfile.displayName);
    if (userProfile?.birthDate && !userDob) setUserDob(userProfile.birthDate);
    if (userProfile?.birthTime && userTob === "12:00") setUserTob(userProfile.birthTime);
    if (userProfile?.birthPlace && !userPob) setUserPob(userProfile.birthPlace);
    if (userProfile?.gender && userProfile.gender !== userGender) setUserGender(userProfile.gender);
  }, [userProfile]);

  const CATEGORIES: {
    id: LoveProblemCategory;
    icon: typeof Heart;
    titleHi: string;
    titleEn: string;
    descHi: string;
    descEn: string;
    badge: string;
  }[] = [
    {
      id: "breakup_nocontact",
      icon: HeartCrack,
      titleHi: "ब्रेकअप व नो-कॉन्टैक्ट",
      titleEn: "Breakup / No-Contact",
      descHi: "बातचीत बंद है, क्या वो वापस आएगा/आएगी? पैच-अप की संभावना व समय।",
      descEn: "Silent treatment or separated. Will they return? Timing of reunion.",
      badge: "Most Common",
    },
    {
      id: "delay_commitment",
      icon: HeartHandshake,
      titleHi: "कमिटमेंट व शादी में देरी",
      titleEn: "Delay in Commitment / Marriage",
      descHi: "पार्टनर शादी की बात टाल रहा है या फैसला नहीं ले पा रहा।",
      descEn: "Partner stalling commitment or marriage decision.",
      badge: "High Intent",
    },
    {
      id: "family_opposition",
      icon: ShieldAlert,
      titleHi: "परिवार व माता-पिता का विरोध",
      titleEn: "Family & Parental Opposition",
      descHi: "घरवाले नहीं मान रहे, इंटर-कास्ट या कुंडली दोष का दबाव।",
      descEn: "Parents against marriage, caste, or societal hurdles.",
      badge: "Family Karma",
    },
    {
      id: "constant_fights",
      icon: Flame,
      titleHi: "रोज़ के झगड़े व ईगो टकराव",
      titleEn: "Constant Fights & Ego Clashes",
      descHi: "छोटी-छोटी बातों पर कड़वाहट, गुस्सा व मिसअंडरस्टैंडिंग।",
      descEn: "Misunderstandings, temper flare-ups, and communication breakdown.",
      badge: "Kuja Tension",
    },
    {
      id: "cheating_suspicion",
      icon: Eye,
      titleHi: "तीसरे व्यक्ति का शक / लॉयल्टी",
      titleEn: "3rd Party Suspicion / Loyalty Check",
      descHi: "क्या सच में कोई तीसरा है या सिर्फ मेरा वहम व ओवरथिंकिंग?",
      descEn: "Is there someone else or is it internal anxiety & paranoia?",
      badge: "Reality Audit",
    },
    {
      id: "onesided_crush",
      icon: Sparkles,
      titleHi: "एकतरफा प्यार / क्रश",
      titleEn: "One-Sided Love / Crush Timing",
      descHi: "क्या वो भी मुझे पसंद करता/करती है? प्रपोज़ करने का सही समय।",
      descEn: "Are feelings mutual? Auspicious time to confess feelings.",
      badge: "Timing & Vibe",
    },
  ];

  const TIMELINES: { id: LoveTimeline; labelHi: string; labelEn: string }[] = [
    { id: "under_1_month", labelHi: "1 महीने से कम (हाल ही में)", labelEn: "< 1 Month" },
    { id: "1_to_3_months", labelHi: "1 से 3 महीने", labelEn: "1 - 3 Months" },
    { id: "3_to_6_months", labelHi: "3 से 6 महीने", labelEn: "3 - 6 Months" },
    { id: "6_to_12_months", labelHi: "6 महीने से 1 साल", labelEn: "6 - 12 Months" },
    { id: "over_1_year", labelHi: "1 साल से अधिक", labelEn: "Over 1 Year" },
  ];

  const STATUSES: { id: LoveContactStatus; labelHi: string; labelEn: string; icon: string }[] = [
    { id: "blocked", labelHi: "हर जगह ब्लॉक (Blocked)", labelEn: "Blocked Everywhere", icon: "🚫" },
    { id: "no_contact", labelHi: "कोई बातचीत नहीं (No Contact)", labelEn: "Complete Silence", icon: "🔇" },
    { id: "on_and_off", labelHi: "कभी बात कभी झगड़ा (On & Off)", labelEn: "On and Off", icon: "🔄" },
    { id: "talking_normally", labelHi: "बातचीत पर दूरी (Talking but Distant)", labelEn: "Talking but Distant", icon: "💬" },
    { id: "complicated", labelHi: "जटिल स्थिति (Complicated)", labelEn: "Complicated", icon: "🌪️" },
  ];

  const handleDiagnose = () => {
    if (!userDob) {
      alert("कृपया अपनी जन्म तिथि (Date of Birth) दर्ज करें।");
      return;
    }

    if (hasPartnerDetails && !partnerDob) {
      alert("कृपया पार्टनर की जन्म तिथि दर्ज करें या 'प्रश्न कुंडली मोड' चुनें।");
      return;
    }

    // Dynamic Admin-Governed Quota & Pricing Management
    const userIdentifier = userProfile?.displayName || "current_user";
    const totalCredits = (freeCredits || 0) + (paidCredits || 0);
    const access = evaluateFeatureAccess("love_problem", userIdentifier, totalCredits);
    if (!access.allowed) {
      if (!access.rule.isEnabled) {
        alert("लव समस्या निवारण सेवा वर्तमान में प्रशासनिक रखरखाव पर है। कृपया थोड़ी देर बाद पुनः प्रयास करें।");
        return;
      }
      const proceed = confirm(
        `निःशुल्क विश्लेषण कोटा समाप्त हो चुका है।\nअगले विश्लेषण हेतु ${access.cost} क्रेडिट्स (₹${access.rule.inrPrice}) आवश्यक हैं।\nवर्तमान शेष: ${totalCredits.toFixed(0)} क्रेडिट्स। क्या आप वॉलेट देखना चाहते हैं?`
      );
      if (proceed && onOpenWallet) {
        onOpenWallet();
      }
      return;
    }

    if (!access.isFree && access.cost > 0) {
      if (onDeductCredits) {
        const success = onDeductCredits(access.cost);
        if (!success && onOpenWallet) {
          onOpenWallet();
          return;
        }
      }
    }

    recordUserGeneration("love_problem", userIdentifier);

    setIsAnalyzing(true);
    setAnalysisStep(0);

    const stepInterval = setInterval(() => {
      setAnalysisStep((prev) => {
        if (prev >= 3) {
          clearInterval(stepInterval);
          return 3;
        }
        return prev + 1;
      });
    }, 450);

    setTimeout(() => {
      const inputData: LoveProblemInput = {
        userName: userName.trim() || "You",
        userGender,
        userDob,
        userTob: userTob || "12:00",
        userPob: userPob.trim() || userProfile?.birthPlace || "",
        hasPartnerDetails,
        partnerName: partnerName.trim() || "Partner",
        partnerGender,
        partnerDob: hasPartnerDetails ? partnerDob : undefined,
        partnerTob: hasPartnerDetails ? partnerTob : undefined,
        partnerPob: hasPartnerDetails ? partnerPob : undefined,
        category,
        timeline,
        contactStatus,
        customNotes,
      };

      const diagnosis = diagnoseLoveProblem(inputData);
      setResult(diagnosis);
      setIsAnalyzing(false);
      clearInterval(stepInterval);

      // Scroll to result smoothly
      setTimeout(() => {
        const el = document.getElementById("love-diagnosis-result");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }, 1900);
  };

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#070d1a] text-slate-100 pb-28">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#120f26] via-[#0d1222] to-[#070d1a] border-b border-rose-500/20 py-10 sm:py-14 px-4">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-64 bg-gradient-to-r from-rose-500/15 via-pink-500/20 to-purple-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold uppercase tracking-wider mb-4 shadow-[0_0_20px_rgba(244,63,94,0.15)]">
            <HeartCrack size={14} className="text-rose-400" />
            <span>{t("Vedic Love Radar & Problem Fact-Check", "वैदिक प्रेम व संबंध समस्या निवारण")}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-3 leading-tight">
            {t("Diagnose Love Problems &", "प्रेम समस्या की वास्तविक जांच व")}{" "}
            <span className="bg-gradient-to-r from-rose-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">
              {t("Vedic Fact-Check", "शास्त्रीय समाधान")}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {t(
              "Deep Parashari 5th & 7th Bhava calculation, Dasha transits, and Prashna Shastra. Fact-check whether your relationship issue is a temporary transit cloud or a karmic test.",
              "पंचम व सप्तम भाव, दशा-गोचर और प्रश्न कुंडली की सटीक गणना। जानें कि ब्रेकअप या तनाव केवल तात्कालिक वहम है या कोई गंभीर कार्मिक परीक्षा।"
            )}
          </p>

          <div className="mt-5 flex items-center justify-center gap-3 text-xs text-rose-200/80 flex-wrap">
            <span className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">
              <Sparkles size={12} className="text-rose-400" /> 100% Deterministic Jyotish
            </span>
            <span className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">
              <Compass size={12} className="text-amber-400" /> Prashna Mode if Partner Time Unknown
            </span>
            <span className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">
              <ScrollText size={12} className="text-emerald-400" /> BPHS Classical Sloka Evidence
            </span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto px-4 mt-8 space-y-8">
        {/* Step 1: User's Own Details */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 sm:p-7 backdrop-blur-xl shadow-xl">
          <div className="flex items-center gap-3 mb-5 border-b border-white/10 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <User size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-display">
                {t("Step 1: Your Birth Details", "चरण 1: आपकी जन्म जानकारी")}
              </h2>
              <p className="text-xs text-slate-400">
                {t("Calculates your Lagna, Venus dignity, and 5th/7th lord placements", "आपके लग्न, शुक्र व सप्तम भाव की गणना हेतु")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("Full Name", "आपका नाम")}
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="उदा. राहुल शर्मा"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950/80 text-white placeholder-slate-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none text-sm transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("Gender", "लिंग")}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setUserGender("male")}
                  className={`py-2 text-xs font-medium rounded-xl border transition-all ${
                    userGender === "male"
                      ? "bg-rose-500/20 border-rose-500 text-rose-300"
                      : "bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  Male (पुरुष)
                </button>
                <button
                  type="button"
                  onClick={() => setUserGender("female")}
                  className={`py-2 text-xs font-medium rounded-xl border transition-all ${
                    userGender === "female"
                      ? "bg-rose-500/20 border-rose-500 text-rose-300"
                      : "bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  Female (स्त्री)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("Date of Birth", "जन्म तिथि")} <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <Calendar size={15} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="date"
                  value={userDob}
                  onChange={(e) => setUserDob(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950/80 text-white focus:border-rose-500 outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("Time of Birth", "जन्म समय")}
              </label>
              <div className="relative">
                <Clock size={15} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="time"
                  value={userTob}
                  onChange={(e) => setUserTob(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950/80 text-white focus:border-rose-500 outline-none text-sm"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("Birth Place", "जन्म स्थान")}
              </label>
              <div className="relative">
                <MapPin size={15} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  value={userPob}
                  onChange={(e) => setUserPob(e.target.value)}
                  placeholder="उदा. New Delhi, India"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950/80 text-white placeholder-slate-500 focus:border-rose-500 outline-none text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Partner's Details & Prashna Fallback */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 sm:p-7 backdrop-blur-xl shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400">
                <Heart size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white font-display">
                  {t("Step 2: Partner's Birth Details", "चरण 2: पार्टनर की जन्म जानकारी")}
                </h2>
                <p className="text-xs text-slate-400">
                  {t("Optional — If unknown, Prashna Kundli mode is used", "ऐच्छिक — यदि समय नहीं पता, तो प्रश्न कुंडली मोड चलेगा")}
                </p>
              </div>
            </div>

            {/* Mode Switch Toggle */}
            <div className="inline-flex p-1 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setHasPartnerDetails(true)}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                  hasPartnerDetails
                    ? "bg-rose-500 text-white shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t("I have details", "विवरण है")}
              </button>
              <button
                type="button"
                onClick={() => setHasPartnerDetails(false)}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                  !hasPartnerDetails
                    ? "bg-rose-500 text-white shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t("Time Unknown (Prashna)", "समय नहीं पता (प्रश्न मोड)")}
              </button>
            </div>
          </div>

          {hasPartnerDetails ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fadeIn">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t("Partner Name", "पार्टनर का नाम")}
                </label>
                <input
                  type="text"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  placeholder="उदा. प्रिया"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950/80 text-white placeholder-slate-500 focus:border-rose-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t("Partner Gender", "पार्टनर का जेंडर")}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPartnerGender("female")}
                    className={`py-2 text-xs font-medium rounded-xl border transition-all ${
                      partnerGender === "female"
                        ? "bg-pink-500/20 border-pink-500 text-pink-300"
                        : "bg-slate-950/50 border-slate-800 text-slate-400"
                    }`}
                  >
                    Female (स्त्री)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPartnerGender("male")}
                    className={`py-2 text-xs font-medium rounded-xl border transition-all ${
                      partnerGender === "male"
                        ? "bg-pink-500/20 border-pink-500 text-pink-300"
                        : "bg-slate-950/50 border-slate-800 text-slate-400"
                    }`}
                  >
                    Male (पुरुष)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t("Partner Date of Birth", "पार्टनर की जन्म तिथि")}
                </label>
                <div className="relative">
                  <Calendar size={15} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="date"
                    value={partnerDob}
                    onChange={(e) => setPartnerDob(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950/80 text-white focus:border-rose-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t("Partner Birth Time", "पार्टनर का जन्म समय")}
                </label>
                <div className="relative">
                  <Clock size={15} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="time"
                    value={partnerTob}
                    onChange={(e) => setPartnerTob(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950/80 text-white focus:border-rose-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t("Partner Birth Place", "पार्टनर का जन्म स्थान")}
                </label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={partnerPob}
                    onChange={(e) => setPartnerPob(e.target.value)}
                    placeholder="उदा. Mumbai, India"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950/80 text-white placeholder-slate-500 focus:border-rose-500 outline-none text-sm"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs sm:text-sm flex items-start gap-3">
              <Compass size={20} className="text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-300">
                  {t("Prashna Kundli Mode Activated", "वैदिक प्रश्न कुंडली मोड सक्रिय:")}
                </span>{" "}
                {t(
                  "Partner's birth time is not needed. The Vedic system will generate a Horary chart for the exact moment of your question to diagnose your partner's mind and reconciliation chances.",
                  "पार्टनर का समय नहीं पता तो कोई बात नहीं! वैदिक प्रश्न शास्त्र के अनुसार आपके सवाल पूछने के सटीक मुहूर्त की कुंडली बनाकर पार्टनर के मन की स्थिति और पैच-अप की संभावना निकाली जाएगी।"
                )}
              </div>
            </div>
          )}
        </div>

        {/* Step 3: Problem Category Selection */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 sm:p-7 backdrop-blur-xl shadow-xl">
          <div className="flex items-center gap-3 mb-5 border-b border-white/10 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <Target size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-display">
                {t("Step 3: Select Your Love Concern", "चरण 3: अपनी मुख्य समस्या चुनें")}
              </h2>
              <p className="text-xs text-slate-400">
                {t("Choose the primary issue to fact-check against your horoscope", "वह मुख्य परेशानी चुनें जिसकी कुंडली से पड़ताल करनी है")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between relative group ${
                    isSelected
                      ? "bg-gradient-to-b from-rose-500/20 to-purple-500/20 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.25)] ring-1 ring-rose-400"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950/90"
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${
                        isSelected
                          ? "bg-rose-500 text-white"
                          : "bg-slate-800/80 text-slate-300"
                      }`}
                    >
                      <Icon size={18} />
                    </div>
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                        isSelected
                          ? "bg-rose-500/30 border-rose-500/50 text-rose-200"
                          : "bg-white/5 border-white/10 text-slate-400"
                      }`}
                    >
                      {cat.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-white mb-1">
                      {isHi ? cat.titleHi : cat.titleEn}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {isHi ? cat.descHi : cat.descEn}
                    </p>
                  </div>

                  {isSelected && (
                    <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-rose-500 flex items-center justify-center text-slate-950">
                      <Check size={11} strokeWidth={3} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 4: Timeline & Contact Status */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 sm:p-7 backdrop-blur-xl shadow-xl space-y-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <CalendarDays size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-display">
                {t("Step 4: Problem Timeline & Contact Status", "चरण 4: समय अवधि व वर्तमान संपर्क स्थिति")}
              </h2>
              <p className="text-xs text-slate-400">
                {t("Enables exact matching with current Mahadasha, Antardasha & transits", "दशा-अंतर्दशा व गोचर की सही टाइमिंग मिलाने के लिए")}
              </p>
            </div>
          </div>

          {/* Timeline Pills */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              {t("Since when has this problem been ongoing?", "यह परेशानी कब से चल रही है?")}
            </label>
            <div className="flex flex-wrap gap-2">
              {TIMELINES.map((tl) => (
                <button
                  key={tl.id}
                  type="button"
                  onClick={() => setTimeline(tl.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                    timeline === tl.id
                      ? "bg-rose-500/20 border-rose-500 text-rose-300 shadow-sm"
                      : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  {isHi ? tl.labelHi : tl.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Contact Status Pills */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              {t("Current Contact Status", "वर्तमान में बातचीत की स्थिति")}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {STATUSES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setContactStatus(st.id)}
                  className={`p-2.5 rounded-xl text-xs font-medium border text-left flex items-center gap-2 transition-all ${
                    contactStatus === st.id
                      ? "bg-rose-500/20 border-rose-500 text-rose-200 shadow-sm"
                      : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <span className="text-sm">{st.icon}</span>
                  <span className="truncate">{isHi ? st.labelHi : st.labelEn}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Optional Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t("Describe your situation in your own words (Optional)", "अपनी बात संक्षेप में लिखें (ऐच्छिक)")}
            </label>
            <textarea
              rows={2}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="उदा. 2 महीने पहले अचानक बात बंद हो गई, क्या मुझे खुद मैसेज करना चाहिए या वो सामने से बात करेगा..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950/80 text-white placeholder-slate-500 focus:border-rose-500 outline-none text-xs sm:text-sm"
            />
          </div>
        </div>

        {/* Submit Action Card */}
        <div className="p-6 rounded-3xl bg-gradient-to-r from-rose-950/40 via-purple-950/30 to-slate-900 border border-rose-500/30 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h3 className="font-bold text-white text-base">
              {t("Ready to Run Vedic Love Radar?", "कुंडली की गणना व सच की पड़ताल करें?")}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {t(
                "Runs deterministic Parashari Bhavas, Dasha transits & Fact Check audit.",
                "सप्तम भाव, दशा चक्र और वैदिक फैक्ट-चेक का सटीक विश्लेषण।"
              )}
            </p>
          </div>

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={handleDiagnose}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-bold text-sm shadow-[0_0_30px_rgba(244,63,94,0.35)] flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>{t("Analyzing Horoscope...", "कुंडली की गणना हो रही है...")}</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>{t("Fact-Check My Love Problem", "मेरी समस्या की पड़ताल करें")}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>

        {/* Loading Progress State */}
        {isAnalyzing && (
          <div className="p-8 rounded-3xl bg-slate-900/90 border border-rose-500/40 text-center space-y-4 animate-pulse">
            <div className="w-14 h-14 rounded-full bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center text-rose-400 mx-auto animate-spin">
              <Compass size={28} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-display">
                {analysisStep === 0 && "Calculating Sidereal Planetary Longitudes & Lahiri Ayanamsha..."}
                {analysisStep === 1 && "Evaluating 5th, 7th & 8th Bhavas (Romance & Breakup Axis)..."}
                {analysisStep === 2 && "Cross-referencing Dasha Cycles & Planetary Transits..."}
                {analysisStep === 3 && "Synthesizing Astrological Reality Audit & Shastric Remedies..."}
              </h3>
              <p className="text-xs text-rose-300/80 mt-1">
                Comparing query claim against astrological ground truth
              </p>
            </div>
            <div className="w-full max-w-xs mx-auto bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-rose-500 to-amber-400 h-full transition-all duration-300"
                style={{ width: `${(analysisStep + 1) * 25}%` }}
              />
            </div>
          </div>
        )}

        {/* RESULTS DASHBOARD */}
        {result && (
          <div id="love-diagnosis-result" className="space-y-6 pt-4 animate-fadeIn">
            {/* 1. Fact-Check Highlight Card */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1b1028] via-[#13112a] to-[#0d1020] border-2 border-rose-500/40 p-6 sm:p-8 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5 mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center text-white shadow-lg">
                    <ShieldCheck size={26} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
                      Vedic Reality Audit
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-white font-display mt-0.5">
                      {result.factCheck.verdictTag}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-2xl font-black text-rose-400">
                      {result.factCheck.reconnectionProbability}%
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Reunion / Resolution Probability
                    </div>
                  </div>
                </div>
              </div>

              {/* Claim Tested & Reality Audit */}
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <span className="text-xs font-bold text-amber-300 block mb-1">
                    🔍 {t("Claim Fact-Checked:", "जांची गई बात:")} {result.factCheck.claimTested}
                  </span>
                  <p className="text-sm text-slate-200 leading-relaxed font-medium">
                    {result.factCheck.realityAudit}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Your Lagna</span>
                    <span className="font-bold text-white text-sm">{result.userChartSummary.lagna}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Your Moon Sign</span>
                    <span className="font-bold text-rose-300 text-sm">{result.userChartSummary.moonSign}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Venus Status</span>
                    <span className="font-bold text-pink-300 text-sm">
                      {result.userChartSummary.venusSign} (House {result.userChartSummary.venusHouse})
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Active Dasha</span>
                    <span className="font-bold text-amber-300 text-sm">{result.userChartSummary.currentDasha}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Synastry Score (If Partner details were given) */}
            {result.gunaScore && (
              <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="text-pink-400" size={20} />
                    <h3 className="font-bold text-white text-base">
                      36 Guna Milan & Synastry Compatibility
                    </h3>
                  </div>
                  <span className="text-lg font-black text-pink-400">
                    {result.gunaScore.totalScore} / 36
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mb-3">
                  {result.gunaScore.summary}
                </p>
                <div className="flex items-center gap-3 text-xs">
                  <span
                    className={`px-2.5 py-1 rounded-lg border font-medium ${
                      result.gunaScore.bhakootFavorable
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                        : "bg-rose-500/10 border-rose-500/30 text-rose-300"
                    }`}
                  >
                    Bhakoot: {result.gunaScore.bhakootFavorable ? "Clean (Favorable)" : "6-8 Conflict (Bhakoot Dosha)"}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-lg border font-medium ${
                      result.gunaScore.nadiFavorable
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                        : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                    }`}
                  >
                    Nadi: {result.gunaScore.nadiFavorable ? "Compatible" : "Nadi Alert"}
                  </span>
                </div>
              </div>
            )}

            {/* 3. Deep Astrological Factors (Root Causes) */}
            <div className="p-6 sm:p-7 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base font-display">
                      {t("Root Causes & Planetary Factors", "समस्या के मुख्य ज्योतिषीय कारण")}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {t("Mathematical inspection of 5th/7th Bhavas and planetary dignities", "पंचम व सप्तम भाव की शास्त्रीय पड़ताल")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {result.keyFactors.map((fac, idx) => {
                  const isExpanded = expandedFactorIdx === idx;
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
                      onClick={() => setExpandedFactorIdx(isExpanded ? null : idx)}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-2.5 h-2.5 rounded-full ${
                              fac.status === "positive"
                                ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]"
                                : fac.status === "critical"
                                ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]"
                                : fac.status === "warning"
                                ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]"
                                : "bg-blue-400"
                            }`}
                          />
                          <div>
                            <h4 className="font-semibold text-white text-sm">{fac.title}</h4>
                            <span className="text-[11px] text-slate-400">{fac.houseOrPlanet}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                              fac.impactScore > 0
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-rose-500/10 text-rose-400"
                            }`}
                          >
                            {fac.impactScore > 0 ? `+${fac.impactScore}` : fac.impactScore}
                          </span>
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-white/5 text-xs text-slate-300 leading-relaxed animate-fadeIn">
                          {fac.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. Resolution Timeline Card */}
            <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-amber-950/30 via-slate-900 to-rose-950/30 border border-amber-500/30 backdrop-blur-xl space-y-3">
              <div className="flex items-center gap-3">
                <Clock className="text-amber-400" size={22} />
                <h3 className="font-bold text-white text-base">
                  {t("Resolution Window & Astrological Timing", "समाधान व पैच-अप की समय-सीमा")}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10">
                  <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
                    {t("Estimated Relief Period", "संभावित सुधार काल")}
                  </span>
                  <div className="text-lg font-bold text-amber-300 mt-1">
                    {result.resolutionTimeline.estimatedWindow}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {result.resolutionTimeline.peakReliefDate}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-black/40 border border-white/10">
                  <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
                    {t("Planetary Trigger", "ज्योतिषीय कारण")}
                  </span>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {result.resolutionTimeline.planetaryTrigger}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
                <span className="font-bold">⚠️ {t("Important Rule:", "महत्वपूर्ण सलाह:")}</span>{" "}
                {result.resolutionTimeline.advice}
              </div>
            </div>

            {/* 5. Classical Shastric Sloka Evidence */}
            <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
              <div className="flex items-center gap-2 mb-3 text-emerald-400">
                <ScrollText size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  {result.classicalCitation.sourceBook} — {result.classicalCitation.chapter}
                </span>
              </div>
              <blockquote className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-emerald-200 font-serif text-sm italic mb-3">
                "{result.classicalCitation.sanskritSloka}"
              </blockquote>
              <p className="text-xs text-slate-300 leading-relaxed">
                <span className="font-bold text-white">भावार्थ (Purport):</span> {result.classicalCitation.purport}
              </p>
            </div>

            {/* 6. Actionable Vedic Remedies (Upays) */}
            <div className="p-6 sm:p-7 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                    <ThumbsUp size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base font-display">
                      {t("Prescribed Vedic Remedies (उपाय)", "सटीक शास्त्रीय उपाय")}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {t("Targeted mantras, charity, and psychological healing", "ग्रह शांति मंत्र, दान व व्यावहारिक नियम")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {result.actionableRemedies.map((rem, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {rem.type}
                        </span>
                        <span className="text-[11px] text-slate-400">{rem.duration}</span>
                      </div>
                      <h4 className="font-bold text-white text-sm mb-1">{rem.title}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed mb-3">
                        {rem.instruction}
                      </p>
                    </div>
                    <div className="text-[11px] text-amber-300/80 font-medium">
                      🎯 संबंधित देव/ग्रह: {rem.deityOrPlanet}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 7. Action CTA Footer */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-rose-900/30 via-slate-900 to-purple-900/30 border border-rose-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="font-bold text-white text-base">
                  {t("Need Personal Guidance with a Senior Astrologer?", "क्या किसी विशेषज्ञ ज्योतिषी से सीधी सलाह चाहिए?")}
                </h4>
                <p className="text-xs text-slate-300 mt-1">
                  Connect 1-on-1 for personalized relationship counseling and Muhurta matching.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2.5 rounded-xl border border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 text-xs font-bold flex items-center justify-center gap-1.5 transition-all text-amber-200 cursor-pointer"
                >
                  <Download size={14} />
                  <span>{t("Download PDF", "PDF डाउनलोड करें")}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="px-4 py-2.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all text-slate-200 cursor-pointer"
                >
                  <Share2 size={14} />
                  <span>{shareCopied ? "Link Copied!" : "Share Report"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: "consult", category: "marriage" })}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Phone size={14} />
                  <span>{t("Consult with Astrologer", "ज्योतिषी से परामर्श लें")}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
