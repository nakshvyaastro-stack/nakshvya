/**
 * PaymentPromptModal — High-Converting In-Conversation Wallet/Recharge Sheet.
 */

import React from "react";
import { Wallet, Sparkles, Zap, ShieldCheck, ArrowRight } from "lucide-react";

interface PaymentPromptModalProps {
  messageQuota: number;
  freeCredits: number;
  paidCredits: number;
  onPayFromWallet: () => void;
  onOpenWallet: () => void;
  onBack: () => void;
}

export function PaymentPromptModal({
  messageQuota,
  freeCredits,
  paidCredits,
  onPayFromWallet,
  onOpenWallet,
  onBack,
}: PaymentPromptModalProps) {
  const hasEnoughCredits = freeCredits >= 25 || paidCredits >= 25;

  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-[#0b101d] rounded-t-3xl sm:rounded-2xl p-6 max-w-sm w-full text-center shadow-[0_0_50px_rgba(245,158,11,0.2)] border-t sm:border border-amber-500/50 relative overflow-hidden animate-in fade-in duration-200 max-h-[92dvh] overflow-y-auto">
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500/20 to-orange-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto mb-3.5 shadow-md">
          <Sparkles size={24} className="animate-pulse" />
        </div>

        <h3 className="font-serif font-bold text-xl text-amber-200 mb-1.5">
          परामर्श जारी रखें
        </h3>
        <p className="text-xs text-slate-300 mb-4 leading-relaxed">
          आचार्य जी आपके जन्म जन्मांतर के योग और उपाय बता रहे हैं। बातचीत में रुकावट न आने दें।
        </p>

        {/* Current Balance Bar */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs mb-4">
          <span className="text-slate-400">Available Balance:</span>
          <span className="font-bold text-amber-300">
            {freeCredits.toFixed(0)} Free | ₹{paidCredits.toFixed(0)} Paid
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {hasEnoughCredits ? (
            <button
              type="button"
              onClick={onPayFromWallet}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
            >
              <Zap size={16} className="fill-current text-slate-950" />
              <span>Use Wallet Balance to Continue</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenWallet}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/30 border border-amber-400/40 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
            >
              <Wallet size={16} />
              <span>Recharge Wallet (Get Up to 80% Bonus)</span>
            </button>
          )}

          {!hasEnoughCredits && (
            <div className="text-[10px] text-emerald-400 font-semibold flex items-center justify-center gap-1">
              <Sparkles size={11} />
              <span>Special Offer: ₹49 me ₹75 Talktime</span>
            </div>
          )}

          <button
            type="button"
            onClick={onBack}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs font-semibold border border-slate-800 transition-colors cursor-pointer"
          >
            Leave Consultation For Now
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 mt-4 pt-3 border-t border-slate-800/80">
          <ShieldCheck size={12} className="text-emerald-400" />
          <span>100% Secure & Confidential Astrology Guidance</span>
        </div>
      </div>
    </div>
  );
}
