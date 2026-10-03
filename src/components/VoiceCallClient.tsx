import { useState } from "react";
import {
  ArrowLeft,
  MessageCircle,
  PhoneCall,
  Sparkles,
  ShieldCheck,
  Bell,
  CheckCircle2,
  Radio,
  Headphones,
} from "lucide-react";
import type { Counsellor, UserProfile } from "../types";

interface VoiceCallClientProps {
  counsellor: Counsellor;
  userProfile: UserProfile;
  paidCredits: number;
  onEndCall: () => void;
  onDeductBalance: (amount: number) => boolean;
  onOpenWallet: () => void;
  onSwitchToChat: () => void;
}

export default function VoiceCallClient({
  counsellor,
  userProfile,
  onEndCall,
  onSwitchToChat,
}: VoiceCallClientProps) {
  const [waitlistJoined, setWaitlistJoined] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0c1222] border border-amber-500/30 shadow-2xl p-6 sm:p-8 text-slate-100 flex flex-col items-center text-center overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-60 h-60 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top bar with back button */}
        <div className="w-full flex items-center justify-between mb-6 z-10">
          <button
            onClick={onEndCall}
            className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <Radio size={12} className="text-amber-400 animate-pulse" />
            <span>Private Beta</span>
          </div>
          <div className="w-8" />
        </div>

        {/* Astrologer Portrait & Halo */}
        <div className="relative mb-5 z-10">
          <div className="relative w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-amber-500 via-orange-400 to-amber-200 shadow-xl shadow-amber-500/15">
            <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 border-2 border-[#0c1222]">
              <img
                src={counsellor.portrait}
                alt={counsellor.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(counsellor.name)}&background=1e293b&color=cbd5e1`;
                }}
              />
            </div>
          </div>
          <div className="absolute -bottom-2 right-2 p-1.5 rounded-full bg-slate-900 border border-amber-500/40 text-amber-400">
            <Headphones size={16} />
          </div>
        </div>

        {/* Astrologer Details */}
        <div className="z-10 mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-slate-900/80 border border-amber-500/20 text-amber-300 text-[11px] font-semibold mb-2">
            <Sparkles size={11} className="text-amber-400" />
            {counsellor.specialties[0] || "Vedic Specialist"}
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-100 flex items-center justify-center gap-2">
            {counsellor.name}
            <ShieldCheck size={20} className="text-emerald-400 shrink-0" />
            {counsellor.isAI && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-800/80 px-2 py-0.5 text-[10px] font-bold tracking-wider text-slate-300 border border-slate-700">
                🤖 AI
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
            {counsellor.tagline}
          </p>
        </div>

        {/* Coming Soon Notice Card */}
        <div className="w-full p-4 rounded-2xl bg-slate-900/90 border border-amber-500/20 mb-6 text-left z-10">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0 mt-0.5">
              <PhoneCall size={18} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Live Voice Call Coming Soon
              </h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                To guarantee 100% crystal-clear studio audio without browser packet drops on mobile and web, our dedicated direct telephony line is rolling out shortly.
              </p>
              <div className="flex items-center gap-2 mt-2.5 text-[11px] text-amber-300 font-medium">
                <CheckCircle2 size={13} className="text-emerald-400" />
                <span>AI Chat with Voice Notes is active right now!</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-3 z-10">
          {/* Switch to Chat (Primary) */}
          <button
            id="btn-switch-to-chat"
            type="button"
            onClick={onSwitchToChat}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 hover:from-amber-400 hover:to-orange-400 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
          >
            <MessageCircle size={18} />
            <span>Consult {counsellor.name.split(" ")[0]} on Chat Now</span>
          </button>

          {/* Waitlist Toggle */}
          <button
            type="button"
            onClick={() => setWaitlistJoined(true)}
            disabled={waitlistJoined}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-700 bg-slate-900/60 hover:bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            {waitlistJoined ? (
              <>
                <CheckCircle2 size={14} className="text-emerald-400" />
                <span>Added to Voice VIP Priority List</span>
              </>
            ) : (
              <>
                <Bell size={14} className="text-amber-400" />
                <span>Notify Me When Live Calling Opens</span>
              </>
            )}
          </button>
        </div>

        <button
          onClick={onEndCall}
          className="mt-4 text-xs text-slate-500 hover:text-slate-400 transition-colors z-10 cursor-pointer"
        >
          Cancel and return to astrologers
        </button>
      </div>
    </div>
  );
}
