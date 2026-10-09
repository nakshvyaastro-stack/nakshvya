import React, { useState } from "react";
import { X, Heart, MessageCircle, Copy, Check, Sparkles, Wand2 } from "lucide-react";
import { AvatarSelectorModal } from "./AvatarSelectorModal";
import { getAvatarById, type CosmicAvatar } from "../../data/cosmicAvatars";

interface PartnerInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  inviterName: string;
  inviterDob: string;
  inviterTob?: string;
  inviterPob?: string;
  inviterGender?: "male" | "female";
  mode?: "vivah" | "crush" | "bff";
}

export const PartnerInviteModal: React.FC<PartnerInviteModalProps> = ({
  isOpen,
  onClose,
  inviterName,
  inviterDob,
  inviterTob = "12:00",
  inviterPob = "India",
  inviterGender = "male",
  mode = "vivah",
}) => {
  const [avatar, setAvatar] = useState<CosmicAvatar>(() =>
    getAvatarById(inviterGender === "female" ? "star-empress" : "cosmic-maverick")
  );
  const [isAvatarSelectorOpen, setIsAvatarSelectorOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev";
  const defaultInviterName =
    mode === "crush"
      ? "Your Admirer"
      : mode === "bff"
      ? "Your Bestie"
      : inviterGender === "female"
      ? "Your Girl"
      : "Your Guy";
  const safeName = inviterName.trim() || defaultInviterName;
  
  // Construct Invite Link
  const queryParams = new URLSearchParams({
    inviter: safeName,
    dob: inviterDob,
    tob: inviterTob,
    pob: inviterPob,
    gender: inviterGender,
    avatar: avatar.id,
    mode,
  });
  const inviteUrl = `${origin}/kundli-matching?${queryParams.toString()}`;

  const messageText =
    mode === "crush"
      ? `Hey! ✨ Someone wants to check our 36-Guna crush compatibility on AstroGuru!\n\n` +
        `Tap here to pick your celestial avatar, enter your birth details, and reveal our crush vibe card 🔮💖:\n` +
        `${inviteUrl}`
      : mode === "bff"
      ? `Hey! ✨ Someone wants to test our BFF soulmate chemistry on AstroGuru!\n\n` +
        `Tap here to pick your avatar, enter your birth details, and reveal our besties synergy card 🔮🤝:\n` +
        `${inviteUrl}`
      : `Hey! ✨ Someone wants to see our 36-Guna cosmic vibe on AstroGuru!\n\n` +
        `Tap here to pick your celestial avatar, enter your birth details, and reveal our couple compatibility card 🔮💖:\n` +
        `${inviteUrl}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSendWhatsApp = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Vedic Compatibility Vibe Check",
          text: messageText,
          url: inviteUrl,
        });
        return;
      } catch (err: any) {
        if (err.name === "AbortError") return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(messageText)}`, "_blank");
  };

  const modalTitle =
    mode === "crush"
      ? "Invite Your Crush"
      : mode === "bff"
      ? "Invite Your Bestie"
      : "Invite Your Partner";

  const modalSubtitle =
    mode === "crush"
      ? "Don't know crush's birth time? Send this link on WhatsApp. Once they enter it, your secret Crush Vibe Card will unlock!"
      : mode === "bff"
      ? "Ask your bestie for their birth details on WhatsApp to unlock your 36-Guna BFF Synergy Card!"
      : "Don't know their birth time? Send this link on WhatsApp. Once they enter it, your joint Duo Story Card will be unlocked!";

  const previewHeading =
    mode === "crush"
      ? "What Your Crush Will See:"
      : mode === "bff"
      ? "What Your Bestie Will See:"
      : "What Your Partner Will See:";

  const previewQuote =
    mode === "crush"
      ? `“Hey! ✨ ${safeName} wants to check your crush compatibility on AstroGuru. Pick your avatar & enter your birth details to reveal your vibe card! 🔮”`
      : mode === "bff"
      ? `“Hey! ✨ ${safeName} wants to test your BFF soulmate synergy on AstroGuru. Pick your avatar & enter your birth details to reveal your bestie card! 🤝”`
      : `“Hey! ✨ ${safeName} wants to reveal your 36-Guna cosmic vibe on AstroGuru. Pick your avatar & enter your birth details to unlock your couple story card! 🔮”`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0a0f20] border border-pink-500/40 rounded-3xl p-4 sm:p-6 shadow-[0_0_60px_rgba(236,72,153,0.3)] text-slate-100 max-h-[90dvh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-slate-900 border border-slate-700 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/40 text-pink-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Heart size={13} className="text-pink-400 fill-pink-400/30" />
            <span>Secret Vibe Check</span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-pink-200">
            {modalTitle}
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-sm mx-auto">
            {modalSubtitle}
          </p>
        </div>

        {/* Inviter Avatar Preview */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${avatar.gradient} flex items-center justify-center text-2xl shadow-md`}>
              {avatar.emoji}
            </div>
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Your Cosmic Identity:</div>
              <div className="font-serif font-bold text-sm text-white">
                {safeName} • {avatar.title}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsAvatarSelectorOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Wand2 size={12} className="text-amber-400" />
            <span>Change</span>
          </button>
        </div>

        {/* Preview of Partner Message */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-950/20 to-purple-950/20 border border-pink-500/25 mb-6 text-xs text-slate-300 space-y-2">
          <div className="text-[10px] font-bold text-pink-400 uppercase tracking-wider flex items-center gap-1">
            <Sparkles size={11} />
            <span>{previewHeading}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-[11px] text-slate-300 leading-relaxed break-words">
            {previewQuote}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleSendWhatsApp}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#25D366]/20 cursor-pointer transition-all active:scale-95"
          >
            <MessageCircle size={18} />
            <span>Send Secret Invite on WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
          >
            {copied ? (
              <>
                <Check size={16} className="text-emerald-400" />
                <span className="text-emerald-300">Invite Link Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy size={16} />
                <span>Copy Shareable Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Avatar Selector */}
      <AvatarSelectorModal
        isOpen={isAvatarSelectorOpen}
        onClose={() => setIsAvatarSelectorOpen(false)}
        selectedAvatarId={avatar.id}
        onSelectAvatar={(av: CosmicAvatar) => setAvatar(av)}
        title="Choose Your Avatar"
      />
    </div>
  );
};
