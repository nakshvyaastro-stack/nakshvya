import type { KundliCosmicFlexData, CoupleVibeCheckData } from "./cardInsightsEngine";

/**
 * Native Canvas Drawing Utility to generate 1080x1920 HD Story Cards
 * Zero third-party dependencies, works offline and instantly in any browser.
 */

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function loadCanvasImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!url || typeof window === "undefined") return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}


export function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(" ");
  let line = "";
  let currentY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[n] + " ";
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currentY);
  return currentY + lineHeight;
}

export async function generateKundliFlexCanvas(data: KundliCosmicFlexData): Promise<HTMLCanvasElement> {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get canvas context");

  // 1. Cosmic Background Gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, "#060a14");
  bgGrad.addColorStop(0.3, "#0d162d");
  bgGrad.addColorStop(0.7, "#140e26");
  bgGrad.addColorStop(1, "#070b16");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Stars and Nebula Glows
  const glow = ctx.createRadialGradient(width / 2, 350, 50, width / 2, 350, 450);
  glow.addColorStop(0, "rgba(245, 158, 11, 0.22)");
  glow.addColorStop(0.6, "rgba(168, 85, 247, 0.12)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Draw some ambient stars
  ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
  for (let i = 0; i < 60; i++) {
    const sx = (Math.sin(i * 99) * 0.5 + 0.5) * (width - 80) + 40;
    const sy = (Math.cos(i * 77) * 0.5 + 0.5) * (height - 80) + 40;
    const r = (i % 3) + 1.2;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Elegant Gold Border Frame
  ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
  ctx.lineWidth = 3;
  roundRect(ctx, 40, 40, width - 80, height - 80, 36);
  ctx.stroke();

  ctx.strokeStyle = "rgba(245, 158, 11, 0.15)";
  ctx.lineWidth = 1;
  roundRect(ctx, 52, 52, width - 104, height - 104, 28);
  ctx.stroke();

  // 4. Header: Platform Badge
  ctx.textAlign = "center";
  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("✦ ASTROGURU VEDIC AI • COSMIC FLEX ✦", width / 2, 120);

  // 5. Avatar Badge
  const avatarY = 220;
  ctx.save();
  ctx.shadowColor = "rgba(245, 158, 11, 0.5)";
  ctx.shadowBlur = 35;
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.beginPath();
  ctx.arc(width / 2, avatarY, 65, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  ctx.font = "65px sans-serif";
  ctx.fillText(data.avatar.emoji, width / 2, avatarY + 22);

  // 6. User Name & Lagna Sign
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 52px serif";
  ctx.fillText(data.userName.toUpperCase(), width / 2, 345);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "28px sans-serif";
  ctx.fillText(`Lagna: ${data.lagnaSign}  •  Moon: ${data.moonSign}`, width / 2, 395);

  // 7. 5 Cosmic Flex Cards (Vertical layout)
  const cardStartX = 80;
  const cardWidth = width - 160;
  let currentY = 445;

  const cards = [
    {
      title: "👑 ARCHETYPE",
      highlight: data.archetypeTitle,
      body: data.archetypeTag,
      borderColor: "rgba(245, 158, 11, 0.4)",
      bgGrad: ["rgba(30, 27, 75, 0.7)", "rgba(15, 23, 42, 0.7)"],
    },
    {
      title: `💰 WEALTH DESTINY: ${data.wealthScore}/100`,
      highlight: data.wealthScore >= 96 ? "Maha Dhana Yoga" : data.wealthScore >= 92 ? "Lakshmi Yoga Active" : "Dhana Yoga Active",
      body: data.wealthVerdict,
      borderColor: "rgba(16, 185, 129, 0.4)",
      bgGrad: ["rgba(6, 78, 59, 0.5)", "rgba(15, 23, 42, 0.7)"],
    },
    {
      title: "🔥 AURA & SOCIAL RIZZ",
      highlight: "Magnetic Main Character",
      body: data.auraRizz,
      borderColor: "rgba(236, 72, 153, 0.4)",
      bgGrad: ["rgba(131, 24, 67, 0.5)", "rgba(15, 23, 42, 0.7)"],
    },
    {
      title: "🚩 TOXIC RED FLAG (BRUTAL TRUTH)",
      highlight: "The 2 AM Syndrome",
      body: data.toxicRedFlag,
      borderColor: "rgba(239, 68, 68, 0.45)",
      bgGrad: ["rgba(127, 29, 29, 0.5)", "rgba(15, 23, 42, 0.7)"],
    },
    {
      title: "🚀 KARMIC BREAKTHROUGH ERA",
      highlight: "Planetary Surge Imminent",
      body: data.karmicPeakEra,
      borderColor: "rgba(168, 85, 247, 0.45)",
      bgGrad: ["rgba(88, 28, 135, 0.5)", "rgba(15, 23, 42, 0.7)"],
    },
  ];

  for (const c of cards) {
    const cardHeight = 220;
    ctx.save();
    ctx.strokeStyle = c.borderColor;
    ctx.lineWidth = 2;
    ctx.fillStyle = c.bgGrad[0];
    roundRect(ctx, cardStartX, currentY, cardWidth, cardHeight, 20);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Card Header
    ctx.textAlign = "left";
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(c.title, cardStartX + 28, currentY + 44);

    // Card Highlight
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px serif";
    ctx.fillText(c.highlight, cardStartX + 28, currentY + 84);

    // Card Body (wrapped text)
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "24px sans-serif";
    wrapText(ctx, c.body, cardStartX + 28, currentY + 124, cardWidth - 56, 32);

    currentY += cardHeight + 22;
  }

  // 8. Footer Watermark
  ctx.textAlign = "center";
  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("✨ Unlock Your Cosmic Flex Free at", width / 2, height - 120);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 32px sans-serif";
  ctx.fillText("astroguru.sitekraft.dev", width / 2, height - 75);

  return canvas;
}

export async function generateCoupleVibeCanvas(data: CoupleVibeCheckData): Promise<HTMLCanvasElement> {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get canvas context");

  // 1. Background Gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, "#080b18");
  bgGrad.addColorStop(0.3, "#1a0f2b");
  bgGrad.addColorStop(0.7, "#0c1530");
  bgGrad.addColorStop(1, "#070a16");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Romantic Cosmic Nebulae
  const glow = ctx.createRadialGradient(width / 2, 380, 60, width / 2, 380, 520);
  glow.addColorStop(0, "rgba(236, 72, 153, 0.28)");
  glow.addColorStop(0.6, "rgba(168, 85, 247, 0.15)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Stars
  ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
  for (let i = 0; i < 70; i++) {
    const sx = (Math.sin(i * 123) * 0.5 + 0.5) * (width - 80) + 40;
    const sy = (Math.cos(i * 87) * 0.5 + 0.5) * (height - 80) + 40;
    const r = (i % 3) + 1.2;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Border Frame
  ctx.strokeStyle = "rgba(236, 72, 153, 0.45)";
  ctx.lineWidth = 3;
  roundRect(ctx, 40, 40, width - 80, height - 80, 36);
  ctx.stroke();

  ctx.strokeStyle = "rgba(245, 158, 11, 0.2)";
  ctx.lineWidth = 1;
  roundRect(ctx, 52, 52, width - 104, height - 104, 28);
  ctx.stroke();

  // 4. Header Badge
  ctx.textAlign = "center";
  ctx.fillStyle = "#f472b6";
  ctx.font = "bold 26px sans-serif";
  const headerBadge =
    data.mode === "crush"
      ? "✦ ASTROGURU • CRUSH VIBE RADAR ✦"
      : data.mode === "bff"
      ? "✦ ASTROGURU • BFF SOULMATE METER ✦"
      : "✦ ASTROGURU • 36-GUNA COUPLE VIBE CHECK ✦";
  ctx.fillText(headerBadge, width / 2, 120);

  // 5. Duo Avatars (Boy & Girl Facing each other with a heart in middle)
  const avatarY = 240;
  const leftX = width / 2 - 190;
  const rightX = width / 2 + 190;

  // Load custom photos if supplied
  const boyImg = data.boyPhotoUrl ? await loadCanvasImage(data.boyPhotoUrl) : null;
  const girlImg = data.girlPhotoUrl ? await loadCanvasImage(data.girlPhotoUrl) : null;

  // Left Avatar (Boy / Self)
  ctx.save();
  ctx.shadowColor = "rgba(59, 130, 246, 0.5)";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.beginPath();
  ctx.arc(leftX, avatarY, 65, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  if (boyImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(leftX, avatarY, 63, 0, Math.PI * 2);
    ctx.clip();
    const minDim = Math.min(boyImg.naturalWidth, boyImg.naturalHeight);
    const sx = (boyImg.naturalWidth - minDim) / 2;
    const sy = (boyImg.naturalHeight - minDim) / 2;
    ctx.drawImage(boyImg, sx, sy, minDim, minDim, leftX - 63, avatarY - 63, 126, 126);
    ctx.restore();
  } else {
    ctx.font = "60px sans-serif";
    ctx.fillText(data.boyAvatar.emoji, leftX, avatarY + 20);
  }

  // Right Avatar (Girl / Partner / BFF)
  ctx.save();
  ctx.shadowColor = "rgba(236, 72, 153, 0.5)";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.beginPath();
  ctx.arc(rightX, avatarY, 65, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f472b6";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  if (girlImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(rightX, avatarY, 63, 0, Math.PI * 2);
    ctx.clip();
    const minDim = Math.min(girlImg.naturalWidth, girlImg.naturalHeight);
    const sx = (girlImg.naturalWidth - minDim) / 2;
    const sy = (girlImg.naturalHeight - minDim) / 2;
    ctx.drawImage(girlImg, sx, sy, minDim, minDim, rightX - 63, avatarY - 63, 126, 126);
    ctx.restore();
  } else {
    ctx.font = "60px sans-serif";
    ctx.fillText(data.girlAvatar.emoji, rightX, avatarY + 20);
  }

  // Central Heart Icon
  ctx.font = "50px sans-serif";
  ctx.fillText("💖", width / 2, avatarY + 16);

  // Names
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 44px serif";
  ctx.fillText(`${data.boyName.toUpperCase()}  &  ${data.girlName.toUpperCase()}`, width / 2, 365);

  // 36 Guna Score Pill
  const scoreWidth = 440;
  const scoreHeight = 72;
  const scoreX = width / 2 - scoreWidth / 2;
  const scoreY = 405;
  ctx.fillStyle = "rgba(245, 158, 11, 0.2)";
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2;
  roundRect(ctx, scoreX, scoreY, scoreWidth, scoreHeight, 36);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText(`💫 MATCH SCORE: ${data.totalScore} / 36 GUNAS`, width / 2, scoreY + 48);

  // Verdict
  ctx.fillStyle = "#f472b6";
  ctx.font = "bold 32px serif";
  ctx.fillText(`“${data.cosmicVerdict}”`, width / 2, 525);

  // 6. 5 Duo Vibe Pointers
  const cardStartX = 80;
  const cardWidth = width - 160;
  let currentY = 565;

  const coupleCards = [
    {
      title: `${data.chemistryTitle.toUpperCase()}: ${data.chemistryScore}%`,
      highlight: data.mode === "bff" ? "Unmatched Banter" : "Electric Chemistry",
      body: data.chemistryInsight,
      borderColor: "rgba(236, 72, 153, 0.4)",
      bgGrad: ["rgba(131, 24, 67, 0.5)", "rgba(15, 23, 42, 0.7)"],
    },
    {
      title: data.wealthMultiplierTitle.toUpperCase(),
      highlight: data.mode === "bff" ? "Chaos Synergy" : "Power Couple Karma",
      body: data.wealthMultiplier,
      borderColor: "rgba(16, 185, 129, 0.4)",
      bgGrad: ["rgba(6, 78, 59, 0.5)", "rgba(15, 23, 42, 0.7)"],
    },
    {
      title: data.silentTreatmentTitle.toUpperCase(),
      highlight: data.mode === "bff" ? "BFF Dynamic" : "Ego vs Love Dynamic",
      body: data.silentTreatmentRoast,
      borderColor: "rgba(245, 158, 11, 0.4)",
      bgGrad: ["rgba(120, 53, 15, 0.5)", "rgba(15, 23, 42, 0.7)"],
    },
    {
      title: data.karmicGreenFlagTitle.toUpperCase(),
      highlight: "Cosmic Bond",
      body: data.karmicGreenFlag,
      borderColor: "rgba(56, 189, 248, 0.4)",
      bgGrad: ["rgba(12, 74, 110, 0.5)", "rgba(15, 23, 42, 0.7)"],
    },
    {
      title: `${data.weddingProbabilityTitle.toUpperCase()}: ${data.weddingProbability}%`,
      highlight: "Stars Locked In",
      body:
        data.mode === "bff"
          ? "Unshakable lifelong friendship guaranteed by Graha Maitri alignments."
          : data.mode === "crush"
          ? "Cosmic chemistry points strongly towards soulmate potential."
          : "Classical Shastra calculations confirm rare high-harmony marital resonance.",
      borderColor: "rgba(168, 85, 247, 0.45)",
      bgGrad: ["rgba(88, 28, 135, 0.5)", "rgba(15, 23, 42, 0.7)"],
    },
  ];

  for (const c of coupleCards) {
    const cardHeight = 195;
    ctx.save();
    ctx.strokeStyle = c.borderColor;
    ctx.lineWidth = 2;
    ctx.fillStyle = c.bgGrad[0];
    roundRect(ctx, cardStartX, currentY, cardWidth, cardHeight, 20);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Card Header
    ctx.textAlign = "left";
    ctx.fillStyle = "#f472b6";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(c.title, cardStartX + 28, currentY + 38);

    // Card Highlight
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px serif";
    ctx.fillText(c.highlight, cardStartX + 28, currentY + 76);

    // Card Body
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "22px sans-serif";
    wrapText(ctx, c.body, cardStartX + 28, currentY + 114, cardWidth - 56, 30);

    currentY += cardHeight + 18;
  }

  // 7. Footer Watermark
  ctx.textAlign = "center";
  ctx.fillStyle = "#f472b6";
  ctx.font = "bold 26px sans-serif";
  const watermarkPrefix =
    data.mode === "bff"
      ? "✨ Test Your Bestie Bond Free at"
      : data.mode === "crush"
      ? "✨ Check Your Crush Vibe Free at"
      : "✨ Check Your Couple Vibe Free at";
  ctx.fillText(watermarkPrefix, width / 2, height - 120);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 32px sans-serif";
  ctx.fillText("astroguru.sitekraft.dev", width / 2, height - 75);

  return canvas;
}

export async function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Canvas to blob conversion failed"));
    }, "image/png");
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface ShareCardResult {
  status: "shared_native" | "downloaded_clipboard_copied" | "cancelled" | "error";
  message: string;
}

export async function exportAndShareCard(params: {
  canvas: HTMLCanvasElement;
  filename: string;
  title: string;
  captionText: string;
  shareUrl?: string;
  onFallback?: (blob: Blob) => void;
}): Promise<{ sharedNative: boolean; blob: Blob }> {
  const blob = await canvasToBlob(params.canvas);
  const file = new File([blob], params.filename, { type: "image/png" });

  // 1. Mobile Native Share Sheet (Level 2 Web Share with image files)
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: params.title,
        text: params.captionText,
        files: [file],
      });
      return { sharedNative: true, blob };
    } catch (err: any) {
      if (err.name === "AbortError") {
        return { sharedNative: false, blob };
      }
    }
  }

  // 2. Fallback for Desktop & Unsupported Browsers:
  // Auto-download high-res image to device
  downloadBlob(blob, params.filename);

  // Trigger fallback destination picker modal
  if (params.onFallback) {
    params.onFallback(blob);
  }

  return { sharedNative: false, blob };
}

