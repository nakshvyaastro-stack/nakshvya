import { useState } from "react";
import {
  X,
  ShieldCheck,
  Calculator,
  BookOpen,
  Cpu,
  Layers,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  HelpCircle,
  Clock,
  Compass,
  FileCheck
} from "lucide-react";
import type { WhyThisConclusionData } from "../types";
import { useLanguage } from "../lib/languageContext";

interface WhyThisConclusionModalProps {
  data: WhyThisConclusionData | null;
  onClose: () => void;
}

export default function WhyThisConclusionModal({
  data,
  onClose,
}: WhyThisConclusionModalProps) {
  const { t, isHi } = useLanguage();
  const [activeTab, setActiveTab] = useState<"math" | "shastra" | "provenance">("math");

  if (!data) return null;

  const displayClaim = isHi && data.claimHi ? data.claimHi : data.claim;
  const displayPurport = isHi && data.classicalShastra.hindiPurport ? data.classicalShastra.hindiPurport : data.classicalShastra.englishPurport;

  return (
    <div
      id="why-this-conclusion-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#0b101d] border-t sm:border border-amber-500/40 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-950 text-white p-5 flex items-start justify-between border-b border-slate-800">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold uppercase tracking-wider">
                {t("Computational Provenance", "प्रमाण व खगोलीय गणना")}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                <ShieldCheck size={13} className="text-emerald-400" />
                {t("Audit-Verified Engine V1.0.0", "प्रमाणित वैदिक इंजन V1.0.0")}
              </span>
            </div>
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
              <Calculator size={20} className="text-amber-400" />
              {t("Why this conclusion? (प्रमाण व गणना)", "प्रमाण व खगोलीय गणना")}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title={t("Close modal", "बंद करें")}
          >
            <X size={20} />
          </button>
        </div>

        {/* The Claim Banner */}
        <div className="p-4 bg-amber-500/15 border-b border-amber-500/30">
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 block font-bold">
            {t("Audited Astrological Claim", "प्रमाणित ज्योतिषीय निष्कर्ष")}
          </span>
          <p className="mt-1 text-base font-semibold text-slate-100 font-display leading-relaxed">
            "{displayClaim}"
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950 px-4 pt-2 gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("math")}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "math"
                ? "bg-amber-500/20 border-t border-x border-amber-500/40 text-amber-300 font-bold"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            <Compass size={14} />
            {t("1. Mathematical Calculation", "1. गणितीय खगोलीय गणना")}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("shastra")}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "shastra"
                ? "bg-amber-500/20 border-t border-x border-amber-500/40 text-amber-300 font-bold"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            <BookOpen size={14} />
            {t("2. Classical Shastra Evidence", "2. शास्त्रीय प्रमाण (ग्रंथ)")}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("provenance")}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "provenance"
                ? "bg-amber-500/20 border-t border-x border-amber-500/40 text-amber-300 font-bold"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            <Cpu size={14} />
            {t("3. Ephemeris & Audit Provenance", "3. पंचांग व ऑडिट प्रमाण")}
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-sm text-slate-200">
          {activeTab === "math" && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-400">
                    {t("True Sidereal Position:", "निरयण वास्तविक स्थिति (Sidereal):")}
                  </span>
                  <span className="font-mono font-bold text-base text-slate-100">
                    {data.astronomicalCalculation.trueSiderealDeg}
                  </span>
                </div>

                {data.astronomicalCalculation.rawTropicalDeg && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      {t("Tropical Longitude (Sayana):", "सायानक देशांतर (Tropical):")}
                    </span>
                    <span className="font-mono text-slate-200">
                      {data.astronomicalCalculation.rawTropicalDeg}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    {t("Ayanamsha (Chitra Paksha / Lahiri):", "लाहिड़ी अयनांश (Chitra Paksha):")}
                  </span>
                  <span className="font-mono font-bold text-amber-400">
                    {data.astronomicalCalculation.ayanamsaValue} ({data.astronomicalCalculation.ayanamsaName})
                  </span>
                </div>
              </div>

              {/* Step-by-Step Mathematical Derivation */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t("Step-by-Step Jyotish Derivation", "क्रमबद्ध वैदिक ज्योतिषीय निरूपण")}
                </h4>

                <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-mono space-y-2 leading-relaxed">
                  <div className="flex items-start gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px] border border-amber-500/30">
                      {t("STEP 1", "चरण 1")}
                    </span>
                    <div>
                      <strong className="text-slate-100">
                        {t("Tropical to Sidereal Conversion:", "सायानक से निरयण रूपांतरण:")}
                      </strong>
                      <p className="text-slate-300">
                        {data.astronomicalCalculation.formula ||
                          `Sidereal = Tropical Longitude - Lahiri Ayanamsha (${data.astronomicalCalculation.ayanamsaValue})`}
                      </p>
                    </div>
                  </div>

                  {data.astronomicalCalculation.nakshatraSpan && (
                    <div className="flex items-start gap-2 pt-2 border-t border-slate-800">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px] border border-amber-500/30">
                        {t("STEP 2", "चरण 2")}
                      </span>
                      <div>
                        <strong className="text-slate-100">
                          {t("27 Equal Nakshatra Arc Segmentation:", "27 नक्षत्र चाप विभाजन:")}
                        </strong>
                        <p className="text-slate-300">
                          Each Nakshatra = 360° / 27 = 13° 20′ 00″ (13.33333°). Range: {data.astronomicalCalculation.nakshatraSpan}.
                        </p>
                      </div>
                    </div>
                  )}

                  {data.astronomicalCalculation.padaSpan && (
                    <div className="flex items-start gap-2 pt-2 border-t border-slate-800">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px] border border-amber-500/30">
                        {t("STEP 3", "चरण 3")}
                      </span>
                      <div>
                        <strong className="text-slate-100">
                          {t("Pada Quarter Sub-Division (Navamsha mapping):", "नक्षत्र चरण / पाद उप-विभाजन:")}
                        </strong>
                        <p className="text-slate-300">
                          Each Pada = 13° 20′ / 4 = 3° 20′ 00″ (3.33333°). Range: {data.astronomicalCalculation.padaSpan}.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {data.astronomicalCalculation.stepExplanation && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-200">
                  <strong>{t("Mathematical Axiom:", "खगोलीय सिद्धांत:")} </strong>
                  {data.astronomicalCalculation.stepExplanation}
                </div>
              )}
            </div>
          )}

          {activeTab === "shastra" && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    {data.classicalShastra.sourceBook}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-[10px] font-bold text-slate-200">
                    {data.classicalShastra.chapter} · {data.classicalShastra.verse}
                  </span>
                </div>

                {data.classicalShastra.sanskritSloka && (
                  <div className="p-3 rounded-lg bg-amber-500/15 border border-amber-500/30 text-center">
                    <p className="font-serif text-sm font-semibold text-amber-200 leading-loose">
                      "{data.classicalShastra.sanskritSloka}"
                    </p>
                  </div>
                )}

                <div>
                  <strong className="text-xs text-slate-400 block mb-1">
                    {t("Canonical Shastric Translation & Purport:", "शास्त्रीय हिंदी भावार्थ एवं व्याख्या:")}
                  </strong>
                  <p className="text-xs text-slate-100 leading-relaxed font-sans">
                    {displayPurport}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{t("Evidence Classification:", "प्रमाण श्रेणी:")}</span>
                  <span className="font-bold text-cyan-400">
                    {data.classicalShastra.evidenceType}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "provenance" && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t("Calculation Engine:", "गणना इंजन:")}</span>
                  <span className="font-mono text-slate-200">{data.provenance.engine}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t("Engine Version:", "इंजन संस्करण:")}</span>
                  <span className="font-mono text-emerald-400">{data.provenance.engineVersion}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t("Julian Day Number:", "जूलियन दिन संख्या (JD):")}</span>
                  <span className="font-mono text-slate-200">{data.provenance.julianDate}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t("UTC Timestamp:", "यूटीसी टाइमस्टैम्प:")}</span>
                  <span className="font-mono text-slate-200">{data.provenance.utcTimestamp}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t("Geographic Coordinates:", "भौगोलिक निर्देशांक:")}</span>
                  <span className="font-mono text-slate-200">{data.provenance.coordinates}</span>
                </div>

                {data.provenance.auditStatus && (
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">{t("Audit Status:", "प्रमाणीकरण स्थिति:")}</span>
                    <span className="font-semibold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 size={13} />
                      {data.provenance.auditStatus}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5 text-[11px]">
            <Clock size={12} className="text-amber-400" />
            <span>{t("Verified Against Swiss Ephemeris Standard", "स्विस एफिमरिस लाहिरी मानक द्वारा प्रमाणित")}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold transition-colors cursor-pointer"
          >
            {t("Done", "पूर्ण")}
          </button>
        </div>
      </div>
    </div>
  );
}
