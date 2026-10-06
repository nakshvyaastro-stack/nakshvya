import React, { useState } from "react";
import { X, Sparkles, Download, Share2, RefreshCw } from "lucide-react";
import type { GunMilanResult } from "../../types";
import { generateCoupleVibeCheck, type CoupleVibeCheckData } from "../../lib/viralCards/cardInsightsEngine";
import {
  generateCoupleVibeCanvas,
  exportAndShareCard,
  canvasToBlob,
  downloadBlob,
} from "../../lib/viralCards/canvasExporter";
import { AvatarSelectorModal } from "./AvatarSelectorModal";
import { UniversalShareModal } from "./UniversalShareModal";
import type { CosmicAvatar } from "../../data/cosmicAvatars";

interface CoupleVibeModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: GunMilanResult;
  initialBoyAvatarId?: string;
  initialGirlAvatarId?: string;
  mode?: "vivah" | "crush" | "bff";
}

export const CoupleVibeModal: React.FC<CoupleVibeModalProps> = ({
  isOpen,
  onClose,
  result,
  initialBoyAvatarId = "cosmic-maverick",
  initialGirlAvatarId = "star-empress",
  mode = "vivah",
}) => {
  const [boyAvatarId, setBoyAvatarId] = useState(initialBoyAvatarId);
  const [girlAvatarId, setGirlAvatarId] = useState(initialGirlAvatarId);
  const [pickingFor, setPickingFor] = useState<"boy" | "girl" | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Universal Destination Picker Modal
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [fallbackBlob, setFallbackBlob] = useState<Blob | null>(null);

  if (!isOpen) return null;

  const vibeData: CoupleVibeCheckData = generateCoupleVibeCheck(result, boyAvatarId, girlAvatarId, mode);
  const modeTitle = mode === "crush" ? "Crush Vibe Radar" : mode === "bff" ? "BFF Soulmate Meter" : "Couple Vibe Check";

  const getViralCaption = () =>
    `❤️ *${vibeData.boyName.toUpperCase()} & ${vibeData.girlName.toUpperCase()} — ${modeTitle.toUpperCase()}* ❤️\n\n` +
    `💫 *Score:* ${vibeData.totalScore}/36 Gunas (${vibeData.cosmicVerdict})\n` +
    `🔥 *${vibeData.chemistryTitle.replace(/^[^\w]+/, "")}:* ${vibeData.chemistryScore}%\n` +
    `✨ *${vibeData.wealthMultiplierTitle.replace(/^[^\w]+/, "")}:* ${vibeData.wealthMultiplier}\n` +
    `🚩 *${vibeData.silentTreatmentTitle.replace(/^[^\w]+/, "")}:* ${vibeData.silentTreatmentRoast}\n` +
    `🏆 *${vibeData.weddingProbabilityTitle.replace(/^[^\w]+/, "")}:* ${vibeData.weddingProbability}%\n\n` +
    `✨ Test your cosmic chemistry free here: ${typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev"}/kundli-matching`;

  // Universal 1-Tap Share: Native mobile share sheet or destination picker modal
  const handleUniversalShare = async () => {
    setIsExporting(true);
    setStatusMessage(`Generating high-res ${modeTitle} card...`);
    try {
      const canvas = await generateCoupleVibeCanvas(vibeData);
      const origin = typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev";
      const { sharedNative, blob } = await exportAndShareCard({
        canvas,
        filename: `${vibeData.boyName}_and_${vibeData.girlName}_${mode}_Vibe.png`,
        title: `${vibeData.boyName} & ${vibeData.girlName}'s ${modeTitle}`,
        captionText: getViralCaption(),
        shareUrl: `${origin}/kundli-matching`,
        onFallback: (b) => {
          setFallbackBlob(b);
          setIsShareModalOpen(true);
        },
      });

      if (sharedNative) {
        setStatusMessage("Duo Card image shared! 🚀");
        setTimeout(() => setStatusMessage(null), 3500);
      }
    } catch (e) {
      console.error(e);
      setStatusMessage("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  // Direct PNG Download
  const handleDownload = async () => {
    setIsExporting(true);
    setStatusMessage(`Downloading 1080x1920 HD ${modeTitle} Story...`);
    try {
      const canvas = await generateCoupleVibeCanvas(vibeData);
      const blob = await canvasToBlob(canvas);
      downloadBlob(blob, `${vibeData.boyName}_and_${vibeData.girlName}_${mode}_Vibe.png`);
      setStatusMessage("Card image saved to photos/downloads! ✨");
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (e) {
      console.error(e);
      setStatusMessage("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#080b18] border border-pink-500/40 rounded-3xl p-4 sm:p-6 shadow-[0_0_60px_rgba(236,72,153,0.25)] text-slate-100 max-h-[90dvh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-slate-900/90 border border-slate-700 hover:bg-slate-800 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Top Tag */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 border border-pink-500/40 text-pink-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={13} />
            <span>9:16 {modeTitle} Card</span>
          </div>
          <span className="text-[11px] text-slate-400">Tap avatar to change</span>
        </div>

        {/* 9:16 Card Preview */}
        <div className="relative w-full rounded-2xl bg-gradient-to-b from-[#120a22] via-[#0b1022] to-[#080918] border-2 border-pink-500/40 p-4 sm:p-5 shadow-2xl overflow-hidden text-center space-y-3.5">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(236,72,153,0.18),transparent_60%)] pointer-events-none" />

          {/* Header */}
          <div className="text-[11px] font-bold text-pink-400/90 tracking-widest uppercase">
            ✦ Astroguru • {modeTitle.toUpperCase()} ✦
          </div>

          {/* Duo Avatars */}
          <div className="flex items-center justify-center gap-5 pt-1">
            <button
              type="button"
              onClick={() => setPickingFor("boy")}
              className="relative w-15 h-15 rounded-full bg-slate-900 border-2 border-sky-400 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(56,189,248,0.4)] hover:scale-105 transition-transform cursor-pointer"
            >
              {vibeData.boyAvatar.emoji}
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-900 border border-sky-400 flex items-center justify-center text-[9px] text-sky-300">
                ✏️
              </div>
            </button>

            <span className="text-2xl animate-pulse">💖</span>

            <button
              type="button"
              onClick={() => setPickingFor("girl")}
              className="relative w-15 h-15 rounded-full bg-slate-900 border-2 border-pink-400 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(244,114,182,0.4)] hover:scale-105 transition-transform cursor-pointer"
            >
              {vibeData.girlAvatar.emoji}
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-900 border border-pink-400 flex items-center justify-center text-[9px] text-pink-300">
                ✏️
              </div>
            </button>
          </div>

          {/* Names */}
          <h3 className="font-serif text-lg sm:text-xl font-bold text-white mt-1">
            {vibeData.boyName.toUpperCase()} & {vibeData.girlName.toUpperCase()}
          </h3>

          {/* 36-Guna Score Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/50 text-amber-300 font-bold text-sm shadow-md">
            <span>💫 Score:</span>
            <span className="font-mono text-base">{vibeData.totalScore} / 36 Gunas</span>
          </div>

          <p className="font-serif italic text-xs text-pink-300 max-w-xs mx-auto">
            &ldquo;{vibeData.cosmicVerdict}&rdquo;
          </p>

          {/* 5 Duo Vibe Pointers */}
          <div className="space-y-2.5 text-left">
            {/* 1. Chemistry */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-pink-500/30">
              <div className="text-[10px] font-bold text-pink-400 uppercase tracking-wider flex items-center justify-between">
                <span>🔥 1. {vibeData.chemistryTitle}</span>
                <span className="font-mono text-xs">{vibeData.chemistryScore}%</span>
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {vibeData.chemistryInsight}
              </p>
            </div>

            {/* 2. Wealth Multiplier */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-emerald-500/30">
              <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                💰 2. {vibeData.wealthMultiplierTitle}
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {vibeData.wealthMultiplier}
              </p>
            </div>

            {/* 3. Silent Treatment Roast */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-amber-500/30">
              <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                🚩 3. {vibeData.silentTreatmentTitle}
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {vibeData.silentTreatmentRoast}
              </p>
            </div>

            {/* 4. Karmic Green Flag */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-sky-500/30">
              <div className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">
                ✨ 4. {vibeData.karmicGreenFlagTitle}
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {vibeData.karmicGreenFlag}
              </p>
            </div>

            {/* 5. Marriage Probability */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-purple-500/35">
              <div className="text-[10px] font-bold text-purple-400 uppercase tracking-wider flex items-center justify-between">
                <span>🏆 5. {vibeData.weddingProbabilityTitle}</span>
                <span className="font-mono text-xs">{vibeData.weddingProbability}%</span>
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                Classical Shastra calculations confirm rare high-harmony marital resonance.
              </p>
            </div>
          </div>

          {/* Footer Watermark */}
          <div className="pt-1 text-[11px] text-slate-400">
            ✨ Calculate your couple vibe free at <br />
            <strong className="text-pink-300">astroguru.sitekraft.dev</strong>
          </div>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div className="my-2.5 p-2 rounded-xl bg-pink-500/20 border border-pink-500/40 text-pink-300 text-xs text-center font-bold animate-in fade-in">
            {statusMessage}
          </div>
        )}

        {/* Uncluttered Action Bar: ONE Universal Share Button + Download Button */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={handleUniversalShare}
            disabled={isExporting}
            className="sm:col-span-2 w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-pink-500/25 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {isExporting ? (
              <RefreshCw size={17} className="animate-spin" />
            ) : (
              <Share2 size={17} />
            )}
            <span>📲 Share Card (Insta, WhatsApp, Snap)</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="w-full py-3.5 px-3 rounded-xl bg-slate-800/90 border border-pink-500/30 hover:bg-slate-700/80 text-pink-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
          >
            <Download size={15} />
            <span>💾 Save HD</span>
          </button>
        </div>
      </div>

      {/* Avatar Picker for Boy / Girl */}
      <AvatarSelectorModal
        isOpen={pickingFor !== null}
        onClose={() => setPickingFor(null)}
        selectedAvatarId={pickingFor === "boy" ? boyAvatarId : girlAvatarId}
        onSelectAvatar={(av: CosmicAvatar) => {
          if (pickingFor === "boy") setBoyAvatarId(av.id);
          else setGirlAvatarId(av.id);
        }}
        title={`Choose ${pickingFor === "boy" ? vibeData.boyName : vibeData.girlName}'s Avatar`}
      />

      {/* Universal Destination Picker Modal */}
      <UniversalShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        imageBlob={fallbackBlob}
        filename={`${vibeData.boyName}_and_${vibeData.girlName}_${mode}_Vibe.png`}
        title={`${vibeData.boyName} & ${vibeData.girlName}'s ${modeTitle}`}
        captionText={getViralCaption()}
        shareUrl={`${typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev"}/kundli-matching`}
      />
    </div>
  );
};
