import { X, Phone, MessageCircle, ShieldCheck, MapPin, Globe, Sparkles, Award } from "lucide-react";
import type { Counsellor } from "../types";
import RatingStars from "./RatingStars";
import { useLanguage } from "../lib/languageContext";
import { localizeLanguage, localizeList, localizeSpecialty } from "../lib/astrologerDisplay";

interface CounsellorModalProps {
  counsellor: Counsellor | null;
  onClose: () => void;
  onStartChat: (c: Counsellor) => void;
  onStartCall: (c: Counsellor) => void;
}

export default function CounsellorModal({
  counsellor,
  onClose,
  onStartChat,
  onStartCall,
}: CounsellorModalProps) {
  const { dict, t, isHi } = useLanguage();
  if (!counsellor) return null;

  const available = counsellor.waitMinutes === 0;

  return (
    <div
      id="counsellor-details-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="counsellor-modal-title"
        className="relative w-full max-w-lg max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#0b101d] border-t sm:border border-amber-500/30 shadow-2xl p-6 text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          id="btn-close-counsellor-modal"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {/* Header with portrait and main stats */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div className="relative shrink-0">
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-amber-500/30 shadow-md bg-slate-800">
              <img
                src={counsellor.portrait}
                alt={counsellor.name}
                className="w-full h-full object-cover object-top"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(counsellor.name)}&background=1e293b&color=cbd5e1`;
                }}
              />
            </div>
            <span
              className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-slate-900 ${
                available ? "bg-emerald-400" : "bg-rose-500"
              }`}
            />
          </div>

          <div className="flex-1 text-center sm:text-left min-w-0">
            <div className="flex items-center justify-center sm:justify-start gap-1.5">
              <h2 id="counsellor-modal-title" className="font-display text-2xl font-bold text-slate-100">
                {counsellor.name}
              </h2>
              <ShieldCheck size={20} className="text-emerald-400 shrink-0" />
              {counsellor.isAI && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-800/80 px-2 py-0.5 text-[10px] font-bold tracking-wider text-slate-300 border border-slate-700">
                  🤖 AI
                </span>
              )}
            </div>

            <p className="text-sm italic text-amber-300 font-medium mt-0.5">
              {counsellor.tagline}
            </p>

            {(counsellor.experienceYears > 0 || Boolean(counsellor.hometown)) && (
              <div className="mt-2 flex items-center justify-center sm:justify-start gap-3 text-xs text-slate-300 flex-wrap">
                {counsellor.experienceYears > 0 && (
                  <span className="flex items-center gap-1 font-semibold text-slate-200">
                    <Award size={14} className="text-amber-400" />
                    {counsellor.experienceYears} {t("Years Experience", "वर्षों का अनुभव")}
                  </span>
                )}
                {counsellor.experienceYears > 0 && counsellor.hometown && (
                  <span className="text-amber-500/40">•</span>
                )}
                {counsellor.hometown && (
                  <span className="flex items-center gap-1 text-slate-300">
                    <MapPin size={13} className="text-slate-400" />
                    {counsellor.hometown}
                  </span>
                )}
              </div>
            )}

            {counsellor.rating > 0 && (
              <div className="mt-2 flex items-center justify-center sm:justify-start gap-2">
                <RatingStars rating={counsellor.rating} size={14} />
                <span className="text-sm font-bold text-slate-100">{counsellor.rating.toFixed(1)}</span>
                {counsellor.ordersCount > 0 && (
                  <span className="text-xs text-slate-400">({counsellor.ordersCount.toLocaleString()} {t("Consultations", "परामर्श")})</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Signature Line */}
        {counsellor.signature && (
          <div className="mt-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-sm text-amber-200 italic text-center font-display">
            &ldquo;{counsellor.signature}&rdquo;
          </div>
        )}

        {/* Bio */}
        <div className="mt-5">
          <h3 className="font-display text-xs uppercase tracking-wider font-bold text-amber-400/80">
            {t("About Astrologer", "ज्योतिषी का परिचय")}
          </h3>
          <p className="mt-2 text-sm text-slate-200 leading-relaxed">
            {counsellor.bio}
          </p>
        </div>

        {/* Specialties and Languages */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-amber-500/20">
            <span className="text-xs uppercase tracking-wider font-semibold text-amber-400/80 flex items-center gap-1">
              <Sparkles size={12} className="text-amber-400" />
              {t("Specialties", "विशेषज्ञता")}
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {localizeList(counsellor.specialties, localizeSpecialty, isHi).map((s, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-md bg-slate-800 border border-amber-500/30 text-xs font-medium text-slate-200"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-amber-500/20">
            <span className="text-xs uppercase tracking-wider font-semibold text-emerald-400/80 flex items-center gap-1">
              <Globe size={12} className="text-emerald-400" />
              {t("Languages Spoken", "परामर्श की भाषाएं")}
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {localizeList(counsellor.languages, localizeLanguage, isHi).map((l, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-md bg-slate-800 border border-emerald-500/30 text-xs font-medium text-slate-200"
                >
                  {l}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Rate & Consultation CTAs */}
        <div className="mt-6 pt-4 border-t border-amber-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase text-amber-400/70 font-semibold">{t("Consultation Rate", "परामर्श शुल्क")}</span>
            {counsellor.pricePerMin === 0 ? (
              <div className="mt-1">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-display text-sm font-bold uppercase">
                  {t("FREE", "निःशुल्क")}
                </span>
              </div>
            ) : (
              <div className="flex items-baseline gap-1.5">
                {counsellor.originalPricePerMin && counsellor.originalPricePerMin > counsellor.pricePerMin && (
                  <span className="text-sm line-through text-slate-500">₹{counsellor.originalPricePerMin}</span>
                )}
                <span className="font-display text-2xl font-bold text-amber-300">
                  ₹{counsellor.pricePerMin}
                </span>
                <span className="text-xs text-slate-400">/ {t("min", "मिनट")}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              id="modal-btn-chat"
              type="button"
              onClick={() => {
                onClose();
                onStartChat(counsellor);
              }}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-full border border-amber-500/40 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-500/20 hover:border-amber-400 transition-colors cursor-pointer shadow-xs"
            >
              <MessageCircle size={16} className="text-amber-400" />
              {t("Start Chat", "चैट शुरू करें")}
            </button>

            {(counsellor.isAI || Boolean(counsellor.phone)) && (
              <button
                id="modal-btn-call"
                type="button"
                onClick={() => {
                  onClose();
                  if (!counsellor.isAI && counsellor.phone) {
                    window.location.href = `tel:${counsellor.phone.replace(/\s+/g, "")}`;
                    return;
                  }
                  onStartCall(counsellor);
                }}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 px-6 py-2.5 text-sm font-bold transition-all cursor-pointer shadow-md shadow-amber-500/20"
              >
                <Phone size={16} />
                {t("Call", "कॉल करें")}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
