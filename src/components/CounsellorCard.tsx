import { Phone, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import type { Counsellor } from "../types";
import RatingStars from "./RatingStars";
import { useLanguage } from "../lib/languageContext";
import { localizeList, localizeSpecialty } from "../lib/astrologerDisplay";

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
  const { dict, t, isHi } = useLanguage();
  const available = c.waitMinutes === 0;
  const num = String(index + 1).padStart(2, "0");
  const localizedSpecialties = localizeList(c.specialties, localizeSpecialty, isHi);

  return (
    <article
      id={`counsellor-card-${c.slug}`}
      className="relative overflow-hidden transition-all duration-200 bg-white border border-amber-900/15 rounded-2xl hover:border-amber-500/40 shadow-xs hover:shadow-xl hover:shadow-amber-900/5 flex flex-col justify-between"
    >
      {/* Top Banner Tag if Celebrity or New */}
      {c.isCelebrity && (
        <div className="absolute top-2 right-2 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-semibold tracking-wider uppercase">
          <Sparkles size={10} className="text-amber-600" />
          {t("Celebrity", "प्रसिद्ध")}
        </div>
      )}
      {c.isNew && !c.isCelebrity && (
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-[10px] font-bold tracking-wider uppercase">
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
            <div className="w-[68px] h-[68px] sm:w-[78px] sm:h-[78px] rounded-full overflow-hidden border-2 border-amber-500/40 shadow-xs bg-amber-50">
              <img
                src={c.portrait}
                alt={c.name}
                loading="lazy"
                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                onError={(e) => {
                  // Fallback if image fails
                  e.currentTarget.onerror = null; // Prevent infinite loops
                  e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=fef3c7&color=78350f`;
                }}
              />
            </div>
            {/* Online Status Dot */}
            <span
              className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white ${
                available ? "bg-emerald-500 pulse-ring" : "bg-rose-500"
              }`}
              title={available ? t("Available Now", "अभी उपलब्ध") : `${t("Busy", "व्यस्त")} (~${c.waitMinutes}m ${t("wait", "प्रतीक्षा")})`}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-[10px] text-amber-700 tracking-widest font-semibold">
                № {num}
              </span>
              <span className="h-px flex-1 bg-amber-500/20" />
            </div>

            <div className="flex items-center gap-1.5 mt-1">
              <h3 className="font-display text-lg font-bold text-[#1A1024] group-hover:text-[#3B0759] transition-colors truncate">
                {c.name}
              </h3>
              <span title={t("Verified Astrologer", "प्रमाणित ज्योतिषी")} className="inline-flex">
                <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
              </span>
              {c.isAI ? (
                <span className="ml-1 inline-flex items-center gap-0.5 rounded-full bg-purple-50 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-[#3B0759] border border-purple-200">
                  🤖 {t("AI", "एआई")}
                </span>
              ) : (
                <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold tracking-wider text-emerald-800 border border-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t("Real Astrologer", "प्रमाणित गुरु")}
                </span>
              )}
            </div>

            <p className="text-xs text-[#5A5266] line-clamp-2 mt-0.5 italic leading-relaxed">
              {localizedSpecialties.length > 0
                ? localizedSpecialties.slice(0, 3).join(" • ")
                : c.tagline}
            </p>

            {(c.experienceYears > 0 || Boolean(c.hometown) || c.rating > 0) && (
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#5A5266] flex-wrap">
                {c.experienceYears > 0 && (
                  <span className="font-semibold text-slate-800">{c.experienceYears} {t("y exp", "वर्ष अनुभव")}</span>
                )}
                {c.experienceYears > 0 && (c.hometown || c.rating > 0) && (
                  <span className="text-amber-500/50">•</span>
                )}
                {c.hometown && (
                  <>
                    <span className="truncate max-w-[120px] text-slate-700">{c.hometown}</span>
                    {c.rating > 0 && <span className="text-amber-500/50">•</span>}
                  </>
                )}
                {c.rating > 0 && (
                  <div className="inline-flex items-center gap-1">
                    <RatingStars rating={c.rating} size={11} />
                    <span className="font-bold text-[#1A1024]">{c.rating.toFixed(1)}</span>
                    {c.ordersCount > 0 && (
                      <span className="text-slate-500">({formatOrders(c.ordersCount)})</span>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hairline divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-amber-500/20 to-transparent mx-4" />

      {/* Card Action footer */}
      <div className="p-3 px-4 flex items-center justify-between gap-2 bg-[#FAF7F2] border-t border-amber-900/10">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-800">{t("Rate", "शुल्क")}</span>
          {c.pricePerMin === 0 ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-display text-xs font-extrabold uppercase tracking-wider">
              {t("FREE", "निःशुल्क")}
            </span>
          ) : (
            <div className="flex items-baseline gap-1">
              {c.originalPricePerMin && c.originalPricePerMin > c.pricePerMin && (
                <span className="text-xs text-slate-400 line-through">₹{c.originalPricePerMin}</span>
              )}
              <span className="font-display text-base font-bold text-[#3B0759]">
                ₹{c.pricePerMin}
              </span>
              <span className="text-[11px] text-slate-600">/{t("min", "मिनट")}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            id={`btn-chat-${c.slug}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStartChat(c);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#3B0759] hover:border-amber-500 hover:bg-amber-50 transition-all cursor-pointer shadow-xs"
          >
            <MessageCircle size={13} className="text-amber-600" />
            {t("Chat", "चैट")}
          </button>

          {(c.isAI || Boolean(c.phone)) && (
            <button
              id={`btn-call-${c.slug}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!c.isAI && c.phone) {
                  window.location.href = `tel:${c.phone.replace(/\s+/g, "")}`;
                  return;
                }
                onStartCall(c);
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold shadow-xs transition-all cursor-pointer bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold hover:from-amber-400 hover:to-amber-500 hover:shadow-md"
            >
              <Phone size={13} className="text-slate-950" />
              {t("Call", "कॉल")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
