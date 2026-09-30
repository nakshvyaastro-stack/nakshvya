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
} from "lucide-react";
import type { PageRoute, GunMilanResult, UserProfile } from "../../types";
import { calculateGunMilan } from "../../lib/vedicEngine/gunMilanEngine";
import { updateSEO } from "../../lib/seo";

interface KundliMatchingPageProps {
  onNavigate: (route: PageRoute) => void;
  userProfile?: UserProfile;
}

export const KundliMatchingPage: React.FC<KundliMatchingPageProps> = ({ onNavigate, userProfile }) => {
  const [boyName, setBoyName] = useState("");
  const [boyDob, setBoyDob] = useState("");
  const [boyTob, setBoyTob] = useState("12:00");
  const [boyPob, setBoyPob] = useState("New Delhi, India");

  const [girlName, setGirlName] = useState("");
  const [girlDob, setGirlDob] = useState("");
  const [girlTob, setGirlTob] = useState("12:00");
  const [girlPob, setGirlPob] = useState("Mumbai, India");

  const [result, setResult] = useState<GunMilanResult | null>(null);
  const [isCalculated, setIsCalculated] = useState(false);
  const [expandedKootaIndex, setExpandedKootaIndex] = useState<number | null>(null);

  useEffect(() => {
    updateSEO({
      title: "Kundli Matching (Gun Milan) Online: 36 Gunas & Manglik Report — Astroguru",
      description: "Free Kundli Matching for Marriage. Check 36 Guna Ashta Koota score (Varna, Vashya, Tara, Yoni, Maitri, Gana, Bhakoot, Nadi) and Manglik Dosha compatibility on Astroguru.",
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

    // If user has complete profile, prefill accordingly
    if (userProfile && userProfile.birthDate) {
      if (userProfile.gender === "female") {
        setGirlName(userProfile.displayName || "Self");
        setGirlDob(userProfile.birthDate);
        setGirlTob(userProfile.birthTime || "12:00");
        setGirlPob(userProfile.birthPlace || "India");
      } else {
        setBoyName(userProfile.displayName || "Self");
        setBoyDob(userProfile.birthDate);
        setBoyTob(userProfile.birthTime || "12:00");
        setBoyPob(userProfile.birthPlace || "India");
      }
    }
  }, [userProfile]);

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
      alert("कृपया दोनों (वर एवं वधू) की जन्मतिथि अवश्य दर्ज करें।");
      return;
    }
    const res = calculateGunMilan(
      { name: boyName.trim() || "Groom (वर)", dob: boyDob, tob: boyTob || "12:00", pob: boyPob },
      { name: girlName.trim() || "Bride (वधू)", dob: girlDob, tob: girlTob || "12:00", pob: girlPob }
    );
    setResult(res);
    setIsCalculated(true);
  };

  return (
    <div className="w-full min-h-screen bg-[#070d1a] text-slate-100 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-b from-[#0e1628] via-[#0a1122] to-[#070d1a] border-b border-amber-500/25 py-8 sm:py-10 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/40 text-pink-300 text-xs font-bold uppercase tracking-wider mb-3">
            <HeartHandshake size={14} className="text-pink-400" />
            <span>अष्टकूट वैदिक गुण मिलान (36 Gunas)</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-amber-200 mb-2">
            Kundli Matching for Marriage
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            वैदिक ज्योतिष के महर्षि पराशर सिद्धांत के अनुसार चंद्र नक्षत्र आधारित 36 गुणों (वर्ण, वश्य, तारा, योनि, ग्रह मैत्री, गण, भकूट, नाड़ी) एवं मांगलिक दोष का सटीक विश्लेषण।
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* INPUT FORMS: Boy and Girl */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {/* Groom's Details */}
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-blue-500/30 shadow-xl relative">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-sm">
                  ♂
                </div>
                <h2 className="font-serif font-bold text-sm sm:text-base text-slate-100">
                  Groom&rsquo;s Details (वर का विवरण)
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
                    placeholder="उदा. राहुल शर्मा"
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
                <div className="w-7 h-7 rounded-lg bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center font-bold text-sm">
                  ♀
                </div>
                <h2 className="font-serif font-bold text-sm sm:text-base text-slate-100">
                  Bride&rsquo;s Details (वधू का विवरण)
                </h2>
              </div>

              {userProfile?.birthDate && (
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
                    placeholder="उदा. प्रिया वर्मा"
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
          </div>
        </div>

        {/* Action Button */}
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
            <span>36 गुणों का मिलान करें (Match 36 Gunas)</span>
          </button>
        </div>

        {/* RESULTS SECTION */}
        {result && (
          <div className="space-y-6 pt-4 animate-in fade-in duration-300">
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

                  <div className="mt-3">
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
                      {result.recommendation} (विवाह हेतु न्यूनतम 18 गुण आवश्यक)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950 p-4 rounded-xl border border-slate-800 w-full sm:w-auto">
                  <div className="pr-3 border-r border-slate-800">
                    <span className="text-blue-400 font-bold block mb-0.5">♂ वर (Groom)</span>
                    <span className="font-bold text-slate-100">{result.boyDetails.name}</span>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      {result.boyDetails.moonSign} राशि
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {result.boyDetails.nakshatra} (चरण {result.boyDetails.pada})
                    </div>
                  </div>
                  <div className="pl-3">
                    <span className="text-pink-400 font-bold block mb-0.5">♀ वधू (Bride)</span>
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
                {result.summary}
              </p>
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
                              ? "bg-emerald-950 text-emerald-300 border-emerald-500/40"
                              : k.obtainedPoints > 0
                              ? "bg-amber-950 text-amber-300 border-amber-500/40"
                              : "bg-rose-950 text-rose-300 border-rose-500/40"
                          }`}
                        >
                          {k.obtainedPoints} / {k.maxPoints}
                        </span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          percent === 100 ? "bg-emerald-400" : percent > 0 ? "bg-amber-400" : "bg-rose-500"
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    {isExpanded && (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-800 text-[11px] text-slate-300 space-y-1">
                        <div><strong className="text-slate-200">जीवन क्षेत्र (Area):</strong> {k.meaning}</div>
                        <div><strong className="text-slate-200">शास्त्र फल:</strong> {k.obtainedPoints === k.maxPoints ? "पूर्ण अनुकूलता (उत्तम फल)" : k.obtainedPoints > 0 ? "मध्यम प्रभाव" : "प्रतिकूल (शास्त्रीय उपाय अनुशंसित)"}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop View: Ashta Koota Table */}
            <div className="hidden md:block bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm">
              <h3 className="font-serif text-base font-bold text-amber-200 mb-4 flex items-center justify-between">
                <span>अष्टकूट 36 गुण शास्त्रीय सारिणी</span>
                <span className="text-xs font-normal text-slate-400">Classical Parashari System</span>
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5 px-3">कूट (Koota)</th>
                      <th className="py-2.5 px-3">जीवन क्षेत्र (Significance)</th>
                      <th className="py-2.5 px-3 text-center">अधिकतम</th>
                      <th className="py-2.5 px-3 text-center">प्राप्तांक</th>
                      <th className="py-2.5 px-3">शास्त्रीय फलादेश</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {result.kootas.map((k, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-3 font-bold text-slate-100">
                          {idx + 1}. {k.name}
                        </td>
                        <td className="py-3 px-3 text-slate-300 max-w-xs">{k.meaning}</td>
                        <td className="py-3 px-3 text-center font-semibold text-slate-400">{k.maxPoints}</td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`font-bold px-2 py-0.5 rounded-md border ${
                              k.obtainedPoints === k.maxPoints
                                ? "bg-emerald-950 text-emerald-300 border-emerald-500/40"
                                : k.obtainedPoints > 0
                                ? "bg-amber-950 text-amber-300 border-amber-500/40"
                                : "bg-rose-950 text-rose-300 border-rose-500/40"
                            }`}
                          >
                            {k.obtainedPoints}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-300">{k.description}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-700 font-bold">
                      <td colSpan={2} className="py-3 px-3 text-slate-100">
                        कुल अष्टकूट योग (Total Score)
                      </td>
                      <td className="py-3 px-3 text-center text-slate-400">36</td>
                      <td className="py-3 px-3 text-center text-base text-amber-300">
                        {result.totalScore}
                      </td>
                      <td className="py-3 px-3 text-xs text-amber-400 font-semibold">
                        {result.recommendation}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Manglik Dosha Analysis Card */}
            <div className="bg-slate-900/90 rounded-2xl border border-amber-500/30 p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck size={20} className="text-amber-400" />
                <h3 className="font-serif text-base font-bold text-amber-200">
                  मांगलिक दोष विश्लेषण (Manglik Dosha Audit)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-400 block mb-1">{result.boyDetails.name}:</span>
                  <span className={`font-bold text-sm ${result.manglikAnalysis.boyManglik ? "text-rose-400" : "text-emerald-400"}`}>
                    {result.manglikAnalysis.boyManglik ? "⚠ मांगलिक दोष उपस्थित" : "✓ मांगलिक दोष मुक्त (Clean)"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-400 block mb-1">{result.girlDetails.name}:</span>
                  <span className={`font-bold text-sm ${result.manglikAnalysis.girlManglik ? "text-rose-400" : "text-emerald-400"}`}>
                    {result.manglikAnalysis.girlManglik ? "⚠ मांगलिक दोष उपस्थित" : "✓ मांगलिक दोष मुक्त (Clean)"}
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
                  विवाह विशेषज्ञ आचार्य से व्यक्तिगत परामर्श लें
                </h4>
                <p className="text-xs text-slate-300 mt-1">
                  दोष परिहार, सटीक विवाह लग्न मुहूर्त, एवं दोनों परिवारों के सामंजस्य हेतु वरिष्ठ ज्योतिषी से बात करें।
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ page: "consult", category: "marriage" })}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/30 flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all active:scale-98"
              >
                <Phone size={14} />
                <span>Talk to Marriage Astrologer</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
