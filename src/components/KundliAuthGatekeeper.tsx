import React from "react";
import {
  Lock,
  Sparkles,
  ShieldCheck,
  Compass,
  ScrollText,
  HeartHandshake,
  ArrowRight,
  Flame,
  CheckCircle2,
  Calendar,
  Clock,
  Layers,
} from "lucide-react";
import { SignInButton, SignUpButton } from "@/src/lib/auth/AuthContext";
import type { PageRoute } from "../types";

interface KundliAuthGatekeeperProps {
  type?: "kundli" | "matching" | "love-problem";
  onNavigate?: (route: PageRoute) => void;
  onSignIn?: () => void;
}

export const KundliAuthGatekeeper: React.FC<KundliAuthGatekeeperProps> = ({
  type = "kundli",
  onNavigate,
  onSignIn,
}) => {
  const isKundli = type === "kundli";
  const isLove = type === "love-problem";

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 pb-28 sm:pb-20">
      <div className="relative overflow-hidden rounded-3xl bg-[#0b101d] border border-amber-500/30 p-6 sm:p-10 shadow-[0_10px_40px_rgba(0,0,0,0.6)] text-center">
        {/* Ambient Cosmic Radial Glows */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 right-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Sacred Emblem Badge */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="relative mb-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-amber-600/30 via-amber-500/10 to-transparent border-2 border-amber-500/50 flex items-center justify-center shadow-[0_0_35px_rgba(245,158,11,0.25)]">
              {isKundli ? (
                <ScrollText className="w-10 h-10 sm:w-12 sm:h-12 text-amber-400" />
              ) : isLove ? (
                <HeartHandshake className="w-10 h-10 sm:w-12 sm:h-12 text-rose-400" />
              ) : (
                <HeartHandshake className="w-10 h-10 sm:w-12 sm:h-12 text-pink-400" />
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-md">
              <Lock size={15} strokeWidth={2.5} />
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-3">
            <ShieldCheck size={14} className="text-amber-400" />
            <span>
              {isKundli
                ? "Vedic Shastra Verified • Private Chart"
                : isLove
                ? "Parashari 5th & 7th Bhava • Love Fact Check"
                : "Ashtakoota Milan • 36 Guna Shastra"}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight max-w-xl leading-snug">
            {isKundli
              ? "लॉगिन करके अपनी सम्पूर्ण जन्म कुंडली देखें"
              : isLove
              ? "लॉगिन करके लव प्रॉब्लम व वैदिक फैक्ट-चेक रिपोर्ट देखें"
              : "लॉगिन करके 36 गुण मिलान रिपोर्ट देखें"}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-lg mt-3 leading-relaxed">
            {isKundli
              ? "Sign in to calculate your authentic Swiss Ephemeris Lahiri birth chart, Navamsha D9, planetary yogas, and Vimshottari Mahadasha timeline with 100% precision."
              : isLove
              ? "Sign in to run real Parashari 5th/7th bhava calculations, Prashna timing, and fact-check your breakup or relationship dispute."
              : "Sign in to generate full Ashtakoota Milan, Nadi Dosha exceptions, Manglik compatibility, and divine astrological matching scores."}
          </p>
        </div>

        {/* Shastra Feature Highlights */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left max-w-2xl mx-auto my-8">
          {isKundli ? (
            <>
              <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex items-start gap-3">
                <CheckCircle2 size={18} className="text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white">सटीक लग्न व नक्षत्र गणना</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">True Sidereal Lahiri Ayanamsa with degrees</p>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex items-start gap-3">
                <CheckCircle2 size={18} className="text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white">D1 लग्न व D9 नवांश चक्र</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Interactive North & South Indian chart diagrams</p>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex items-start gap-3">
                <CheckCircle2 size={18} className="text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white">विंशोत्तरी महादशा व अंतर्दशा</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Complete planetary cycles from birth till 120 years</p>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex items-start gap-3">
                <CheckCircle2 size={18} className="text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white">मांगलिक, कालसर्प व साढ़ेसाती</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Detailed dosha detection and Vedic remedies</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex items-start gap-3">
                <CheckCircle2 size={18} className="text-pink-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white">36 गुण अष्टकूट मिलान</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Varna, Vashya, Tara, Yoni, Maitri, Gana, Bhakoot, Nadi</p>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex items-start gap-3">
                <CheckCircle2 size={18} className="text-pink-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white">नाड़ी दोष व परिहार</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Special Vedic cancellation & shastra rules</p>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex items-start gap-3">
                <CheckCircle2 size={18} className="text-pink-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white">मांगलिक सामंजस्य विश्लेषण</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Mars placement comparison and remedy advice</p>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex items-start gap-3">
                <CheckCircle2 size={18} className="text-pink-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white">दाम्पत्य जीवन अनुकूलता स्कोर</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Comprehensive marital harmony report</p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Login Methods Badge */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/90 border border-amber-500/30 text-amber-200 text-xs font-semibold">
            ✉️ Verified Email &amp; Password Login
          </span>
        </div>

        {/* CTA Buttons */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md mx-auto">
          <SignInButton mode="modal">
            <button
              type="button"
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-sm sm:text-base shadow-[0_4px_25px_rgba(245,158,11,0.35)] transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95"
            >
              <Sparkles size={18} className="fill-slate-950" />
              <span>Sign In with Email</span>
            </button>
          </SignInButton>

          <SignUpButton mode="modal">
            <button
              type="button"
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-amber-200 border border-amber-500/30 hover:border-amber-400 font-semibold text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>नया खाता बनाएं (Sign Up)</span>
            </button>
          </SignUpButton>
        </div>

        {/* Fallback button if Clerk modal is triggered programmatically */}
        {onSignIn && (
          <div className="relative z-10 mt-3 text-center sm:hidden">
            <button
              type="button"
              onClick={onSignIn}
              className="text-xs text-amber-400/80 hover:text-amber-300 underline"
            >
              Tap here if login modal didn't open
            </button>
          </div>
        )}

        {/* Privacy Note & Secondary Navigation */}
        <div className="relative z-10 mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-400" />
            <span>DPDP Act 2023 Compliant • 100% Private & Confidential • Bank-Grade Security</span>
          </div>

          {onNavigate && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ page: "landing" })}
                className="hover:text-amber-300 transition-colors cursor-pointer"
              >
                ← Back to Home
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => onNavigate({ page: "consult" })}
                className="hover:text-amber-300 transition-colors cursor-pointer"
              >
                Consult Astrologers
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
