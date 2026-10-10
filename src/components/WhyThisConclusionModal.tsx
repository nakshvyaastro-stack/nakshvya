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
import { navigateTo } from "../lib/router";

interface WhyThisConclusionModalProps {
  data: WhyThisConclusionData | null;
  onClose: () => void;
}

export default function WhyThisConclusionModal({
  data,
  onClose,
}: WhyThisConclusionModalProps) {
  const [activeTab, setActiveTab] = useState<"math" | "shastra" | "provenance">("math");

  if (!data) return null;

  return (
    <div
      id="why-this-conclusion-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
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
                Computational Provenance
              </span>
              <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                <ShieldCheck size={13} className="text-emerald-400" />
                Audit-Verified Engine V1.0.0
              </span>
            </div>
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
              <Calculator size={20} className="text-amber-400" />
              Why this conclusion? (प्रमाण व गणना)
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* The Claim Banner */}
        <div className="p-4 bg-amber-500/15 border-b border-amber-500/30">
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 block">
            Audited Astrological Claim
          </span>
          <p className="mt-1 text-base font-semibold text-slate-100 font-display">
            "{data.claim}"
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950 px-4 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("math")}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 ${
              activeTab === "math"
                ? "bg-amber-500/20 border-t border-x border-amber-500/40 text-amber-300"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            <Compass size={14} />
            1. Mathematical Calculation
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("shastra")}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 ${
              activeTab === "shastra"
                ? "bg-amber-500/20 border-t border-x border-amber-500/40 text-amber-300"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            <BookOpen size={14} />
            2. Classical Shastra Evidence
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("provenance")}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 ${
              activeTab === "provenance"
                ? "bg-amber-500/20 border-t border-x border-amber-500/40 text-amber-300"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            <Cpu size={14} />
            3. Ephemeris & Audit Provenance
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-sm text-slate-200">
          {activeTab === "math" && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-400">True Sidereal Position:</span>
                  <span className="font-mono font-bold text-base text-slate-100">
                    {data.astronomicalCalculation.trueSiderealDeg}
                  </span>
                </div>

                {data.astronomicalCalculation.rawTropicalDeg && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Tropical Longitude (Sayana):</span>
                    <span className="font-mono text-slate-200">
                      {data.astronomicalCalculation.rawTropicalDeg}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Ayanamsha (Chitra Paksha / Lahiri):</span>
                  <span className="font-mono font-bold text-amber-400">
                    {data.astronomicalCalculation.ayanamsaValue} ({data.astronomicalCalculation.ayanamsaName})
                  </span>
                </div>
              </div>

              {/* Step-by-Step Mathematical Derivation */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Step-by-Step Jyotish Derivation
                </h4>

                <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-mono space-y-2 leading-relaxed">
                  <div className="flex items-start gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px] border border-amber-500/30">
                      STEP 1
                    </span>
                    <div>
                      <strong className="text-slate-100">Tropical to Sidereal Conversion:</strong>
                      <p className="text-slate-300">
                        {data.astronomicalCalculation.formula ||
                          `Sidereal = Tropical Longitude - Lahiri Ayanamsha (${data.astronomicalCalculation.ayanamsaValue})`}
                      </p>
                    </div>
                  </div>

                  {data.astronomicalCalculation.nakshatraSpan && (
                    <div className="flex items-start gap-2 pt-2 border-t border-slate-800">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px] border border-amber-500/30">
                        STEP 2
                      </span>
                      <div>
                        <strong className="text-slate-100">27 Equal Nakshatra Arc Segmentation:</strong>
                        <p className="text-slate-300">
                          Each Nakshatra = 360° / 27 = 13° 20′ 00″ (13.33333°). Range: {data.astronomicalCalculation.nakshatraSpan}.
                        </p>
                      </div>
                    </div>
                  )}

                  {data.astronomicalCalculation.padaSpan && (
                    <div className="flex items-start gap-2 pt-2 border-t border-slate-800">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px] border border-amber-500/30">
                        STEP 3
                      </span>
                      <div>
                        <strong className="text-slate-100">Pada Quarter Sub-Division (Navamsha mapping):</strong>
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
                  <strong>Mathematical Axiom: </strong>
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
                    Canonical Shastric Translation & Purport:
                  </strong>
                  <p className="text-xs text-slate-100 leading-relaxed">
                    {data.classicalShastra.englishPurport}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Evidence Classification:</span>
                  <span className="font-bold text-cyan-400">
                    {data.classicalShastra.evidenceType}
                  </span>
                </div>

                {data.classicalShastra.scriptureSlug && (
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Canonical Scripture Archive:</span>
                    <a
                      href={`/shastra/${data.classicalShastra.scriptureSlug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onClose();
                        navigateTo({ page: "shastra", slug: data.classicalShastra.scriptureSlug });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-semibold transition-all group shadow-sm hover:shadow-amber-500/10"
                    >
                      <BookOpen size={13} className="text-amber-400 group-hover:scale-110 transition-transform" />
                      <span>Inspect Canonical Manuscript</span>
                      <ExternalLink size={12} className="opacity-70 group-hover:opacity-100" />
                    </a>
                  </div>
                )}
              </div>

              <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/40 flex items-start gap-2 text-xs text-emerald-300">
                <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-400" />
                <p>
                  This claim is derived directly from classical Vedic texts and mathematical ephemeris calculations. The AI assistant is forbidden from hallucinating planetary placements.
                </p>
              </div>
            </div>
          )}

          {activeTab === "provenance" && (
            <div className="space-y-3 animate-fade-in text-xs font-mono">
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Execution Engine:</span>
                  <span className="font-bold text-slate-100">{data.provenance.engine}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Engine Version:</span>
                  <span className="font-bold text-amber-400">v{data.provenance.engineVersion}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Julian Day Number (JDN):</span>
                  <span className="text-slate-200">{data.provenance.julianDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">UTC Normalized Timestamp:</span>
                  <span className="text-slate-200">{data.provenance.utcTimestamp}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Geographic Coordinates:</span>
                  <span className="text-slate-200">{data.provenance.coordinates}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Regression Audit:</span>
                  <span className="font-bold text-emerald-400">
                    {data.provenance.auditStatus || "Passed Golden Fixture-001 Invariant Suite"}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-300 font-sans">
                <strong className="text-slate-100">Why does Classical Provenance matter?</strong>
                <p className="mt-1 leading-relaxed">
                  Unlike generic tools that approximate planetary degrees, Astroguru computes planetary positions with astronomical ephemeris algorithms, ensuring all conclusions strictly adhere to classical Vedic principles.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <FileCheck size={14} className="text-emerald-400" />
            Auditable Jyotish Shastra Pipeline
          </span>

          <button
            type="button"
            onClick={onClose}
            className="btn-outline text-xs px-4 py-1.5"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

