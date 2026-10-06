import React, { useState } from "react";
import { Sparkles, MessageCircle, Download, Sun, RefreshCw, Camera } from "lucide-react";
import type { UserProfile } from "../../types";
import {
  roundRect,
  wrapText,
  shareCardImageWithCaption,
  shareToInstagramStory,
  canvasToBlob,
  downloadBlob,
} from "../../lib/viralCards/canvasExporter";

interface DailyCosmicCoffeeWidgetProps {
  userProfile?: UserProfile;
}

export const DailyCosmicCoffeeWidget: React.FC<DailyCosmicCoffeeWidgetProps> = ({ userProfile }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const today = new Date();
  const dayName = today.toLocaleDateString("en-IN", { weekday: "long" });
  const dateStr = today.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const userName = userProfile?.displayName ? userProfile.displayName.split(" ")[0] : "Seeker";

  // Planetary alignments by weekday
  const dailyData: Record<string, {
    energy: number;
    title: string;
    greenFlag: string;
    redFlag: string;
    luckyColor: string;
    luckyHour: string;
    colorHex: string;
  }> = {
    Monday: {
      energy: 91,
      title: "Chandra Emotional Alchemy",
      greenFlag: "Trust your strongest gut instinct on creative and relationship moves.",
      redFlag: "Do not reply to text messages sent after midnight.",
      luckyColor: "Pearl Silver",
      luckyHour: "10:15 AM – 11:45 AM",
      colorHex: "#e2e8f0",
    },
    Tuesday: {
      energy: 96,
      title: "Mangal Sovereign Power",
      greenFlag: "Pitch your boldest business idea or initiate hard conversations. You have the upper hand.",
      redFlag: "Avoid road-rage and petty ego debates with people who lack vision.",
      luckyColor: "Ruby Coral",
      luckyHour: "2:30 PM – 4:00 PM",
      colorHex: "#f87171",
    },
    Wednesday: {
      energy: 94,
      title: "Budha Chanakya Velocity",
      greenFlag: "Sign contracts, close sales, negotiate fees and publish written content.",
      redFlag: "Don't overcommit your calendar to please people you barely like.",
      luckyColor: "Emerald Green",
      luckyHour: "11:00 AM – 1:00 PM",
      colorHex: "#34d399",
    },
    Thursday: {
      energy: 98,
      title: "Guru Mahalakshmi Grace",
      greenFlag: "High-ticket financial planning, mentorship, spiritual chanting and career leaps.",
      redFlag: "Overthinking past setbacks when the stars are actively blessing your present.",
      luckyColor: "Saffron Gold",
      luckyHour: "8:00 AM – 9:30 AM",
      colorHex: "#fbbf24",
    },
    Friday: {
      energy: 95,
      title: "Shukra Magnetic Attraction",
      greenFlag: "Romantic dates, luxury shopping, personal grooming, and networking over dinner.",
      redFlag: "Saying yes to plans when your social battery is at 10%.",
      luckyColor: "Rose Diamond",
      luckyHour: "5:00 PM – 6:45 PM",
      colorHex: "#f472b6",
    },
    Saturday: {
      energy: 89,
      title: "Shani Karmic Justice",
      greenFlag: "Long-term compounding, disciplined workouts, clearing debts, and helping elders.",
      redFlag: "Expecting overnight miracles without putting in the deliberate sweat.",
      luckyColor: "Midnight Sapphire",
      luckyHour: "4:30 PM – 6:00 PM",
      colorHex: "#60a5fa",
    },
    Sunday: {
      energy: 97,
      title: "Surya Golden Radiance",
      greenFlag: "Self-reflection, morning sun exposure, spending time with father/family, leadership vision.",
      redFlag: "Dimming your confidence to make insecure people comfortable.",
      luckyColor: "Solar Gold",
      luckyHour: "7:00 AM – 8:30 AM",
      colorHex: "#f59e0b",
    },
  };

  const current = dailyData[dayName] || dailyData["Thursday"];

  const buildDailyCanvas = (isVerticalStory: boolean = false): HTMLCanvasElement => {
    const width = 1080;
    const height = isVerticalStory ? 1920 : 1080;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");

    // Dark Cosmic Gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#080d1a");
    grad.addColorStop(0.5, "#121b33");
    grad.addColorStop(1, "#070b16");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Radial Glow
    const rad = ctx.createRadialGradient(width / 2, 280, 40, width / 2, 280, 460);
    rad.addColorStop(0, "rgba(245, 158, 11, 0.22)");
    rad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, width, height);

    // Gold Border Frame
    ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
    ctx.lineWidth = 3;
    roundRect(ctx, 40, 40, width - 80, height - 80, 28);
    ctx.stroke();

    // Top Header
    ctx.textAlign = "center";
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(`✦ ASTROGURU • DAILY COSMIC COFFEE (${dateStr.toUpperCase()}) ✦`, width / 2, 110);

    // Energy Metric
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 56px serif";
    ctx.fillText(`${current.energy}% COSMIC ENERGY`, width / 2, 210);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText(current.title.toUpperCase(), width / 2, 260);

    // Green Flag Box
    const greenFlagY = isVerticalStory ? 400 : 320;
    const boxHeight = isVerticalStory ? 240 : 190;
    ctx.fillStyle = "rgba(6, 78, 59, 0.55)";
    ctx.strokeStyle = "rgba(16, 185, 129, 0.4)";
    ctx.lineWidth = 2;
    roundRect(ctx, 80, greenFlagY, width - 160, boxHeight, 20);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#34d399";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("🟢 GREEN FLAG OF THE DAY", 110, greenFlagY + 45);

    ctx.fillStyle = "#ffffff";
    ctx.font = "26px sans-serif";
    wrapText(ctx, current.greenFlag, 110, greenFlagY + 95, width - 220, 36);

    // Red Flag Box
    const redFlagY = isVerticalStory ? 690 : 540;
    ctx.fillStyle = "rgba(127, 29, 29, 0.55)";
    ctx.strokeStyle = "rgba(239, 68, 68, 0.45)";
    ctx.lineWidth = 2;
    roundRect(ctx, 80, redFlagY, width - 160, boxHeight, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f87171";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("🔴 RED FLAG OF THE DAY", 110, redFlagY + 45);

    ctx.fillStyle = "#ffffff";
    ctx.font = "26px sans-serif";
    wrapText(ctx, current.redFlag, 110, redFlagY + 95, width - 220, 36);

    // Lucky Details Bar
    const luckyY = isVerticalStory ? 980 : 760;
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
    ctx.strokeStyle = "rgba(245, 158, 11, 0.3)";
    ctx.lineWidth = 1.5;
    roundRect(ctx, 80, luckyY, width - 160, 130, 20);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(`LUCKY COLOR: ${current.luckyColor.toUpperCase()}   •   POWER HOUR: ${current.luckyHour}`, width / 2, luckyY + 75);

    // Watermark
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("astroguru.sitekraft.dev", width / 2, height - 75);

    return canvas;
  };

  const getViralCaption = () =>
    `☀️ *TODAY'S COSMIC VIBE (${dateStr.toUpperCase()})* ☀️\n\n` +
    `⚡ *Energy Rating:* ${current.energy}% (${current.title})\n` +
    `🟢 *Green Flag:* ${current.greenFlag}\n` +
    `🔴 *Red Flag:* ${current.redFlag}\n` +
    `💎 *Lucky Color:* ${current.luckyColor}\n` +
    `⏳ *Power Hour:* ${current.luckyHour}\n\n` +
    `✨ Get your daily cosmic card at: ${typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev"}`;

  // 1. Google Pay / CRED style Card Image Sharing
  const handleShareCardImage = async () => {
    setIsExporting(true);
    setStatusMessage("Generating high-res transit card...");
    try {
      const canvas = buildDailyCanvas(false);
      const result = await shareCardImageWithCaption(
        canvas,
        `AstroGuru_Daily_Cosmic_${dayName}.png`,
        `Daily Cosmic Transit • ${dateStr}`,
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

  // 2. Strava / Spotify style Instagram Story Sharing (9:16)
  const handleShareInstaStory = async () => {
    setIsExporting(true);
    setStatusMessage("Rendering 9:16 Insta Story...");
    try {
      const canvas = buildDailyCanvas(true);
      const origin = typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev";
      const result = await shareToInstagramStory(
        canvas,
        `AstroGuru_Daily_Cosmic_${dayName}_Story.png`,
        `Daily Cosmic Transit Story`,
        origin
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
  const handleDownloadStatusCard = async () => {
    setIsExporting(true);
    setStatusMessage("Downloading HD transit card...");
    try {
      const canvas = buildDailyCanvas(false);
      const blob = await canvasToBlob(canvas);
      downloadBlob(blob, `AstroGuru_Daily_Cosmic_${dayName}.png`);
      setStatusMessage("Transit card saved to photos/downloads! ✨");
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (e) {
      console.error(e);
      setStatusMessage("Download failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full card-cosmic p-5 sm:p-6 mb-8 bg-gradient-to-br from-[#0c1326] via-[#101935] to-[#080d1c] border border-amber-500/35 shadow-xl relative overflow-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[11px] font-bold uppercase tracking-wider mb-1.5">
            <Sun size={12} className="text-amber-400" />
            <span>Daily Cosmic Coffee • {dateStr}</span>
          </div>
          <h3 className="font-serif text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <span>{dayName}&rsquo;s Transit:</span>
            <span className="text-amber-300">{current.title}</span>
          </h3>
        </div>

        {/* Energy Pill */}
        <div className="px-3.5 py-1.5 rounded-full bg-slate-900 border border-amber-500/30 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold text-slate-300">Cosmic Energy:</span>
          <span className="font-mono font-bold text-sm text-amber-300">{current.energy}%</span>
        </div>
      </div>

      {/* 2-Column: Green Flag & Red Flag */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 my-4">
        <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 space-y-1">
          <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <span>🟢 Green Flag of the Day</span>
          </div>
          <p className="text-xs text-slate-100 leading-relaxed">
            {current.greenFlag}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-red-950/40 border border-red-500/30 space-y-1">
          <div className="text-[11px] font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
            <span>🔴 Red Flag of the Day</span>
          </div>
          <p className="text-xs text-slate-100 leading-relaxed">
            {current.redFlag}
          </p>
        </div>
      </div>

      {/* Status Feedback Toast */}
      {statusMessage && (
        <div className="my-2 p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs text-center font-bold animate-in fade-in">
          {statusMessage}
        </div>
      )}

      {/* Lucky Metadata & Sharing Bar */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3 text-slate-300 flex-wrap">
          <span>Lucky Color: <strong className="text-amber-300">{current.luckyColor}</strong></span>
          <span>•</span>
          <span>Power Hour: <strong className="text-amber-300">{current.luckyHour}</strong></span>
        </div>

        {/* Action Buttons Suite */}
        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
          <button
            type="button"
            onClick={handleShareCardImage}
            disabled={isExporting}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-[#25D366]/20 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
          >
            {isExporting ? <RefreshCw size={14} className="animate-spin" /> : <MessageCircle size={14} />}
            <span>Share Card (WhatsApp)</span>
          </button>

          <button
            type="button"
            onClick={handleShareInstaStory}
            disabled={isExporting}
            className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] hover:opacity-90 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/20 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
          >
            <Camera size={13} />
            <span>📸 Insta Story</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadStatusCard}
            disabled={isExporting}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
          >
            <Download size={13} />
            <span>Save HD</span>
          </button>
        </div>
      </div>
    </div>
  );
};
