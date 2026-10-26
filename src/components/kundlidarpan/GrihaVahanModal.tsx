"use client";

import React, { useState } from "react";
import { X, Home, Car, Clock, ShieldCheck } from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import { GRIHA_VAHAN_MUHURATS_2026, type GrihaMuhuratItem } from "../../data/muhuratData";

interface GrihaVahanModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "griha_pravesh" | "vahan";
}

export const GrihaVahanModal: React.FC<GrihaVahanModalProps> = ({
  isOpen,
  onClose,
  initialTab = "griha_pravesh",
}) => {
  const { t, isHi } = useLanguage();
  const [activeTab, setActiveTab] = useState<"griha_pravesh" | "vahan">(initialTab);

  if (!isOpen) return null;

  const items = GRIHA_VAHAN_MUHURATS_2026.filter((item) => item.type === activeTab);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/30 rounded-3xl max-w-2xl w-full p-5 sm:p-6 text-slate-100 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              {activeTab === "griha_pravesh" ? <Home className="w-5 h-5" /> : <Car className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">
                {activeTab === "griha_pravesh"
                  ? t("Griha Pravesh Muhurat 2026", "गृह प्रवेश मुहूर्त 2026")
                  : t("Vehicle Purchase (Vahan Kharid) Muhurat 2026", "वाहन खरीद मुहूर्त 2026")}
              </h3>
              <p className="text-xs text-slate-400">
                {t("Auspicious dates and hours for new home entry or vehicle purchases", "नए घर में प्रवेश या वाहन खरीद की शुभ तिथि और समय")}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 py-3 border-b border-white/5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("griha_pravesh")}
            className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "griha_pravesh"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            <Home size={14} />
            <span>{t("Griha Pravesh (House Entry)", "गृह प्रवेश")}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("vahan")}
            className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "vahan"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            <Car size={14} />
            <span>{t("Vahan Kharid (Vehicle Purchase)", "वाहन खरीद")}</span>
          </button>
        </div>

        {/* Content List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 py-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/20 hover:border-amber-500/40 transition-all space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-base text-amber-300">
                    {item.dateStr}
                  </span>
                  <span className="text-xs text-slate-400">
                    ({isHi ? item.dayHi : item.dayEn})
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                  <Clock size={12} />
                  <span>{isHi ? item.timeWindowHi : item.timeWindowEn}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">{t("Tithi", "तिथि")}</span>
                  <span className="text-slate-200 font-semibold">{isHi ? item.tithiHi : item.tithiEn}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">{t("Nakshatra", "नक्षत्र")}</span>
                  <span className="text-amber-300 font-semibold">{isHi ? item.nakshatraHi : item.nakshatraEn}</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/15 text-xs text-slate-300 leading-relaxed">
                <strong className="text-amber-400">{t("Vedic Guidance:", "शुभ परामर्श:")}</strong>{" "}
                {isHi ? item.guidanceHi : item.guidanceEn}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 pt-3 mt-2 flex items-center justify-between text-xs text-slate-400 shrink-0">
          <span>{t("Calculated per Vastu & Canonical Muhurat Shastra", "वास्तु एवं चौघड़िया पंचांग सम्मत")}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold"
          >
            {t("Close", "बंद करें")}
          </button>
        </div>
      </div>
    </div>
  );
};
