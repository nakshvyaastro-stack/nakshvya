import React, { useState, useRef, useEffect, useMemo } from "react";
import { Sparkles, Download, Share2, ShieldCheck, Wand2, RefreshCw, Lock, ArrowRight, CheckCircle2, Camera, X } from "lucide-react";
import type { UserProfile } from "../../types";
import { AvatarSelectorModal } from "./AvatarSelectorModal";
import { UniversalShareModal } from "./UniversalShareModal";
import { getAvatarById, type CosmicAvatar } from "../../data/cosmicAvatars";
import { calculateVipPassData, type VipCardData } from "../../lib/viralCards/vipCardEngine";
import {
  roundRect,
  exportAndShareCard,
  canvasToBlob,
  downloadBlob,
} from "../../lib/viralCards/canvasExporter";

interface CosmicHolographicCardProps {
  userProfile: UserProfile;
  onFlexOnStory?: () => void;
  onCompleteProfile?: () => void;
}

export const CosmicHolographicCard: React.FC<CosmicHolographicCardProps> = ({
  userProfile,
  onFlexOnStory,
  onCompleteProfile,
}) => {
  const [avatar, setAvatar] = useState<CosmicAvatar>(() =>
    getAvatarById(userProfile.gender === "female" ? "star-empress" : "star-emperor")
  );
  const [isAvatarSelectorOpen, setIsAvatarSelectorOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [tiltStyle, setTiltStyle] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Custom User Photo for VIP Card
  const [customPhoto, setCustomPhoto] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("astroguru_vip_custom_photo") || null;
    }
    return null;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Universal Share Destination Picker Modal
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [fallbackBlob, setFallbackBlob] = useState<Blob | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const result = reader.result as string;
      setCustomPhoto(result);
      try {
        localStorage.setItem("astroguru_vip_custom_photo", result);
      } catch {
        // Quota exceeded if image is huge
      }

      // Automatically back up to Cloudinary
      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ file: result, folder: "astroguru_vip_passes" }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.url) {
            setCustomPhoto(data.url);
            try {
              localStorage.setItem("astroguru_vip_custom_photo", data.url);
            } catch {}
          }
        }
      } catch (err) {
        console.warn("Cloudinary photo upload fallback to local preview:", err);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setCustomPhoto(null);
    try {
      localStorage.removeItem("astroguru_vip_custom_photo");
    } catch {}
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const touchQuery = window.matchMedia("(pointer: coarse)");
      setIsTouchDevice(touchQuery.matches || "ontouchstart" in window);
      const listener = (e: MediaQueryListEvent) => setIsTouchDevice(e.matches);
      touchQuery.addEventListener("change", listener);
      return () => touchQuery.removeEventListener("change", listener);
    }
  }, []);

  // Compute authentic Vedic calculations from Swiss Ephemeris
  const vipData: VipCardData = useMemo(() => {
    return calculateVipPassData(userProfile);
  }, [userProfile]);

  const { isReady, displayName, serialNo, lagna, nakshatra, meters } = vipData;

  // CRED / Apple Card style 3D perspective mouse tilt (disabled on touch devices to ensure smooth scrolling)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchDevice || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;
    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setTiltStyle({ rotateX, rotateY, glareX, glareY });
  };

  const handleMouseLeave = () => {
    setTiltStyle({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  const buildVipCanvas = async (): Promise<HTMLCanvasElement> => {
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

    // 5. User Avatar / Photo & Details
    const avX = 140;
    const avY = 320;
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(avX, avY, 55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (customPhoto) {
      try {
        const img = new Image();
        img.src = customPhoto;
        if (img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(avX, avY, 53, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, avX - 53, avY - 53, 106, 106);
          ctx.restore();
        } else {
          await new Promise<void>((resolve) => {
            img.onload = () => {
              ctx.save();
              ctx.beginPath();
              ctx.arc(avX, avY, 53, 0, Math.PI * 2);
              ctx.clip();
              ctx.drawImage(img, avX - 53, avY - 53, 106, 106);
              ctx.restore();
              resolve();
            };
            img.onerror = () => resolve();
          });
        }
      } catch {
        ctx.textAlign = "center";
        ctx.font = "52px sans-serif";
        ctx.fillText(avatar.emoji, avX, avY + 18);
      }
    } else {
      ctx.textAlign = "center";
      ctx.font = "52px sans-serif";
      ctx.fillText(avatar.emoji, avX, avY + 18);
    }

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

    // 6. VIP Metrics Bar (Calculated Real Values)
    const meterY = 460;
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

  const getViralCaption = () => {
    if (!isReady) {
      return (
        `👑 *VEDIC COSMIC VIP PASS* 👑\n\n` +
        `👤 *Name:* ${displayName}\n` +
        `✨ Generate your authentic holographic Vedic VIP Identity Pass free on AstroGuru: ` +
        `${typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev"}/profile`
      );
    }
    return (
      `👑 *MY VEDIC COSMIC VIP PASS* 👑\n\n` +
      `👤 *Name:* ${displayName}\n` +
      `✨ *Archetype:* ${avatar.title} (${avatar.tagline})\n` +
      `🪐 *Lagna:* ${lagna}\n` +
      `🌙 *Nakshatra:* ${nakshatra}\n` +
      `💰 *Wealth Karma:* ${meters[0].val} (${meters[0].desc})\n` +
      `🔥 *Aura Rizz:* ${meters[1].val} (${meters[1].desc})\n` +
      `🧠 *Chanakya Wit:* ${meters[2].val} (${meters[2].desc})\n\n` +
      `✦ Get your holographic Cosmic ID card free on AstroGuru: ${
        typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev"
      }/profile`
    );
  };

  // Universal 1-Tap Share: Mobile native sheet or destination picker modal
  const handleUniversalShare = async () => {
    if (!isReady) {
      if (onCompleteProfile) onCompleteProfile();
      return;
    }
    setIsExporting(true);
    try {
      const canvas = await buildVipCanvas();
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
    if (!isReady) {
      if (onCompleteProfile) onCompleteProfile();
      return;
    }
    setIsExporting(true);
    try {
      const canvas = await buildVipCanvas();
      const blob = await canvasToBlob(canvas);
      downloadBlob(blob, `${displayName.replace(/\s+/g, "_")}_Vedic_Cosmic_Card.png`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full my-4 sm:my-6 select-none">
      {/* Hidden File Input for Custom User Photo */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoUpload}
        className="hidden"
      />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isReady ? "bg-amber-400 animate-ping" : "bg-cyan-400"}`} />
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-300">
            {isReady ? "Holographic Cosmic VIP Identity Pass" : "Cosmic Identity Pass (Birth Details Needed)"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Custom Photo Upload Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs px-2.5 sm:px-3 py-1.5 rounded-full bg-slate-800/90 border border-slate-700 hover:border-amber-500/50 text-slate-200 flex items-center gap-1.5 cursor-pointer transition-all shrink-0 active:scale-95"
            title="Upload your personal picture on VIP Card"
          >
            <Camera size={12} className="text-amber-400" />
            <span className="text-[11px] sm:text-xs">{customPhoto ? "Change Photo" : "Add Photo"}</span>
          </button>

          {customPhoto && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              className="text-xs p-1.5 rounded-full bg-slate-800/90 border border-slate-700 hover:border-red-500/50 text-slate-400 hover:text-red-400 cursor-pointer transition-all shrink-0 active:scale-95"
              title="Remove photo & use celestial avatar"
            >
              <X size={12} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsAvatarSelectorOpen(true)}
            className="text-xs px-2.5 sm:px-3 py-1.5 rounded-full bg-slate-800/90 border border-slate-700 hover:border-amber-500/50 text-slate-200 flex items-center gap-1.5 cursor-pointer transition-all shrink-0 active:scale-95"
          >
            <Wand2 size={12} className="text-amber-400" />
            <span className="text-[11px] sm:text-xs">Avatar</span>
          </button>
        </div>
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
            transform: isTouchDevice
              ? "none"
              : `rotateX(${tiltStyle.rotateX}deg) rotateY(${tiltStyle.rotateY}deg)`,
            transition: isTouchDevice ? "none" : "transform 0.15s ease-out",
          }}
          className="relative w-full min-h-[290px] sm:min-h-[300px] rounded-3xl bg-gradient-to-br from-[#070b16] via-[#131b33] to-[#080d1a] border-2 border-amber-500/50 p-4 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_40px_rgba(245,158,11,0.2)] overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-[0_20px_60px_rgba(245,158,11,0.25)]"
        >
          {/* Dynamic Metallic Holographic Glare Overlay */}
          <div
            style={{
              background: `radial-gradient(circle at ${tiltStyle.glareX}% ${tiltStyle.glareY}%, rgba(255,255,255,0.2) 0%, rgba(245,158,11,0.12) 30%, transparent 65%)`,
            }}
            className="absolute inset-0 pointer-events-none"
          />

          {/* Micro Geometric Foil Background Pattern */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

          {/* Card Top Row: Chip & Brand Watermark */}
          <div className="flex items-center justify-between relative z-10 gap-2">
            <div className="flex items-center gap-2.5">
              {/* EMV Chip Style Graphic */}
              <div className="w-9 h-7 sm:w-11 sm:h-8 rounded-lg bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-700 border border-amber-200 shadow-inner flex items-center justify-center p-0.5 sm:p-1 shrink-0">
                <div className="w-full h-full border border-amber-800/40 rounded flex flex-col justify-between">
                  <div className="h-0.5 bg-amber-800/40 w-full" />
                  <div className="h-0.5 bg-amber-800/40 w-full" />
                </div>
              </div>
              <span className="text-[9px] sm:text-[11px] font-bold tracking-widest text-amber-400 uppercase truncate">
                ✦ Astroguru Sovereign ✦
              </span>
            </div>

            <div className="text-[9px] sm:text-[11px] font-mono tracking-widest text-slate-400 shrink-0">
              {serialNo}
            </div>
          </div>

          {/* Card Middle: User Persona & Celestial Avatar / Custom Photo */}
          <div className="flex items-center gap-3.5 sm:gap-5 my-3 sm:my-4 relative z-10">
            {/* Avatar Halo */}
            <div
              className="relative shrink-0 cursor-pointer group"
              onClick={() => fileInputRef.current?.click()}
              title="Click to upload your photo or change avatar"
            >
              <div className={`w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br ${avatar.gradient} p-0.5 shadow-xl overflow-hidden`}>
                {customPhoto ? (
                  <img
                    src={customPhoto}
                    alt={displayName}
                    className="w-full h-full rounded-[14px] sm:rounded-[18px] object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-2xl bg-slate-950/80 backdrop-blur-sm flex items-center justify-center text-2xl sm:text-4xl">
                    {avatar.emoji}
                  </div>
                )}
              </div>
              <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border border-slate-950 flex items-center justify-center text-[10px] font-bold ${
                isReady ? "bg-amber-500 text-black" : "bg-slate-700 text-slate-300"
              }`}>
                {customPhoto ? "📷" : isReady ? "✓" : "!"}
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-base sm:text-xl font-serif font-bold text-white tracking-wide truncate">
                {displayName}
              </div>
              <div className="text-xs sm:text-sm text-amber-400 font-medium truncate">
                {avatar.title} • {avatar.tagline}
              </div>
              <div className="text-[10px] sm:text-xs text-slate-300 mt-0.5 flex flex-wrap gap-x-2">
                <span>
                  Lagna: <strong className={isReady ? "text-amber-300" : "text-slate-400"}>{lagna}</strong>
                </span>
                <span>•</span>
                <span>
                  Nakshatra: <strong className={isReady ? "text-amber-300" : "text-slate-400"}>{nakshatra}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Card Bottom: 3 Shastric Power Indicators (Authentic Real Values) */}
          <div className="grid grid-cols-3 gap-1.5 sm:gap-3 pt-2.5 sm:pt-3 border-t border-slate-800/80 relative z-10 text-center sm:text-left">
            {meters.map((m) => (
              <div
                key={m.label}
                className="p-1.5 sm:p-2.5 rounded-xl bg-slate-900/70 border border-slate-700/60 overflow-hidden"
              >
                <div
                  style={{ color: m.color }}
                  className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider truncate"
                >
                  {m.label}
                </div>
                <div className="font-mono font-bold text-xs sm:text-base text-white mt-0.5">
                  {m.val}
                </div>
                <div className="text-[8px] sm:text-[10px] text-slate-400 truncate hidden xs:block">
                  {m.desc}
                </div>
              </div>
            ))}
          </div>

          {/* Locked Overlay / Prompt Banner when Birth Details Missing */}
          {!isReady && (
            <div className="absolute inset-x-2 bottom-2 z-20 p-2.5 sm:p-3 rounded-2xl bg-slate-950/95 border border-amber-500/50 backdrop-blur-md flex items-center justify-between gap-2 shadow-2xl">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Lock size={15} />
                </div>
                <div className="text-left min-w-0">
                  <span className="text-[11px] font-bold text-amber-300 block truncate">
                    Set Birth Details to Cast Authentic VIP Pass
                  </span>
                  <span className="text-[9px] text-slate-400 block truncate">
                    Calculate true Swiss Ephemeris Lagna, Moon Nakshatra &amp; Karma
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onCompleteProfile}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-md shrink-0 cursor-pointer transition-all active:scale-95"
              >
                <span>Enter Details</span>
                <ArrowRight size={12} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={isReady ? handleUniversalShare : onCompleteProfile}
          disabled={isExporting}
          className="sm:col-span-2 w-full min-h-[48px] py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 hover:from-amber-600 hover:to-rose-700 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50"
        >
          {isExporting ? (
            <RefreshCw size={16} className="animate-spin" />
          ) : isReady ? (
            <Share2 size={16} />
          ) : (
            <Lock size={16} />
          )}
          <span>
            {isReady
              ? "📲 Share Real VIP Card (Insta Story, WhatsApp, Snap)"
              : "✦ Enter Birth Details to Reveal & Share VIP Card ✦"}
          </span>
        </button>

        <button
          type="button"
          onClick={isReady ? handleDownloadCard : onCompleteProfile}
          disabled={isExporting}
          className="w-full min-h-[48px] py-3 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
        >
          {isReady ? <Download size={15} /> : <ArrowRight size={15} />}
          <span>{isReady ? "Save VIP Card" : "Complete Profile"}</span>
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
