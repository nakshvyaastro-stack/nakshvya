import React, { useState } from "react";
import { X, Check, Copy, Download, MessageCircle, Camera, Ghost, Share2, Sparkles, ExternalLink } from "lucide-react";
import { downloadBlob } from "../../lib/viralCards/canvasExporter";

export interface UniversalShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageBlob: Blob | null;
  filename: string;
  title: string;
  captionText: string;
  shareUrl?: string;
}

export const UniversalShareModal: React.FC<UniversalShareModalProps> = ({
  isOpen,
  onClose,
  imageBlob,
  filename,
  title,
  captionText,
  shareUrl = "https://astroguru.sitekraft.dev",
}) => {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  if (!isOpen) return null;

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(captionText);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {}
  };

  const handleSaveImage = () => {
    if (imageBlob) {
      downloadBlob(imageBlob, filename);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    }
  };

  const handleOpenInstagram = async () => {
    // 1. Ensure image is downloaded to photos/downloads
    if (imageBlob) downloadBlob(imageBlob, filename);
    // 2. Copy referral link for story sticker
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {}

    // 3. Deep link to Instagram Story Camera or Web
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = "instagram://story-camera";
      setTimeout(() => {
        window.open("https://www.instagram.com", "_blank");
      }, 1500);
    } else {
      window.open("https://www.instagram.com", "_blank");
    }
  };

  const handleOpenWhatsApp = async () => {
    if (imageBlob) downloadBlob(imageBlob, filename);
    try {
      await navigator.clipboard.writeText(captionText);
    } catch {}
    window.open(`https://wa.me/?text=${encodeURIComponent(captionText)}`, "_blank");
  };

  const handleOpenSnapchat = () => {
    if (imageBlob) downloadBlob(imageBlob, filename);
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = "snapchat://";
      setTimeout(() => {
        window.open("https://www.snapchat.com", "_blank");
      }, 1500);
    } else {
      window.open("https://www.snapchat.com", "_blank");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 select-none">
      <div className="relative w-full max-w-sm bg-[#080d1a] border border-amber-500/40 rounded-3xl p-4 sm:p-6 shadow-[0_0_60px_rgba(245,158,11,0.25)] text-slate-100 max-h-[90dvh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-slate-900/90 border border-slate-700 hover:bg-slate-800 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[11px] font-bold uppercase tracking-wider mb-2">
            <Sparkles size={12} />
            <span>Card Ready to Share</span>
          </div>
          <h3 className="font-serif text-xl font-bold text-white">
            Choose Destination
          </h3>
          <p className="text-xs text-slate-300 mt-1">
            Card image is saved to your photos/downloads. Tap where you want to share:
          </p>
        </div>

        {/* Action Grid */}
        <div className="space-y-2.5">
          {/* 1. Instagram Story */}
          <button
            type="button"
            onClick={handleOpenInstagram}
            className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] hover:opacity-95 text-white font-bold text-xs sm:text-sm flex items-center justify-between shadow-lg shadow-pink-500/20 cursor-pointer transition-all active:scale-[0.98]"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
                <Camera size={20} />
              </div>
              <div className="text-left">
                <div className="font-bold leading-tight">Instagram Story</div>
                <div className="text-[11px] text-white/80 font-normal">Opens Story Camera & copies link</div>
              </div>
            </div>
            <ExternalLink size={16} className="text-white/80" />
          </button>

          {/* 2. WhatsApp (Status / Chats) */}
          <button
            type="button"
            onClick={handleOpenWhatsApp}
            className="w-full p-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-between shadow-lg shadow-emerald-500/20 cursor-pointer transition-all active:scale-[0.98]"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-950/15 flex items-center justify-center text-slate-950">
                <MessageCircle size={20} />
              </div>
              <div className="text-left">
                <div className="font-bold leading-tight">WhatsApp (Status & Chat)</div>
                <div className="text-[11px] text-slate-900/80 font-normal">Saves image & prepares chat</div>
              </div>
            </div>
            <ExternalLink size={16} className="text-slate-950/70" />
          </button>

          {/* 3. Snapchat Story & Snaps */}
          <button
            type="button"
            onClick={handleOpenSnapchat}
            className="w-full p-3.5 rounded-2xl bg-[#FFFC00] hover:bg-[#ebd000] text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-between shadow-lg shadow-yellow-500/20 cursor-pointer transition-all active:scale-[0.98]"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-950/15 flex items-center justify-center text-slate-950">
                <Ghost size={20} />
              </div>
              <div className="text-left">
                <div className="font-bold leading-tight">Snapchat (Story & Snaps)</div>
                <div className="text-[11px] text-slate-900/80 font-normal">Opens camera roll in Snap</div>
              </div>
            </div>
            <ExternalLink size={16} className="text-slate-950/70" />
          </button>
        </div>

        {/* Secondary Utilities */}
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleSaveImage}
            className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            {downloaded ? <Check size={14} className="text-emerald-400" /> : <Download size={14} />}
            <span>{downloaded ? "Saved!" : "Save PNG"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyCaption}
            className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            <span>{copied ? "Copied!" : "Copy Caption"}</span>
          </button>
        </div>

        <p className="mt-3 text-[11px] text-center text-slate-400">
          💡 <em>On phone:</em> Select image in chat/story to post visual card.
        </p>
      </div>
    </div>
  );
};
