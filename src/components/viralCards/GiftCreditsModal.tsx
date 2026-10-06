import React, { useState } from "react";
import { X, Gift, MessageCircle, Copy, Check, Sparkles, Heart } from "lucide-react";
import type { UserProfile } from "../../types";

interface GiftCreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile?: UserProfile;
}

export const GiftCreditsModal: React.FC<GiftCreditsModalProps> = ({
  isOpen,
  onClose,
  userProfile,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const senderName = userProfile?.displayName ? userProfile.displayName.split(" ")[0] : "Your Friend";
  const origin = typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev";
  const giftUrl = `${origin}/?giftFrom=${encodeURIComponent(senderName)}&credits=100`;

  const shareText = `🎁 *SPECIAL GIFT FOR YOU!* 🎁\n\n` +
    `Hey! ✨ I just gifted you 100 Free Vedic AI Credits on AstroGuru.\n\n` +
    `You can use it to generate your complete Janam Kundli, check 36-Guna matching, or chat live with AI Vedic Astrologers!\n\n` +
    `Tap here to claim your 100 Credits:\n${giftUrl}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(giftUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0a0f22] border border-amber-500/40 rounded-3xl p-4 sm:p-7 shadow-[0_0_60px_rgba(245,158,11,0.25)] text-slate-100 max-h-[90dvh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-slate-900 border border-slate-700 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Gift Icon Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-3xl shadow-lg shadow-amber-500/30 mx-auto mb-3">
            🎁
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles size={12} />
            <span>Altruistic Gift Loop</span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-amber-200">
            Gift 100 Free Credits to a Friend
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-sm mx-auto">
            Send a free Vedic consultation to your friend or sibling. When they claim it, you receive <strong>+50 Bonus Credits</strong> automatically!
          </p>
        </div>

        {/* Gift Card Visual */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-950/30 via-slate-900 to-purple-950/30 border border-amber-500/35 relative overflow-hidden mb-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <Gift size={16} className="text-amber-400" />
              <span className="font-serif font-bold text-xs uppercase tracking-wider text-amber-300">
                AstroGuru Gift Pass
              </span>
            </div>
            <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded-full">
              +100 CREDITS
            </span>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="text-slate-400">Gifted With Love By:</div>
            <div className="font-serif font-bold text-base text-white">{senderName}</div>
            <p className="text-[11px] text-slate-300 leading-relaxed pt-1">
              Valid for Full Janam Kundli Calculations, 36-Guna Marriage Matching & 24/7 Live AI Astrologer Consultations.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#25D366]/20 cursor-pointer transition-all active:scale-95"
          >
            <MessageCircle size={18} />
            <span>Send 100 Credits Gift on WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
          >
            {copied ? (
              <>
                <Check size={16} className="text-emerald-400" />
                <span className="text-emerald-300">Gift Link Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy size={16} />
                <span>Copy Shareable Gift Link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
