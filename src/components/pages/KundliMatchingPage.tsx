import React, { useState, useEffect } from "react";
import {
  HeartHandshake,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  Check,
  ChevronDown,
  ChevronUp,
  MapPin,
  User,
  Phone,
  Calendar,
  Clock,
  ArrowRight,
  Flame,
  HelpCircle,
  Heart,
  MessageCircle,
  Share2,
  Wand2,
  Lock,
} from "lucide-react";
import type { PageRoute, GunMilanResult, UserProfile } from "../../types";
import { calculateGunMilan } from "../../lib/vedicEngine/gunMilanEngine";
import { updateSEO } from "../../lib/seo";
import { CoupleVibeModal } from "../viralCards/CoupleVibeModal";
import { PartnerInviteModal } from "../viralCards/PartnerInviteModal";
import { AvatarSelectorModal } from "../viralCards/AvatarSelectorModal";
import { getAvatarById, type CosmicAvatar } from "../../data/cosmicAvatars";
import { useLanguage } from "../../lib/languageContext";
import { evaluateFeatureAccess, recordUserGeneration, getFeatureRuleSync } from "../../lib/featurePricingStore";

interface KundliMatchingPageProps {
  onNavigate: (route: PageRoute) => void;
  userProfile?: UserProfile;
  freeCredits?: number;
  paidCredits?: number;
  onDeductCredits?: (amount: number) => boolean;
  onOpenWallet?: () => void;
}

