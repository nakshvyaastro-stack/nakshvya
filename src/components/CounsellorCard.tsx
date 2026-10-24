import { Phone, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import type { Counsellor } from "../types";
import RatingStars from "./RatingStars";
import { useLanguage } from "../lib/languageContext";

function formatOrders(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(0)}k`;
  return `${n}`;
}

interface CounsellorCardProps {
  c: Counsellor;
  index: number;
  onSelect: (c: Counsellor) => void;
  onStartChat: (c: Counsellor) => void;
  onStartCall: (c: Counsellor) => void;
}

export default function CounsellorCard({
  c,
  index,
  onSelect,
  onStartChat,
  onStartCall,
}: CounsellorCardProps) {
  const { dict, t } = useLanguage();
  const available = c.waitMinutes === 0;
  const num = String(index + 1).padStart(2, "0");

  return (
    <article
      id={`counsellor-card-${c.slug}`}
      className="relative overflow-hidden transition-all duration-200 bg-slate-900/90 border border-amber-500/20 rounded-2xl hover:border-amber-500/50 hover:shadow-xl hover:shadow-amber-500/5 flex flex-col justify-between"
    >
      {/* Top Banner Tag if Celebrity or New */}
      {c.isCelebrity && (
        <div className="absolute top-2 right-2 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-semibold tracking-wider uppercase backdrop-blur-xs">
          <Sparkles size={10} className="text-amber-400" />
          {t("Celebrity", "प्रसिद्ध")}
        </div>
      )}
      {c.isNew && !c.isCelebrity && (
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold tracking-wider uppercase backdrop-blur-xs">
          {t("NEW", "नया")}
        </div>
      )}

      {/* Main card info area - click to view details */}
      <div
        onClick={() => onSelect(c)}
        className="p-4 cursor-pointer group"
      >
        <div className="flex items-start gap-3.5">
          {/* Portrait with halo and status ring */}
          <div className="relative shrink-0">
            <div className="w-[68px] h-[68px] sm:w-[78px] sm:h-[78px] rounded-full overflow-hidden border-2 border-amber-500/30 shadow-inner bg-slate-800">
              <img
                src={c.portrait}
                alt={c.name}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                onError={(e) => {
                  // Fallback if image fails
                  e.currentTarget.onerror = null; // Prevent infinite loops
                  e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=1e293b&color=cbd5e1`;
                }}
              />
            </div>
            {/* Online Status Dot */}
            <span
              className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-slate-900 ${
                available ? "bg-emerald-400 pulse-ring" : "bg-rose-500"
              }`}
              title={available ? t("Available Now", "अभी उपलब्ध") : `${t("Busy", "व्यस्त")} (~${c.waitMinutes}m ${t("wait", "प्रतीक्षा")})`}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-[10px] text-amber-400/80 tracking-widest">
                № {num}
              </span>
              <span className="h-px flex-1 bg-amber-500/20" />
            </div>

            <div className="flex items-center gap-1.5 mt-1">
              <h3 className="font-display text-lg font-bold text-slate-100 group-hover:text-amber-400 transition-colors truncate">
                {c.name}
              </h3>
              <span title={t("Verified Astrologer", "प्रमाणित ज्योतिषी")} className="inline-flex">
                <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
              </span>
              {c.isAI ? (
                <span className="ml-1 inline-flex items-center gap-0.5 rounded-full bg-slate-800/80 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-slate-300 border border-slate-700">
                  🤖 {t("AI", "एआई")}
                </span>
              ) : (
                <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold tracking-wider text-emerald-300 border border-emerald-500/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {t("Real Astrologer", "प्रमाणित गुरु")}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-300 line-clamp-2 mt-0.5 italic leading-relaxed">
              {c.tagline || c.specialties.slice(0, 3).join(" • ")}
            </p>

            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-300 flex-wrap">
              <span className="font-semibold text-slate-200">{c.experienceYears} {t("y exp", "वर्ष अनुभव")}</span>
              <span className="text-amber-500/50">•</span>
              <span className="truncate max-w-[120px] text-slate-300">{c.hometown}</span>
              <span className="text-amber-500/50">•</span>
              <div className="inline-flex items-center gap-1">
                <RatingStars rating={c.rating} size={11} />
                <span className="font-bold text-slate-100">{c.rating.toFixed(1)}</span>
                <span className="text-slate-400">({formatOrders(c.ordersCount)})</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hairline divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-amber-500/20 to-transparent mx-4" />

      {/* Card Action footer */}
      <div className="p-3 px-4 flex items-center justify-between gap-2 bg-slate-950/60">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-400/70">{t("Rate", "शुल्क")}</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xs text-slate-500 line-through">₹{c.originalPricePerMin}</span>
            <span className="font-display text-base font-bold text-amber-300">
              ₹{c.pricePerMin}
            </span>
            <span className="text-[11px] text-slate-400">/{t("min", "मिनट")}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id={`btn-chat-${c.slug}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStartChat(c);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-slate-800/80 px-3.5 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-400 hover:bg-amber-500/20 transition-all cursor-pointer shadow-xs"
          >
            <MessageCircle size={13} className="text-amber-400" />
            {t("Chat", "चैट")}
          </button>

          <button
            id={`btn-call-${c.slug}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStartCall(c);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold shadow-xs transition-all cursor-pointer ${
              available
                ? "bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 hover:shadow-amber-500/20 hover:shadow-md"
                : "bg-rose-950/80 text-rose-300 border border-rose-500/40 hover:bg-rose-900/80"
            }`}
          >
            <Phone size={13} className={available ? "text-slate-950" : "text-rose-400"} />
            {available ? t("Call", "कॉल") : `${c.waitMinutes}m ${t("wait", "प्रतीक्षा")}`}
          </button>
        </div>
      </div>
    </article>
  );
}
