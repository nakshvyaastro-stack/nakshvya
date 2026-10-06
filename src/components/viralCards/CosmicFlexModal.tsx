import React, { useState } from "react";
import { X, Sparkles, Download, Share2, MessageCircle, RefreshCw, Wand2, Camera } from "lucide-react";
import type { KundliData } from "../../types";
import { generateKundliCosmicFlex, type KundliCosmicFlexData } from "../../lib/viralCards/cardInsightsEngine";
import {
  generateKundliFlexCanvas,
  shareCardImageWithCaption,
  shareToInstagramStory,
  canvasToBlob,
  downloadBlob,
} from "../../lib/viralCards/canvasExporter";
import { AvatarSelectorModal } from "./AvatarSelectorModal";
import type { CosmicAvatar } from "../../data/cosmicAvatars";

interface CosmicFlexModalProps {
  isOpen: boolean;
  onClose: () => void;
  kundli: KundliData;
}

export const CosmicFlexModal: React.FC<CosmicFlexModalProps> = ({ isOpen, onClose, kundli }) => {
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>("star-emperor");
  const [isAvatarSelectorOpen, setIsAvatarSelectorOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const flexData: KundliCosmicFlexData = generateKundliCosmicFlex(kundli, selectedAvatarId);

  const getViralCaption = () =>
    `🌌 *${flexData.userName.toUpperCase()}'S COSMIC FLEX CARD* 🌌\n\n` +
    `👑 *Archetype:* ${flexData.archetypeTitle}\n` +
    `💰 *Wealth Destiny:* ${flexData.wealthScore}/100 (Dhana Yoga Active)\n` +
    `🔥 *Aura Rizz:* ${flexData.auraRizz}\n` +
    `🚩 *Toxic Red Flag:* ${flexData.toxicRedFlag}\n` +
    `🚀 *Karmic Peak:* ${flexData.karmicPeakEra}\n\n` +
    `✨ Calculate your free Cosmic Flex here: ${typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev"}/kundli`;

  // 1. Google Pay / CRED Style: Shares actual image file + caption directly via native share
  const handleShareCardImage = async () => {
    setIsExporting(true);
    setStatusMessage("Generating high-res card image...");
    try {
      const canvas = await generateKundliFlexCanvas(flexData);
      const result = await shareCardImageWithCaption(
        canvas,
        `${kundli.name.replace(/\s+/g, "_")}_Cosmic_Flex.png`,
        `${flexData.userName}'s Cosmic Flex Card`,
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

  // 2. Strava / Spotify Style: 9:16 vertical Instagram Story sharing
  const handleShareInstaStory = async () => {
    setIsExporting(true);
    setStatusMessage("Preparing 9:16 Insta Story...");
    try {
      const canvas = await generateKundliFlexCanvas(flexData);
      const origin = typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev";
      const result = await shareToInstagramStory(
        canvas,
        `${kundli.name.replace(/\s+/g, "_")}_Insta_Story.png`,
        `${flexData.userName}'s Cosmic Flex Story`,
        `${origin}/kundli`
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
    setStatusMessage("Downloading 1080x1920 HD Story...");
    try {
      const canvas = await generateKundliFlexCanvas(flexData);
      const blob = await canvasToBlob(canvas);
      downloadBlob(blob, `${kundli.name.replace(/\s+/g, "_")}_Cosmic_Flex.png`);
      setStatusMessage("Card image saved to your photos/downloads! ✨");
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (e) {
      console.error(e);
      setStatusMessage("Download failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#070d1a] border border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-[0_0_60px_rgba(245,158,11,0.25)] text-slate-100 max-h-[95vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-slate-900/90 border border-slate-700 hover:bg-slate-800 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Top Action Bar */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={13} />
            <span>9:16 Insta Story Flex</span>
          </div>

          <button
            type="button"
            onClick={() => setIsAvatarSelectorOpen(true)}
            className="text-xs px-3 py-1 rounded-full bg-slate-800 border border-slate-700 hover:border-amber-500/50 text-slate-200 flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Wand2 size={12} className="text-amber-400" />
            <span>Change Avatar</span>
          </button>
        </div>

        {/* 9:16 Card Preview */}
        <div className="relative w-full rounded-2xl bg-gradient-to-b from-[#0b1224] via-[#10142b] to-[#070b16] border-2 border-amber-500/40 p-4 sm:p-5 shadow-2xl overflow-hidden text-center space-y-3.5">
          {/* Subtle Ambient Stars */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(245,158,11,0.15),transparent_60%)] pointer-events-none" />

          {/* Header */}
          <div className="text-[11px] font-bold text-amber-400/90 tracking-widest uppercase">
            ✦ Astroguru Vedic AI • Cosmic Flex ✦
          </div>

          {/* Avatar & Name */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => setIsAvatarSelectorOpen(true)}
              className="relative w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 border-2 border-amber-300 flex items-center justify-center text-3xl shadow-[0_0_25px_rgba(245,158,11,0.5)] hover:scale-105 transition-transform cursor-pointer"
            >
              {flexData.avatar.emoji}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-900 border border-amber-400 flex items-center justify-center text-[10px] text-amber-300">
                ✏️
              </div>
            </button>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mt-2">
              {flexData.userName.toUpperCase()}
            </h3>
            <div className="text-[11px] text-slate-300 mt-0.5">
              Lagna: <strong className="text-amber-300">{flexData.lagnaSign}</strong> • Moon:{" "}
              <strong className="text-amber-300">{flexData.moonSign}</strong>
            </div>
          </div>

          {/* 5 High-Impact Flex Items */}
          <div className="space-y-2.5 text-left">
            {/* 1. Archetype */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-amber-500/30">
              <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                👑 1. The Archetype
              </div>
              <div className="font-serif font-bold text-sm text-white mt-0.5">
                {flexData.archetypeTitle}
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                {flexData.archetypeTag}
              </p>
            </div>

            {/* 2. Wealth Destiny */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-emerald-500/30">
              <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
                <span>💰 2. Wealth Destiny</span>
                <span className="font-mono text-xs">{flexData.wealthScore}/100</span>
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {flexData.wealthVerdict}
              </p>
            </div>

            {/* 3. Aura & Social Rizz */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-pink-500/30">
              <div className="text-[10px] font-bold text-pink-400 uppercase tracking-wider">
                🔥 3. Aura & Social Rizz
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {flexData.auraRizz}
              </p>
            </div>

            {/* 4. Toxic Red Flag */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-red-500/35">
              <div className="text-[10px] font-bold text-red-400 uppercase tracking-wider">
                🚩 4. Toxic Red Flag (Brutal Truth)
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {flexData.toxicRedFlag}
              </p>
            </div>

            {/* 5. Karmic Peak */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-purple-500/35">
              <div className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">
                🚀 5. Karmic Breakthrough Era
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                {flexData.karmicPeakEra}
              </p>
            </div>
          </div>

          {/* Card Footer Watermark */}
          <div className="pt-1 text-[11px] text-slate-400">
            ✨ Calculate your Cosmic Flex free at <br />
            <strong className="text-amber-300">astroguru.sitekraft.dev</strong>
          </div>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div className="my-2.5 p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs text-center font-bold animate-in fade-in">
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
            <span>📲 Share Card Image (WhatsApp & Chats)</span>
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
              className="py-3 px-3 rounded-xl bg-slate-800/90 border border-slate-700 hover:bg-slate-700/80 text-amber-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
            >
              <Download size={15} />
              <span>💾 Download HD</span>
            </button>
          </div>
        </div>
      </div>

      {/* Avatar Picker Modal */}
      <AvatarSelectorModal
        isOpen={isAvatarSelectorOpen}
        onClose={() => setIsAvatarSelectorOpen(false)}
        selectedAvatarId={selectedAvatarId}
        onSelectAvatar={(av: CosmicAvatar) => setSelectedAvatarId(av.id)}
        title="Choose Your Cosmic Avatar"
      />
    </div>
  );
};
