import React, { useState } from "react";
import { X, Sparkles, Download, MessageCircle, RefreshCw, Wand2, Camera } from "lucide-react";
import type { GunMilanResult } from "../../types";
import { generateCoupleVibeCheck, type CoupleVibeCheckData } from "../../lib/viralCards/cardInsightsEngine";
import {
  generateCoupleVibeCanvas,
  shareCardImageWithCaption,
  shareToInstagramStory,
  canvasToBlob,
  downloadBlob,
} from "../../lib/viralCards/canvasExporter";
import { AvatarSelectorModal } from "./AvatarSelectorModal";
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

  // 1. Google Pay / CRED Style: Image file + caption sharing
  const handleShareCardImage = async () => {
    setIsExporting(true);
    setStatusMessage(`Generating high-res ${modeTitle} card...`);
    try {
      const canvas = await generateCoupleVibeCanvas(vibeData);
      const result = await shareCardImageWithCaption(
        canvas,
        `${vibeData.boyName}_and_${vibeData.girlName}_${mode}_Vibe.png`,
        `${vibeData.boyName} & ${vibeData.girlName}'s ${modeTitle}`,
        getViralCaption(),
        true
      );
      setStatusMessage(result.message);
      setTimeout(() => setStatusMessage(null), 4500);
    } catch (e) {
      console.error(e);
      setStatusMessage("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  // 2. Strava / Spotify Style: 9:16 Instagram Story sharing
  const handleShareInstaStory = async () => {
    setIsExporting(true);
    setStatusMessage("Preparing 9:16 Insta Story...");
    try {
      const canvas = await generateCoupleVibeCanvas(vibeData);
      const origin = typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev";
      const result = await shareToInstagramStory(
        canvas,
        `${vibeData.boyName}_and_${vibeData.girlName}_Insta_Story.png`,
        `${vibeData.boyName} & ${vibeData.girlName}'s ${modeTitle}`,
        `${origin}/kundli-matching`
      );
      setStatusMessage(result.message);
      setTimeout(() => setStatusMessage(null), 4500);
    } catch (e) {
      console.error(e);
      setStatusMessage("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  // 3. Direct Download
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
      <div className="relative w-full max-w-md bg-[#080b18] border border-pink-500/40 rounded-3xl p-5 sm:p-6 shadow-[0_0_60px_rgba(236,72,153,0.25)] text-slate-100 max-h-[95vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-slate-900/90 border border-slate-700 hover:bg-slate-800 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer"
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
            {/* Boy Avatar */}
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => setPickingFor("boy")}
                className="relative w-15 h-15 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 border-2 border-cyan-300 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(56,189,248,0.4)] hover:scale-105 transition-transform cursor-pointer"
              >
                {vibeData.boyAvatar.emoji}
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-900 border border-cyan-400 flex items-center justify-center text-[9px]">
                  ✏️
                </div>
              </button>
              <div className="text-xs font-bold text-slate-200 mt-1 max-w-[80px] truncate">
                {vibeData.boyName}
              </div>
            </div>

            {/* Heart Connection */}
            <div className="text-2xl animate-pulse">💖</div>

            {/* Girl Avatar */}
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => setPickingFor("girl")}
                className="relative w-15 h-15 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 border-2 border-pink-300 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(236,72,153,0.4)] hover:scale-105 transition-transform cursor-pointer"
              >
                {vibeData.girlAvatar.emoji}
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-900 border border-pink-400 flex items-center justify-center text-[9px]">
                  ✏️
                </div>
              </button>
              <div className="text-xs font-bold text-slate-200 mt-1 max-w-[80px] truncate">
                {vibeData.girlName}
              </div>
            </div>
          </div>

          {/* 36-Guna Score Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-sm font-bold shadow-md">
            <span>💫 Match Score:</span>
            <span className="font-mono text-base text-amber-200 font-extrabold">
              {vibeData.totalScore} / 36
            </span>
          </div>

          <div className="font-serif italic text-pink-300 text-xs sm:text-sm font-medium">
            “{vibeData.cosmicVerdict}”
          </div>

          {/* 5 Dynamic Vibe Pointers */}
          <div className="space-y-2 text-left">
            {/* 1. Passion & Chemistry */}
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-pink-500/30">
              <div className="text-[10px] font-bold text-pink-400 uppercase tracking-wider flex items-center justify-between">
                <span>{vibeData.chemistryTitle}</span>
                <span className="font-mono text-xs">{vibeData.chemistryScore}%</span>
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {vibeData.chemistryInsight}
              </p>
            </div>

            {/* 2. Joint Wealth / Multiplier */}
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-emerald-500/30">
              <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                {vibeData.wealthMultiplierTitle}
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {vibeData.wealthMultiplier}
              </p>
            </div>

            {/* 3. Silent Treatment Roast */}
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-amber-500/30">
              <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                {vibeData.silentTreatmentTitle}
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {vibeData.silentTreatmentRoast}
              </p>
            </div>

            {/* 4. Karmic Green Flag */}
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-cyan-500/30">
              <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                {vibeData.karmicGreenFlagTitle}
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {vibeData.karmicGreenFlag}
              </p>
            </div>

            {/* 5. Wedding / Soulmate Probability */}
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-purple-500/35">
              <div className="text-[10px] font-bold text-purple-400 uppercase tracking-wider flex items-center justify-between">
                <span>{vibeData.weddingProbabilityTitle}</span>
                <span className="font-mono text-xs">{vibeData.weddingProbability}%</span>
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {mode === "bff"
                  ? "Unshakable lifelong friendship guaranteed by Graha Maitri alignments."
                  : mode === "crush"
                  ? "Cosmic chemistry points strongly towards soulmate potential."
                  : "Classical Shastra calculations confirm rare high-harmony marital resonance."}
              </p>
            </div>
          </div>

          {/* Footer Watermark */}
          <div className="pt-1 text-[11px] text-slate-400">
            ✨ {mode === "bff" ? "Test your bestie bond free at" : mode === "crush" ? "Test your crush vibe free at" : "Test your couple compatibility free at"} <br />
            <strong className="text-pink-300">astroguru.sitekraft.dev</strong>
          </div>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div className="my-2.5 p-2 rounded-xl bg-pink-500/20 border border-pink-500/40 text-pink-300 text-xs text-center font-bold animate-in fade-in">
            {statusMessage}
          </div>
        )}

        {/* Action Buttons Suite */}
        <div className="mt-4 space-y-2.5">
          {/* Main Action: Google Pay / CRED style Card Image Sharing */}
          <button
            type="button"
            onClick={handleShareCardImage}
            disabled={isExporting}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {isExporting ? (
              <RefreshCw size={17} className="animate-spin" />
            ) : (
              <MessageCircle size={18} className="text-slate-950 fill-slate-950/20" />
            )}
            <span>📲 Share Duo Card Image (WhatsApp & Chats)</span>
          </button>

          {/* Secondary Row: Instagram Story & Direct Download */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleShareInstaStory}
              disabled={isExporting}
              className="py-3 px-3 rounded-xl bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] hover:opacity-90 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/20 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
            >
              <Camera size={15} />
              <span>📸 Insta Story</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={isExporting}
              className="py-3 px-3 rounded-xl bg-slate-800/90 border border-pink-500/30 hover:bg-slate-700/80 text-pink-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
            >
              <Download size={15} />
              <span>💾 Download HD</span>
            </button>
          </div>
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
    </div>
  );
};
