import React, { useState, useRef } from "react";
import { Sparkles, Download, Share2, MessageCircle, ShieldCheck, CreditCard, Wand2 } from "lucide-react";
import type { UserProfile } from "../../types";
import { AvatarSelectorModal } from "./AvatarSelectorModal";
import { getAvatarById, type CosmicAvatar } from "../../data/cosmicAvatars";
import { roundRect } from "../../lib/viralCards/canvasExporter";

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

  const handleDownloadCard = async () => {
    setIsExporting(true);
    try {
      const width = 1200;
      const height = 750;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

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

      // Avatar Badge (Right Side)
      ctx.textAlign = "center";
      ctx.font = "95px sans-serif";
      ctx.fillText(avatar.emoji, width - 170, 240);

      // 5. Name and Archetype
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 48px serif";
      ctx.fillText(displayName, 80, 290);

      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText(`👑 ${avatar.title.toUpperCase()} • ${avatar.tagline}`, 80, 335);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "22px sans-serif";
      ctx.fillText(`Lagna: ${lagna}   •   Nakshatra: ${nakshatra}`, 80, 375);

      // 6. 3 Superpower Meters
      const meterY = 430;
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

      // Download
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${displayName.replace(/\s+/g, "_")}_Vedic_Cosmic_Card.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, "image/png");
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareWhatsApp = () => {
    const text = `👑 *MY VEDIC COSMIC VIP PASS* 👑\n\n` +
      `👤 *Name:* ${displayName}\n` +
      `✨ *Archetype:* ${avatar.title} (${avatar.tagline})\n` +
      `💰 *Wealth Karma:* 96% (Dhana Yoga Active)\n` +
      `🔥 *Aura Rizz:* 94% (Magnetic Main Character)\n` +
      `🧠 *Chanakya Wit:* 98% (Strategic Empire Mind)\n\n` +
      `✦ Get your holographic Cosmic ID card free on AstroGuru: ${window.location.origin}/profile`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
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
          className="text-xs text-slate-300 hover:text-amber-300 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 hover:border-amber-500/40 cursor-pointer transition-all"
        >
          <Wand2 size={12} className="text-amber-400" />
          <span>Switch Avatar</span>
        </button>
      </div>

      {/* 3D Holographic Card Container */}
      <div
        style={{ perspective: 1000 }}
        className="w-full flex justify-center cursor-pointer"
      >
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            transform: `rotateX(${tiltStyle.rotateX}deg) rotateY(${tiltStyle.rotateY}deg)`,
            transition: "transform 0.15s ease-out",
          }}
          className="relative w-full max-w-xl rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#070b16] via-[#10182f] to-[#060913] border-2 border-amber-500/50 shadow-[0_20px_50px_rgba(245,158,11,0.22)] overflow-hidden"
        >
          {/* Holographic Glare Overlay */}
          <div
            style={{
              background: `radial-gradient(circle at ${tiltStyle.glareX}% ${tiltStyle.glareY}%, rgba(245,158,11,0.25) 0%, rgba(168,85,247,0.15) 35%, transparent 70%)`,
            }}
            className="absolute inset-0 pointer-events-none transition-all duration-75"
          />

          {/* Top Bar: Hologram Chip + Serial */}
          <div className="flex items-center justify-between gap-4 relative z-10 mb-6">
            <div className="flex items-center gap-3">
              {/* Gold Chip */}
              <div className="w-11 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 shadow-md flex items-center justify-center">
                <div className="w-full h-full rounded border border-amber-800/60 bg-amber-500/80 grid grid-cols-2 gap-0.5 p-0.5">
                  <div className="border-r border-b border-amber-800/40" />
                  <div className="border-b border-amber-800/40" />
                  <div className="border-r border-amber-800/40" />
                  <div />
                </div>
              </div>
              <span className="font-mono text-[11px] text-amber-300/90 font-bold tracking-wider">
                ASTROGURU VIP
              </span>
            </div>

            <div className="text-right">
              <span className="font-mono text-xs text-slate-400 font-bold tracking-widest block">
                {serialNo}
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold flex items-center justify-end gap-1">
                <ShieldCheck size={11} /> Verified Vedic Shastra
              </span>
            </div>
          </div>

          {/* Center Identity Info */}
          <div className="flex items-start justify-between gap-4 relative z-10 mb-6">
            <div>
              <div className="text-[11px] text-amber-400 font-semibold tracking-wider uppercase mb-0.5">
                ✦ Sovereign Astral Identity
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-white tracking-wide">
                {displayName}
              </h2>
              <div className="text-xs font-semibold text-amber-300 mt-1 flex items-center gap-1.5">
                <span>👑 {avatar.title}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-300 font-normal">{avatar.tagline}</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Lagna: <strong className="text-slate-200">{lagna}</strong> • Nakshatra:{" "}
                <strong className="text-slate-200">{nakshatra}</strong>
              </div>
            </div>

            {/* Glowing Avatar */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-amber-500/20 via-purple-500/20 to-slate-900 border-2 border-amber-400/60 flex items-center justify-center text-4xl sm:text-5xl shadow-[0_0_25px_rgba(245,158,11,0.35)] shrink-0">
              {avatar.emoji}
            </div>
          </div>

          {/* 3 Holographic Superpower Metrics */}
          <div className="grid grid-cols-3 gap-2.5 relative z-10 mb-5">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-emerald-500/30">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                Wealth Karma
              </span>
              <span className="font-mono font-extrabold text-lg text-white block mt-0.5">96%</span>
              <span className="text-[9px] text-slate-400 block truncate">Dhana Yoga</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-pink-500/30">
              <span className="text-[10px] font-bold text-pink-400 uppercase tracking-wider block">
                Aura Rizz
              </span>
              <span className="font-mono font-extrabold text-lg text-white block mt-0.5">94%</span>
              <span className="text-[9px] text-slate-400 block truncate">Main Character</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-amber-500/30">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                Chanakya Wit
              </span>
              <span className="font-mono font-extrabold text-lg text-white block mt-0.5">98%</span>
              <span className="text-[9px] text-slate-400 block truncate">Empire Strategy</span>
            </div>
          </div>

          {/* Bottom Card Footer */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 relative z-10 pt-2 border-t border-slate-800/80">
            <span>Swiss Ephemeris Sub-Arcminute</span>
            <strong className="text-amber-300 font-mono">astroguru.sitekraft.dev</strong>
          </div>
        </div>
      </div>

      {/* Card Action Buttons (Brag & Share) */}
      <div className="max-w-xl mx-auto mt-3 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleDownloadCard}
          disabled={isExporting}
          className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
        >
          <Download size={14} />
          <span>Save VIP Card (PNG)</span>
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className="py-2.5 px-4 rounded-xl bg-[#25D366]/20 border border-[#25D366]/50 hover:bg-[#25D366]/30 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
        >
          <MessageCircle size={14} className="text-[#25D366]" />
          <span>Share VIP on WhatsApp</span>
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
    </div>
  );
};