export async function shareToInstagramStory(
  canvas: HTMLCanvasElement,
  filename: string,
  title: string = "Cosmic Flex Story",
  storyLink: string = "https://astroguru.sitekraft.dev"
): Promise<ShareCardResult> {
  try {
    const blob = await canvasToBlob(canvas);
    const file = new File([blob], filename, { type: "image/png" });

    // On mobile devices, native share sheet lets user pick Instagram Stories directly
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title,
          text: `My Vedic Horoscope on AstroGuru 🌌 Check yours: ${storyLink}`,
          files: [file],
        });
        return {
          status: "shared_native",
          message: "Select Instagram Stories from the share sheet! 📸✨",
        };
      } catch (shareErr: any) {
        if (shareErr.name === "AbortError") {
          return { status: "cancelled", message: "Share cancelled." };
        }
      }
    }

    // Desktop / Fallback:
    downloadBlob(blob, filename);
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(storyLink);
      }
    } catch {}

    return {
      status: "downloaded_clipboard_copied",
      message: "📸 9:16 Story Card saved to photos & link copied! Add to your Instagram Story ✨",
    };
  } catch (err: any) {
    console.error("shareToInstagramStory error:", err);
    return {
      status: "error",
      message: "Could not export story card.",
    };
  }
}

export async function shareOrDownloadCanvas(
  canvas: HTMLCanvasElement,
  filename: string,
  title: string,
  text: string
) {
  try {
    const blob = await canvasToBlob(canvas);
    const file = new File([blob], filename, { type: "image/png" });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title,
        text,
        files: [file],
      });
      return { shared: true };
    }
  } catch (err: any) {
    if (err.name === "AbortError") return { cancelled: true };
  }

  // Fallback: direct download
  const blob = await canvasToBlob(canvas);
  downloadBlob(blob, filename);
  return { downloaded: true };
}
