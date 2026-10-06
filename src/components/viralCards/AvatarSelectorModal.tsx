import React from "react";
import { X, Sparkles, Check } from "lucide-react";
import { COSMIC_AVATARS, type CosmicAvatar } from "../../data/cosmicAvatars";

interface AvatarSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedAvatarId: string;
  onSelectAvatar: (avatar: CosmicAvatar) => void;
  title?: string;
}

export const AvatarSelectorModal: React.FC<AvatarSelectorModalProps> = ({
  isOpen,
  onClose,
  selectedAvatarId,
  onSelectAvatar,
  title = "Choose Your Celestial Avatar",
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0a1020] border border-amber-500/40 rounded-3xl p-4 sm:p-6 shadow-[0_0_50px_rgba(245,158,11,0.25)] text-slate-100 max-h-[90dvh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles size={13} />
            <span>Cosmic Identity</span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-amber-200">{title}</h2>
          <p className="text-xs text-slate-400 mt-1">
            Pick the archetype that represents your soul energy for your 9:16 Story Card
          </p>
        </div>

        {/* Avatars Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 gap-3.5">
          {COSMIC_AVATARS.map((avatar) => {
            const isSelected = avatar.id === selectedAvatarId;
            return (
              <button
                key={avatar.id}
                type="button"
                onClick={() => {
                  onSelectAvatar(avatar);
                  onClose();
                }}
                className={`group relative p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? "bg-amber-500/15 border-amber-400 ring-2 ring-amber-400/50 shadow-lg shadow-amber-500/20"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40"
                }`}
              >
                {isSelected && (
                  <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-md">
                    <Check size={12} strokeWidth={3} />
                  </div>
                )}
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${avatar.gradient} flex items-center justify-center text-3xl shadow-md mb-2.5 group-hover:scale-105 transition-transform`}
                >
                  {avatar.emoji}
                </div>
                <div className="font-serif font-bold text-sm text-slate-100 flex items-center gap-1.5">
                  {avatar.title}
                </div>
                <div className="text-[11px] font-medium text-amber-400/90 mt-0.5">
                  {avatar.name} • {avatar.element}
                </div>
                <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {avatar.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
