import React, { useState, useRef } from "react";
import { Sparkles, Download, Share2, ShieldCheck, CreditCard, Wand2, RefreshCw } from "lucide-react";
import type { UserProfile } from "../../types";
import { AvatarSelectorModal } from "./AvatarSelectorModal";
import { UniversalShareModal } from "./UniversalShareModal";
import { getAvatarById, type CosmicAvatar } from "../../data/cosmicAvatars";
import {
  roundRect,
  exportAndShareCard,
  canvasToBlob,
  downloadBlob,
} from "../../lib/viralCards/canvasExporter";

interface CosmicHolographicCardProps {
  userProfile: UserProfile;
  onFlexOnStory?: () => void;
}

export const CosmicHolographicCard: React.FC<CosmicHolographicCardProps> = ({
  userProfile,
  onFlexOnStory,
}) => {
  const [avatar, setAvatar] = useState<CosmicAvatar>(() =>
    getAvatarById(userProfile.gender === "female" ? "star-empress" : "star-emperor")
  );
  const [isAvatarSelectorOpen, setIsAvatarSelectorOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [tiltStyle, setTiltStyle] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });

  // Universal Share Destination Picker Modal
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [fallbackBlob, setFallbackBlob] = useState<Blob | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);

  const displayName = (userProfile.displayName || "Astro Seeker").toUpperCase();
  const lagna = userProfile.birthDate ? "SIMHA (LEO)" : "VEDIC SOVEREIGN";
  const nakshatra = userProfile.birthDate ? "PURVA PHALGUNI" : "ROHINI NAKSHATRA";
  const serialNo = "AG-" + Math.abs(displayName.split("").reduce((acc, char) => acc + char.charCodeAt(0), 1000)).toString().padStart(4, "0") + "-VIP";

  // Mouse tilt interaction (CRED / Apple Card style 3D perspective)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -12;
    const rotateY = ((x - centerX) / centerX) * 12;
    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setTiltStyle({ rotateX, rotateY, glareX, glareY });
  };

  const handleMouseLeave = () => {
    setTiltStyle({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  const buildVipCanvas = (): HTMLCanvasElement => {
    const width = 1200;
    const height = 750;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");

    // 1. Luxury Metallic Dark Foil Gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#070b16");
    grad.addColorStop(0.3, "#131b33");
    grad.addColorStop(0.7, "#0f1629");
    grad.addColorStop(1, "#060913");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Gold Glow nebulae
    const radGlow = ctx.createRadialGradient(width - 250, 200, 50, width - 250, 200, 450);
    radGlow.addColorStop(0, "rgba(245, 158, 11, 0.28)");
    radGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = radGlow;
    ctx.fillRect(0, 0, width, height);

    // 2. Gold Foil Card Border
    ctx.strokeStyle = "rgba(245, 158, 11, 0.6)";
    ctx.lineWidth = 4;
    roundRect(ctx, 40, 40, width - 80, height - 80, 32);
    ctx.stroke();

    ctx.strokeStyle = "rgba(245, 158, 11, 0.2)";
    ctx.lineWidth = 1;
    roundRect(ctx, 52, 52, width - 104, height - 104, 24);
    ctx.stroke();

    // 3. Top Header: Verified Badge
    ctx.textAlign = "left";
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("✦ ASTROGURU • VERIFIED VEDIC IDENTITY PASS ✦", 80, 115);

    ctx.textAlign = "right";
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 20px monospace";
    ctx.fillText(serialNo, width - 80, 115);

    // 4. Chip Hologram Icon
    ctx.fillStyle = "rgba(245, 158, 11, 0.2)";
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    roundRect(ctx, 80, 160, 90, 65, 12);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(245, 158, 11, 0.5)";
    ctx.beginPath();
    ctx.moveTo(80, 192);
    ctx.lineTo(170, 192);
    ctx.moveTo(125, 160);
    ctx.lineTo(125, 225);
    ctx.stroke();

    // 5. User Avatar & Details
    const avX = 140;
    const avY = 320;
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(avX, avY, 55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = "52px sans-serif";
    ctx.fillText(avatar.emoji, avX, avY + 18);

    // Name & Title
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 44px serif";
    ctx.fillText(displayName, 230, 310);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(`${avatar.title.toUpperCase()} • ${avatar.tagline}`, 230, 350);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "20px sans-serif";
    ctx.fillText(`Lagna: ${lagna}   |   Nakshatra: ${nakshatra}`, 230, 385);

    // 6. VIP Metrics Bar
    const meterY = 460;
    const meters = [
      { label: "WEALTH KARMA", val: "96%", desc: "Dhana Yoga Active", color: "#10b981" },
      { label: "AURA RIZZ", val: "94%", desc: "Magnetic Main Character", color: "#ec4899" },
      { label: "CHANAKYA WIT", val: "98%", desc: "Strategic Empire Mindset", color: "#f59e0b" },
    ];

    meters.forEach((m, idx) => {
      const mx = 80 + idx * 350;
      ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
      ctx.strokeStyle = "rgba(245, 158, 11, 0.3)";
      ctx.lineWidth = 1.5;
      roundRect(ctx, mx, meterY, 320, 140, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = m.color;
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(m.label, mx + 20, meterY + 38);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 38px monospace";
      ctx.fillText(m.val, mx + 20, meterY + 84);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "16px sans-serif";
      ctx.fillText(m.desc, mx + 20, meterY + 116);
    });

    // 7. Footer Seal & Watermark
    ctx.textAlign = "left";
    ctx.fillStyle = "#64748b";
    ctx.font = "18px sans-serif";
    ctx.fillText("SHASTRA PRECISION: SUB-ARCMINUTE SWISS EPHEMERIS", 80, height - 75);

    ctx.textAlign = "right";
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("astroguru.sitekraft.dev", width - 80, height - 75);

    return canvas;
  };

  const getViralCaption = () =>
    `👑 *MY VEDIC COSMIC VIP PASS* 👑\n\n` +
    `👤 *Name:* ${displayName}\n` +
    `✨ *Archetype:* ${avatar.title} (${avatar.tagline})\n` +
    `💰 *Wealth Karma:* 96% (Dhana Yoga Active)\n` +
    `🔥 *Aura Rizz:* 94% (Magnetic Main Character)\n` +
    `🧠 *Chanakya Wit:* 98% (Strategic Empire Mind)\n\n` +
    `✦ Get your holographic Cosmic ID card free on AstroGuru: ${typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev"}/profile`;

  // Universal 1-Tap Share: Mobile native sheet or destination picker modal
  const handleUniversalShare = async () => {
    setIsExporting(true);
    try {
      const canvas = buildVipCanvas();
      const origin = typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev";
      await exportAndShareCard({
        canvas,
        filename: `${displayName.replace(/\s+/g, "_")}_Vedic_Cosmic_Card.png`,
        title: `${displayName}'s Vedic Cosmic Pass`,
        captionText: getViralCaption(),
        shareUrl: `${origin}/profile`,
        onFallback: (b) => {
          setFallbackBlob(b);
          setIsShareModalOpen(true);
        },
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadCard = async () => {
    setIsExporting(true);
    try {
      const canvas = buildVipCanvas();
      const blob = await canvasToBlob(canvas);
      downloadBlob(blob, `${displayName.replace(/\s+/g, "_")}_Vedic_Cosmic_Card.png`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full my-6 select-none">
      <div className="flex items-center justify-between gap-3 mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
          <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Holographic Cosmic VIP Identity Pass
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsAvatarSelectorOpen(true)}
          className="text-xs px-3 py-1 rounded-full bg-slate-800 border border-slate-700 hover:border-amber-500/50 text-slate-200 flex items-center gap-1.5 cursor-pointer transition-all"
        >
          <Wand2 size={12} className="text-amber-400" />
          <span>Switch Avatar</span>
        </button>
      </div>

      {/* 3D Holographic Card Container */}
      <div
        style={{ perspective: 1000 }}
        className="w-full"
      >
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            transform: `rotateX(${tiltStyle.rotateX}deg) rotateY(${tiltStyle.rotateY}deg)`,
            transition: "transform 0.15s ease-out",
          }}
          className="relative w-full aspect-[1.6/1] sm:aspect-[1.8/1] rounded-3xl bg-gradient-to-br from-[#070b16] via-[#131b33] to-[#080d1a] border-2 border-amber-500/50 p-5 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_40px_rgba(245,158,11,0.2)] overflow-hidden cursor-pointer"
        >
          {/* Dynamic Metallic Holographic Glare Overlay */}
          <div
            style={{
              background: `radial-gradient(circle at ${tiltStyle.glareX}% ${tiltStyle.glareY}%, rgba(255,255,255,0.25) 0%, rgba(245,158,11,0.12) 30%, transparent 65%)`,
            }}
            className="absolute inset-0 pointer-events-none"
          />

          {/* Micro Geometric Foil Background Pattern */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

          {/* Card Top Row: Chip & Brand Watermark */}
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              {/* EMV Chip Style Graphic */}
              <div className="w-11 h-8 rounded-lg bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-700 border border-amber-200 shadow-inner flex items-center justify-center p-1">
                <div className="w-full h-full border border-amber-800/40 rounded flex flex-col justify-between">
                  <div className="h-0.5 bg-amber-800/40 w-full" />
                  <div className="h-0.5 bg-amber-800/40 w-full" />
                </div>
              </div>
              <span className="text-[10px] font-bold tracking-widest text-amber-400 uppercase">
                ✦ Astroguru Sovereign ✦
              </span>
            </div>

            <div className="text-[10px] font-mono tracking-widest text-slate-400">
              {serialNo}
            </div>
          </div>

          {/* Card Middle: User Persona & Celestial Avatar */}
          <div className="flex items-center gap-4 sm:gap-5 mt-4 sm:mt-6 relative z-10">
            {/* Avatar Halo */}
            <div className="relative">
              <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br ${avatar.gradient} p-0.5 shadow-xl`}>
                <div className="w-full h-full rounded-2xl bg-slate-950/80 backdrop-blur-sm flex items-center justify-center text-3xl sm:text-4xl">
                  {avatar.emoji}
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-500 border border-slate-950 flex items-center justify-center text-[10px] text-black font-bold">
                ✓
              </div>
            </div>

            <div>
              <div className="text-sm sm:text-lg font-serif font-bold text-white tracking-wide">
                {displayName}
              </div>
              <div className="text-xs text-amber-400 font-medium">
                {avatar.title} • {avatar.tagline}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Lagna: <strong className="text-slate-200">{lagna}</strong> • Nakshatra:{" "}
                <strong className="text-slate-200">{nakshatra}</strong>
              </div>
            </div>
          </div>

          {/* Card Bottom: 3 Shastric Power Indicators */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-4 sm:mt-6 pt-3 border-t border-slate-800/80 relative z-10 text-center sm:text-left">
            <div className="p-1.5 sm:p-2 rounded-xl bg-slate-900/60 border border-emerald-500/30">
              <div className="text-[9px] sm:text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                Wealth Karma
              </div>
              <div className="font-mono font-bold text-sm sm:text-base text-white">96%</div>
            </div>

            <div className="p-1.5 sm:p-2 rounded-xl bg-slate-900/60 border border-pink-500/30">
              <div className="text-[9px] sm:text-[10px] font-bold text-pink-400 uppercase tracking-wider">
                Aura Rizz
              </div>
              <div className="font-mono font-bold text-sm sm:text-base text-white">94%</div>
            </div>

            <div className="p-1.5 sm:p-2 rounded-xl bg-slate-900/60 border border-amber-500/30">
              <div className="text-[9px] sm:text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                Chanakya Wit
              </div>
              <div className="font-mono font-bold text-sm sm:text-base text-white">98%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Uncluttered Action Bar: ONE Universal Share Button + Download Button */}
      <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={handleUniversalShare}
          disabled={isExporting}
          className="sm:col-span-2 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 hover:from-amber-600 hover:to-rose-700 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50"
        >
          {isExporting ? <RefreshCw size={15} className="animate-spin" /> : <Share2 size={15} />}
          <span>📲 Share VIP Card (Insta, WhatsApp, Snap)</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadCard}
          disabled={isExporting}
          className="w-full py-3 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
        >
          <Download size={14} />
          <span>Save VIP Card</span>
        </button>
      </div>

      {/* Avatar Switcher Modal */}
      <AvatarSelectorModal
        isOpen={isAvatarSelectorOpen}
        onClose={() => setIsAvatarSelectorOpen(false)}
        selectedAvatarId={avatar.id}
        onSelectAvatar={(av) => setAvatar(av)}
        title="Switch Your Cosmic Avatar"
      />

      {/* Universal Destination Picker Modal */}
      <UniversalShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        imageBlob={fallbackBlob}
        filename={`${displayName.replace(/\s+/g, "_")}_Vedic_Cosmic_Card.png`}
        title={`${displayName}'s Vedic Cosmic Pass`}
        captionText={getViralCaption()}
        shareUrl={`${typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev"}/profile`}
      />
    </div>
  );
};