export const KundliMatchingPage: React.FC<KundliMatchingPageProps> = ({
  onNavigate,
  userProfile,
  freeCredits = 150,
  paidCredits = 0,
  onDeductCredits,
  onOpenWallet,
}) => {
  const { dict, t, isHi } = useLanguage();
  const [boyName, setBoyName] = useState("");
  const [boyDob, setBoyDob] = useState("");
  const [boyTob, setBoyTob] = useState("12:00");
  const [boyPob, setBoyPob] = useState(userProfile?.birthPlace || "");

  const [girlName, setGirlName] = useState("");
  const [girlDob, setGirlDob] = useState("");
  const [girlTob, setGirlTob] = useState("12:00");
  const [girlPob, setGirlPob] = useState("");

  const [result, setResult] = useState<GunMilanResult | null>(null);
  const [isCalculated, setIsCalculated] = useState(false);
  const [expandedKootaIndex, setExpandedKootaIndex] = useState<number | null>(null);

  // Viral Feature States
  const [matchingMode, setMatchingMode] = useState<"vivah" | "crush" | "bff">("vivah");
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isCoupleCardOpen, setIsCoupleCardOpen] = useState(false);
  const [invitedBy, setInvitedBy] = useState<string | null>(null);
  const [boyAvatarId, setBoyAvatarId] = useState<string>("cosmic-maverick");
  const [girlAvatarId, setGirlAvatarId] = useState<string>("star-empress");
  const [pickingAvatarFor, setPickingAvatarFor] = useState<"boy" | "girl" | null>(null);

  useEffect(() => {
    updateSEO({
      title: "Kundli Matching (Gun Milan) Online: 36 Gunas & Manglik Report — Nakshvya",
      description: "Free Kundli Matching for Marriage. Check 36 Guna Ashta Koota score (Varna, Vashya, Tara, Yoni, Maitri, Gana, Bhakoot, Nadi) and Manglik Dosha compatibility on Nakshvya.",
      canonicalPath: "/kundli-matching",
      keywords: [
        "kundli matching",
        "gun milan",
        "36 gunas",
        "marriage compatibility",
        "ashta koota",
        "nadi dosha",
        "bhakoot dosha",
        "manglik check",
      ],
    });

    // Handle viral invite parameters from URL
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const inviter = params.get("inviter");
      const dob = params.get("dob");
      const tob = params.get("tob") || "12:00";
      const pob = params.get("pob") || "India";
      const gender = params.get("gender") || "male";
      const avatar = params.get("avatar") || "cosmic-maverick";
      const modeParam = params.get("mode");

      if (modeParam === "crush" || modeParam === "bff" || modeParam === "vivah") {
        setMatchingMode(modeParam);
      }

      if (inviter && dob) {
        setInvitedBy(inviter);
        if (gender === "female") {
          setGirlName(inviter);
          setGirlDob(dob);
          setGirlTob(tob);
          setGirlPob(pob);
          setGirlAvatarId(avatar);
        } else {
          setBoyName(inviter);
          setBoyDob(dob);
          setBoyTob(tob);
          setBoyPob(pob);
          setBoyAvatarId(avatar);
        }
      }
    }

    // Prefill from user profile if not arrived via invite
    if (userProfile && userProfile.birthDate && !window.location.search.includes("inviter=")) {
      if (matchingMode === "crush" || matchingMode === "bff") {
        setBoyName(userProfile.displayName || "You");
        setBoyDob(userProfile.birthDate);
        setBoyTob(userProfile.birthTime || "12:00");
        setBoyPob(userProfile.birthPlace || "India");
      } else if (userProfile.gender === "female") {
        setGirlName(userProfile.displayName || "");
        setGirlDob(userProfile.birthDate);
        setGirlTob(userProfile.birthTime || "12:00");
        setGirlPob(userProfile.birthPlace || "India");
      } else {
        setBoyName(userProfile.displayName || "");
        setBoyDob(userProfile.birthDate);
        setBoyTob(userProfile.birthTime || "12:00");
        setBoyPob(userProfile.birthPlace || "India");
      }
    }
  }, [userProfile, matchingMode]);

  const switchMatchingMode = (mode: "vivah" | "crush" | "bff") => {
    setMatchingMode(mode);
    setIsCalculated(false);
    if (userProfile && userProfile.birthDate && !invitedBy) {
      if (mode === "crush" || mode === "bff") {
        // Form 1 is always the user in crush / bff mode
        setBoyName(userProfile.displayName || "You");
        setBoyDob(userProfile.birthDate);
        setBoyTob(userProfile.birthTime || "12:00");
        setBoyPob(userProfile.birthPlace || "India");
        if (girlName === userProfile.displayName || girlDob === userProfile.birthDate) {
          setGirlName("");
          setGirlDob("");
          setGirlTob("12:00");
          setGirlPob("");
        }
      } else {
        // Vivah mode
        if (userProfile.gender === "female") {
          setGirlName(userProfile.displayName || "");
          setGirlDob(userProfile.birthDate);
          setGirlTob(userProfile.birthTime || "12:00");
          setGirlPob(userProfile.birthPlace || "India");
          if (boyName === userProfile.displayName || boyName === "You") {
            setBoyName("");
            setBoyDob("");
            setBoyTob("12:00");
            setBoyPob("");
          }
        } else {
          setBoyName(userProfile.displayName || "");
          setBoyDob(userProfile.birthDate);
          setBoyTob(userProfile.birthTime || "12:00");
          setBoyPob(userProfile.birthPlace || "India");
          if (girlName === userProfile.displayName) {
            setGirlName("");
            setGirlDob("");
            setGirlTob("12:00");
            setGirlPob("");
          }
        }
      }
    }
  };

  const handleFillMyDetails = (target: "boy" | "girl") => {
    if (!userProfile?.birthDate) {
      alert("कृपया पहले अपनी प्रोफाइल में जन्म विवरण भरें।");
      return;
    }
    const name = userProfile.displayName || "My Profile";
    const dob = userProfile.birthDate;
    const tob = userProfile.birthTime || "12:00";
    const pob = userProfile.birthPlace || "India";

    if (target === "boy") {
      setBoyName(name);
      setBoyDob(dob);
      setBoyTob(tob);
      setBoyPob(pob);
    } else {
      setGirlName(name);
      setGirlDob(dob);
      setGirlTob(tob);
      setGirlPob(pob);
    }
  };

  const handleCalculate = () => {
    if (!boyDob || !girlDob) {
      const dobMissingAlert =
        matchingMode === "crush"
          ? "कृपया दोनों (आपका एवं क्रश का) जन्म विवरण अवश्य दर्ज करें।"
          : matchingMode === "bff"
          ? "कृपया दोनों (आपका एवं बेस्टी का) जन्म विवरण अवश्य दर्ज करें।"
          : "कृपया दोनों (वर एवं वधू) की जन्मतिथि अवश्य दर्ज करें।";
      alert(dobMissingAlert);
      return;
    }

    // Dynamic Admin-Governed Quota & Pricing Management
    const userIdentifier = userProfile?.displayName || "current_user";
    const access = evaluateFeatureAccess("kundli_matching", userIdentifier, (freeCredits + paidCredits));
    if (!access.allowed) {
      if (!access.rule.isEnabled) {
        alert("गुण मिलान सेवा वर्तमान में प्रशासनिक रखरखाव पर है। कृपया थोड़ी देर बाद पुनः प्रयास करें।");
        return;
      }
      const proceed = confirm(
        `निःशुल्क गुण मिलान कोटा समाप्त हो चुका है।\nअगले 36-गुण मिलान हेतु ${access.cost} क्रेडिट्स (₹${access.rule.inrPrice}) आवश्यक हैं।\nवर्तमान शेष: ${(freeCredits + paidCredits).toFixed(0)} क्रेडिट्स। क्या आप वॉलेट देखना चाहते हैं?`
      );
      if (proceed && onOpenWallet) {
        onOpenWallet();
      }
      return;
    }

    if (!access.isFree && access.cost > 0) {
      if (onDeductCredits) {
        onDeductCredits(access.cost);
      }
    }

    recordUserGeneration("kundli_matching", userIdentifier);

    const defaultBoyName =
      matchingMode === "crush" || matchingMode === "bff" ? "You" : "Groom (वर)";
    const defaultGirlName =
      matchingMode === "crush" ? "Crush" : matchingMode === "bff" ? "Bestie" : "Bride (वधू)";

    const res = calculateGunMilan(
      { name: boyName.trim() || defaultBoyName, dob: boyDob, tob: boyTob || "12:00", pob: boyPob },
      { name: girlName.trim() || defaultGirlName, dob: girlDob, tob: girlTob || "12:00", pob: girlPob }
    );
    setResult(res);
    setIsCalculated(true);
  };

  return (
    <div className="w-full min-h-screen bg-[#070d1a] text-slate-100 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-b from-[#0e1628] via-[#0a1122] to-[#070d1a] border-b border-white/10 py-8 sm:py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/40 text-pink-300 text-xs font-bold uppercase tracking-wider mb-3">
            <HeartHandshake size={14} className="text-pink-400" />
            <span>
              {matchingMode === "crush"
                ? "Crush Vibe Radar (Insta & WhatsApp)"
                : matchingMode === "bff"
                ? "BFF Soulmate Meter (Bestie Chemistry)"
                : "अष्टकूट वैदिक गुण मिलान (36 Gunas)"}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-amber-200 mb-2">
            {matchingMode === "crush"
              ? t("Crush Vibe Check & Compatibility Radar", "क्रश वाइब एवं अनुकूलता रडार")
              : matchingMode === "bff"
              ? t("BFF Soulmate & Besties Synergy Meter", "बेस्टी सोलमैट एवं फ्रेंडशिप मीटर")
              : t("Kundli Matching for Marriage", "विवाह हेतु कुंडली मिलान (36 गुण मिलान)")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {matchingMode === "crush"
              ? t(
                  "Discover if your crush is secretly your cosmic soulmate! Check situationship odds, butterflies score, and who breaks the ice first.",
                  "जानिए क्या आपका क्रश आपका कॉस्मिक जीवनसाथी है! अनुकूलता, आत्मीयता एवं रिश्ते की संभावनाओं का विश्लेषण।"
                )
              : matchingMode === "bff"
              ? t(
                  "Are you and your bestie cosmically aligned chaos partners? Calculate ride-or-die loyalty, banter quotient, and bail-out reliability.",
                  "क्या आप और आपका बेस्टी ब्रह्मांडीय रूप से जुड़े हैं? मित्रता की गहराई, समझ और सामंजस्य का सटीक मीटर।"
                )
              : t(
                  "वैदिक ज्योतिष के महर्षि पराशर सिद्धांत के अनुसार चंद्र नक्षत्र आधारित 36 गुणों (वर्ण, वश्य, तारा, योनि, ग्रह मैत्री, गण, भकूट, नाड़ी) एवं मांगलिक दोष का सटीक विश्लेषण।",
                  "वैदिक ज्योतिष के महर्षि पराशर सिद्धांत के अनुसार चंद्र नक्षत्र आधारित 36 गुणों (वर्ण, वश्य, तारा, योनि, ग्रह मैत्री, गण, भकूट, नाड़ी) एवं मांगलिक दोष का सटीक विश्लेषण।"
                )}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 sm:space-y-10">
        {/* Mode Selector Tabs */}
        <div className="flex items-center justify-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-white/10 max-w-md mx-auto shadow-xl">
          <button
            type="button"
            onClick={() => switchMatchingMode("vivah")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              matchingMode === "vivah"
                ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md font-extrabold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <span>💍 {t("Vivah Match", "विवाह मिलान")}</span>
          </button>
          <button
            type="button"
            onClick={() => switchMatchingMode("crush")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              matchingMode === "crush"
                ? "bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md font-extrabold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <span>💖 {t("Crush Vibe", "क्रश वाइब")}</span>
          </button>
          <button
            type="button"
            onClick={() => switchMatchingMode("bff")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              matchingMode === "bff"
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md font-extrabold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <span>🤝 {t("BFF Meter", "बेस्टी मीटर")}</span>
          </button>
        </div>

        {/* Viral Partner Invite Welcome Banner */}
        {invitedBy && (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-pink-950/60 via-purple-950/50 to-slate-900 border border-pink-500/40 shadow-xl flex items-center justify-between gap-4 animate-in slide-in-from-top duration-300">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-2xl shadow-md shrink-0">
                💌
              </div>
              <div>
                <span className="text-[11px] font-bold text-pink-300 uppercase tracking-wider">
                  Secret Vibe Check Invite Active
                </span>
                <h3 className="font-serif font-bold text-sm sm:text-base text-white">
                  {matchingMode === "crush"
                    ? `✨ ${invitedBy} invited you to check your Crush Vibe compatibility!`
                    : matchingMode === "bff"
                    ? `✨ ${invitedBy} invited you to test your BFF soulmate chemistry!`
                    : `✨ ${invitedBy} invited you to check your couple compatibility!`}
                </h3>
                <p className="text-xs text-slate-300">
                  Their birth details are pre-filled below. Enter your birth details and pick your avatar to reveal your 36-Guna story card!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* INPUT FORMS: Boy and Girl */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {/* Groom's / User's Details */}
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-blue-500/30 shadow-xl relative">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPickingAvatarFor("boy")}
                  className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-base hover:scale-105 transition-transform cursor-pointer"
                  title="Change Avatar"
                >
                  {getAvatarById(boyAvatarId).emoji}
                </button>
                <h2 className="font-serif font-bold text-sm sm:text-base text-slate-100">
                  {matchingMode === "crush"
                    ? "Your Details (आपकी जन्मतिथि)"
                    : matchingMode === "bff"
                    ? "Your Details (आपकी जन्मतिथि)"
                    : "Groom's Details (वर का विवरण)"}
                </h2>
              </div>

              {userProfile?.birthDate && (
                <button
                  type="button"
                  onClick={() => handleFillMyDetails("boy")}
                  className="text-[11px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 cursor-pointer transition-colors"
                  title="अपनी प्रोफाइल से विवरण भरें"
                >
                  <Sparkles size={11} />
                  <span>Use My Details</span>
                </button>
              )}
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Full Name (नाम)</label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={boyName}
                    onChange={(e) => setBoyName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-500/30 outline-none"
                    placeholder={matchingMode === "crush" || matchingMode === "bff" ? "Your Name" : "उदा. राहुल शर्मा"}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Birth Date (जन्मतिथि) *</label>
                  <input
                    type="date"
                    value={boyDob}
                    onChange={(e) => setBoyDob(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 focus:border-amber-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Birth Time (समय)</label>
                  <input
                    type="time"
                    value={boyTob}
                    onChange={(e) => setBoyTob(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 focus:border-amber-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Birth Place (जन्म स्थान)</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={boyPob}
                    onChange={(e) => setBoyPob(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder-slate-500 focus:border-amber-400 outline-none"
                    placeholder="उदा. नई दिल्ली, भारत"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bride's Details */}
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-pink-500/30 shadow-xl relative">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPickingAvatarFor("girl")}
                  className="w-8 h-8 rounded-lg bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center font-bold text-base hover:scale-105 transition-transform cursor-pointer"
                  title="Change Avatar"
                >
                  {getAvatarById(girlAvatarId).emoji}
                </button>
                <h2 className="font-serif font-bold text-sm sm:text-base text-slate-100">
                  {matchingMode === "crush"
                    ? "Crush's Details (क्रश का विवरण)"
                    : matchingMode === "bff"
                    ? "Bestie's Details (दोस्त का विवरण)"
                    : "Bride's Details (वधू का विवरण)"}
                </h2>
              </div>

              {userProfile?.birthDate && matchingMode === "vivah" && (
                <button
                  type="button"
                  onClick={() => handleFillMyDetails("girl")}
                  className="text-[11px] text-pink-400 hover:text-pink-300 font-bold flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-950/60 border border-pink-500/30 cursor-pointer transition-colors"
                  title="अपनी प्रोफाइल से विवरण भरें"
                >
                  <Sparkles size={11} />
                  <span>Use My Details</span>
                </button>
              )}
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Full Name (नाम)</label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={girlName}
                    onChange={(e) => setGirlName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-500/30 outline-none"
                    placeholder={matchingMode === "crush" ? "Crush's Name" : matchingMode === "bff" ? "Bestie's Name" : "उदा. प्रिया वर्मा"}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Birth Date (जन्मतिथि) *</label>
                  <input
                    type="date"
                    value={girlDob}
                    onChange={(e) => setGirlDob(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 focus:border-amber-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Birth Time (समय)</label>
                  <input
                    type="time"
                    value={girlTob}
                    onChange={(e) => setGirlTob(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 focus:border-amber-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Birth Place (जन्म स्थान)</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={girlPob}
                    onChange={(e) => setGirlPob(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder-slate-500 focus:border-amber-400 outline-none"
                    placeholder="उदा. मुंबई, भारत"
                  />
                </div>
              </div>
            </div>

            {/* VIRAL HOOK: Don't know partner's birth time? Send WhatsApp Invite */}
            <button
              type="button"
              onClick={() => setIsInviteModalOpen(true)}
              className="mt-3.5 w-full py-2.5 px-3 rounded-xl bg-pink-500/10 border border-pink-500/30 hover:bg-pink-500/20 text-pink-300 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <Heart size={13} className="text-pink-400 fill-pink-400/30" />
              <span>
                {matchingMode === "crush"
                  ? "Don't know crush's birth time? Send Secret WhatsApp Invite 💌"
                  : matchingMode === "bff"
                  ? "Ask bestie for their birth time on WhatsApp 💌"
                  : "Don't know birth time? Send WhatsApp Secret Invite 💌"}
              </span>
            </button>
          </div>
        </div>

        {/* Action Button & Quota Info */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Sparkles size={14} className="text-amber-400 shrink-0" />
            <span>सटीक चंद्र गणना (Lahiri Sidereal Longitude Engine)</span>
          </div>

          <button
            type="button"
            onClick={handleCalculate}
            className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 border border-amber-400/40 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
          >
            <Sparkles size={16} />
            <span>
              {matchingMode === "crush"
                ? "💖 Check Crush Vibe Radar"
                : matchingMode === "bff"
                ? "🤝 Test BFF Soulmate Meter"
                : "36 गुणों का मिलान करें (Match 36 Gunas)"}
            </span>
          </button>
        </div>

        {/* RESULTS SECTION */}
        {result && (
          <div className="space-y-6 pt-4 animate-in fade-in duration-300">
            {/* VIRAL BANNER: 9:16 Insta Story Card Generator */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-pink-950/70 via-purple-950/50 to-[#0d152a] border border-pink-500/40 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-2xl shadow-lg shadow-pink-500/30 shrink-0">
                  💖
                </div>
                <div>
                  <span className="text-[11px] font-bold text-pink-300 uppercase tracking-wider">
                    Instant Social Story Card
                  </span>
                  <h3 className="font-serif font-bold text-base text-white">
                    {matchingMode === "crush"
                      ? "9:16 Crush Vibe Radar Card (Insta / WhatsApp)"
                      : matchingMode === "bff"
                      ? "9:16 BFF Soulmate Meter Card (Insta / WhatsApp)"
                      : "9:16 Couple Vibe Check Card (Insta / WhatsApp)"}
                  </h3>
                  <p className="text-xs text-slate-300">
                    Dual avatars, banter rating, wealth multiplier & silent treatment roast ready for story!
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCoupleCardOpen(true)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-pink-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shrink-0"
              >
                <Sparkles size={15} />
                <span>Share 9:16 Story Card ✨</span>
              </button>
            </div>

            {/* Score Overview Card */}
            <div className="bg-slate-900/90 rounded-2xl border border-amber-500/30 p-5 sm:p-7 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-800">
                <div className="text-center sm:text-left">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                    कुल अष्टकूट सामंजस्य (Compatibility Score)
                  </span>
                  <div className="flex items-baseline justify-center sm:justify-start gap-2 mt-1">
                    <span className="text-5xl sm:text-6xl font-serif font-bold text-amber-200">
                      {result.totalScore}
                    </span>
                    <span className="text-xl text-slate-400 font-medium">/ 36 गुण</span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold border ${
                        result.totalScore >= 28
                          ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/40"
                          : result.totalScore >= 18
                          ? "bg-blue-950/80 text-blue-300 border-blue-500/40"
                          : "bg-amber-950/80 text-amber-300 border-amber-500/40"
                      }`}
                    >
                      <Sparkles size={12} />
                      {result.recommendation} (
                      {matchingMode === "crush"
                        ? "High Compatibility हेतु न्यूनतम 18 गुण आवश्यक"
                        : matchingMode === "bff"
                        ? "BFF Synergy हेतु न्यूनतम 18 गुण आवश्यक"
                        : "विवाह हेतु न्यूनतम 18 गुण आवश्यक"}
                      )
                    </span>

                    <button
                      type="button"
                      onClick={() => setIsCoupleCardOpen(true)}
                      className="px-3.5 py-1 rounded-full bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/40 hover:bg-pink-500/30 text-pink-300 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Sparkles size={12} className="text-pink-400" />
                      <span>📲 Share Duo Card</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950 p-4 rounded-xl border border-slate-800 w-full sm:w-auto">
                  <div className="pr-3 border-r border-slate-800">
                    <span className="text-blue-400 font-bold block mb-0.5">
                      {matchingMode === "crush" ? "💫 You (आप)" : matchingMode === "bff" ? "💫 You (आप)" : "♂ वर (Groom)"}
                    </span>
                    <span className="font-bold text-slate-100">{result.boyDetails.name}</span>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      {result.boyDetails.moonSign} राशि
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {result.boyDetails.nakshatra} (चरण {result.boyDetails.pada})
                    </div>
                  </div>
                  <div className="pl-3">
                    <span className="text-pink-400 font-bold block mb-0.5">
                      {matchingMode === "crush" ? "💖 Crush (क्रश)" : matchingMode === "bff" ? "👯 Bestie (दोस्त)" : "♀ वधू (Bride)"}
                    </span>
                    <span className="font-bold text-slate-100">{result.girlDetails.name}</span>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      {result.girlDetails.moonSign} राशि
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {result.girlDetails.nakshatra} (चरण {result.girlDetails.pada})
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed pt-4">
                {matchingMode === "crush"
                  ? `${result.boyDetails.name} and ${result.girlDetails.name} scored ${result.totalScore} out of 36 Gunas. ${
                      result.totalScore >= 18
                        ? "Astrological alignments confirm high mutual attraction, butterflies, and electric chemistry!"
                        : "Opposite personalities create dramatic tension; honest communication will be key to take things forward."
                    }`
                  : matchingMode === "bff"
                  ? `${result.boyDetails.name} and ${result.girlDetails.name} scored ${result.totalScore} out of 36 Gunas. ${
                      result.totalScore >= 18
                        ? "Cosmic placements confirm exceptional ride-or-die loyalty and unmatched chaotic synergy!"
                        : "Different temperament styles, but mutual respect keeps the friendship grounded."
                    }`
                  : result.summary}
              </p>
            </div>

            {/* HIGH CONVERTING DOSHA RELIEF CARD (Hope + Relief Paywall Trigger) */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-red-950/30 to-slate-900 border border-amber-500/40 shadow-xl space-y-3">
              <div className="flex items-center gap-2.5 text-amber-300 font-bold text-sm">
                <ShieldAlert size={18} className="text-amber-400" />
                <span>महर्षि पराशर शास्त्रीय परिहार (Classical Dosha Cancellation Rules)</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                यदि आपकी कुंडली में नाड़ी या भकूट अथवा मांगलिक दोष आया है, तो महर्षि पराशर के बृहत्पाराशर होरा शास्त्र के 9 शास्त्रीय अपवादों (Bhanga Rules) के अनुसार कई बार दोष स्वतः निष्प्रभावी हो जाता है।
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "consult", category: "marriage" })}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all active:scale-95"
                >
                  <MessageCircle size={14} />
                  <span>आचार्य पराशर्य से लाइव परिहार पूछें (Consult Live)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCoupleCardOpen(true)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Sparkles size={14} className="text-pink-400" />
                  <span>Duo Story Card देखें</span>
                </button>
              </div>
            </div>

            {/* Mobile View: Ashta Koota Cards */}
            <div className="md:hidden space-y-2.5">
              <h3 className="font-serif text-base font-bold text-amber-200 flex items-center justify-between px-1">
                <span>अष्टकूट 36 गुण विवरण</span>
                <span className="text-xs font-normal text-slate-400">8 Kootas Breakdown</span>
              </h3>

              {result.kootas.map((k, idx) => {
                const isExpanded = expandedKootaIndex === idx;
                const percent = Math.round((k.obtainedPoints / k.maxPoints) * 100);
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs transition-all"
                  >
                    <div
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => setExpandedKootaIndex(isExpanded ? null : idx)}
                    >
                      <div>
                        <div className="font-bold text-slate-100 flex items-center gap-1.5">
                          <span>{idx + 1}. {k.name}</span>
                          <span className="text-[11px] text-slate-400 font-normal">({k.meaning.split(",")[0]})</span>
                        </div>
                        <div className="text-[11px] text-slate-300 mt-0.5">{k.description}</div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`font-bold px-2 py-0.5 rounded-md text-xs border ${
                            k.obtainedPoints === k.maxPoints
                              ? "bg-emerald-950/80 text-emerald-400 border-emerald-500/40"
                              : k.obtainedPoints === 0
                              ? "bg-red-950/80 text-red-400 border-red-500/40"
                              : "bg-amber-950/80 text-amber-300 border-amber-500/40"
                          }`}
                        >
                          {k.obtainedPoints} / {k.maxPoints}
                        </span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-300 leading-relaxed space-y-1">
                        <div><strong className="text-amber-400">महत्व:</strong> {k.meaning}</div>
                        <div><strong className="text-slate-400">सामंजस्य दर:</strong> {percent}%</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop View: Full Ashta Koota Matrix Table */}
            <div className="hidden md:block bg-slate-900/90 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
              <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-serif font-bold text-base text-amber-200">
                  अष्टकूट 36 गुण शास्त्रीय तालिका (Ashta Koota Matrix)
                </h3>
                <span className="text-xs text-slate-400">
                  36 में से प्राप्त अंक: <strong className="text-amber-300 font-mono text-sm">{result.totalScore}</strong>
                </span>
              </div>

              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">क्रम (No.)</th>
                    <th className="py-3 px-4">कूट (Koota)</th>
                    <th className="py-3 px-4">क्षेत्र (Dimension)</th>
                    <th className="py-3 px-4">परिणाम (Description)</th>
                    <th className="py-3 px-4 text-center">अधिकतम (Max)</th>
                    <th className="py-3 px-4 text-center">प्राप्त (Obtained)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-200">
                  {result.kootas.map((k, i) => (
                    <tr key={i} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 text-slate-400 font-mono">{i + 1}</td>
                      <td className="py-3 px-4 font-bold text-slate-100">{k.name}</td>
                      <td className="py-3 px-4 text-slate-300">{k.meaning}</td>
                      <td className="py-3 px-4 text-slate-300">{k.description}</td>
                      <td className="py-3 px-4 text-center font-mono text-slate-400">{k.maxPoints}</td>
                      <td className="py-3 px-4 text-center font-bold font-mono">
                        <span
                          className={`px-2 py-0.5 rounded-md ${
                            k.obtainedPoints === k.maxPoints
                              ? "bg-emerald-950/80 text-emerald-300 border border-emerald-500/30"
                              : k.obtainedPoints === 0
                              ? "bg-red-950/80 text-red-300 border border-red-500/30"
                              : "bg-amber-950/80 text-amber-300 border border-amber-500/30"
                          }`}
                        >
                          {k.obtainedPoints}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Manglik Dosha Analysis Card */}
            <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl">
              <div className="flex items-center gap-2 mb-3">
                <Flame size={18} className="text-orange-400" />
                <h3 className="font-serif font-bold text-base text-amber-200">
                  मांगलिक दोष विश्लेषण (Kuja Dosha Evaluation)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-xs">
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300">
                    {matchingMode === "crush"
                      ? "आपकी (Your) मांगलिक स्थिति:"
                      : matchingMode === "bff"
                      ? "आपकी (Your) मांगलिक स्थिति:"
                      : "वर (Groom) मांगलिक स्थिति:"}
                  </span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded-md ${
                      result.manglikAnalysis.boyManglik
                        ? "bg-red-950/80 text-red-300 border border-red-500/30"
                        : "bg-emerald-950/80 text-emerald-300 border border-emerald-500/30"
                    }`}
                  >
                    {result.manglikAnalysis.boyManglik ? "मांगलिक (Manglik)" : "अमांगलिक (Non-Manglik)"}
                  </span>
                </div>

                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300">
                    {matchingMode === "crush"
                      ? "क्रश (Crush) मांगलिक स्थिति:"
                      : matchingMode === "bff"
                      ? "बेस्टी (Bestie) मांगलिक स्थिति:"
                      : "वधू (Bride) मांगलिक स्थिति:"}
                  </span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded-md ${
                      result.manglikAnalysis.girlManglik
                        ? "bg-red-950/80 text-red-300 border border-red-500/30"
                        : "bg-emerald-950/80 text-emerald-300 border border-emerald-500/30"
                    }`}
                  >
                    {result.manglikAnalysis.girlManglik ? "मांगलिक (Manglik)" : "अमांगलिक (Non-Manglik)"}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                {result.manglikAnalysis.explanation}
              </p>

              {result.manglikAnalysis.remedies.length > 0 && (
                <div className="p-4 bg-amber-500/10 rounded-xl border border-amber-500/30 text-xs">
                  <span className="font-bold text-amber-300 block mb-1.5">
                    शास्त्रोक्त अनुशंसित परिहार व उपाय (Classical Remedies):
                  </span>
                  <ul className="space-y-1.5 text-slate-200 list-disc list-inside">
                    {result.manglikAnalysis.remedies.map((rem, i) => (
                      <li key={i}>{rem}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* High Converting Astrologer Consult CTA */}
            <div className="bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-amber-500/20 rounded-2xl p-5 sm:p-6 border border-amber-500/40 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div>
                <h4 className="font-serif font-bold text-base text-amber-200">
                  {matchingMode === "crush"
                    ? "रिलेशनशिप विशेषज्ञ ज्योतिषी से व्यक्तिगत परामर्श लें"
                    : matchingMode === "bff"
                    ? "रिलेशनशिप व व्यक्तित्व विशेषज्ञ ज्योतिषी से परामर्श लें"
                    : "विवाह विशेषज्ञ आचार्य से व्यक्तिगत परामर्श लें"}
                </h4>
                <p className="text-xs text-slate-300 mt-1">
                  {matchingMode === "crush"
                    ? "क्रश के साथ केमिस्ट्री, रिलेशनशिप की संभावनाएं एवं भविष्य के सामंजस्य हेतु वरिष्ठ ज्योतिषी से बात करें।"
                    : matchingMode === "bff"
                    ? "फ्रेंडशिप बॉन्ड, स्वभाव सामंजस्य एवं परस्पर समझ हेतु ज्योतिषी से परामर्श लें।"
                    : "दोष परिहार, सटीक विवाह लग्न मुहूर्त, एवं दोनों परिवारों के सामंजस्य हेतु वरिष्ठ ज्योतिषी से बात करें।"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ page: "consult", category: "marriage" })}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/30 flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all active:scale-98"
              >
                <Phone size={14} />
                <span>
                  {matchingMode === "crush"
                    ? "Talk to Relationship Astrologer"
                    : matchingMode === "bff"
                    ? "Talk to Astrologer"
                    : "Talk to Marriage Astrologer"}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODALS */}

      {/* 1. Partner Invite Modal */}
      <PartnerInviteModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        inviterName={boyName || girlName || (matchingMode === "bff" ? "Your Bestie" : matchingMode === "crush" ? "Your Secret Admirer" : "Your Partner")}
        inviterDob={boyDob || girlDob || ""}
        inviterTob={boyTob || girlTob || "12:00"}
        inviterPob={boyPob || girlPob || ""}
        inviterGender={boyDob ? "male" : "female"}
        mode={matchingMode}
      />

      {/* 2. 9:16 Couple Vibe Modal */}
      {result && (
        <CoupleVibeModal
          isOpen={isCoupleCardOpen}
          onClose={() => setIsCoupleCardOpen(false)}
          result={result}
          initialBoyAvatarId={boyAvatarId}
          initialGirlAvatarId={girlAvatarId}
          mode={matchingMode}
        />
      )}

      {/* 3. Avatar Picker Modal */}
      <AvatarSelectorModal
        isOpen={pickingAvatarFor !== null}
        onClose={() => setPickingAvatarFor(null)}
        selectedAvatarId={pickingAvatarFor === "boy" ? boyAvatarId : girlAvatarId}
        onSelectAvatar={(av: CosmicAvatar) => {
          if (pickingAvatarFor === "boy") setBoyAvatarId(av.id);
          else setGirlAvatarId(av.id);
        }}
        title={`Choose ${pickingAvatarFor === "boy" ? (matchingMode === "bff" ? "Your" : matchingMode === "crush" ? "Your" : "Groom") : (matchingMode === "bff" ? "Bestie" : matchingMode === "crush" ? "Crush" : "Bride")}'s Avatar`}
      />
    </div>
  );
};
