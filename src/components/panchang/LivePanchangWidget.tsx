import React, { useEffect, useState } from "react";
import { Sun, Moon, Clock, Compass, AlertCircle, Sparkles, ChevronRight } from "lucide-react";
import type { PageRoute } from "../../types";

interface LivePanchangWidgetProps {
  onNavigate?: (route: PageRoute) => void;
}

export const LivePanchangWidget: React.FC<LivePanchangWidgetProps> = ({ onNavigate }) => {
  const [data, setData] = useState<{
    date: string;
    tithi: string;
    nakshatra: string;
    yoga: string;
    karana: string;
    sunrise: string;
    sunset: string;
    rahuKaal: string;
    shubhMuhurat: string;
    moonSign: string;
    vikramSamvat: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/panchang")
      .then((res) => res.json())
      .then((resData) => {
        if (!resData.error) {
          setData(resData);
        }
      })
      .catch((err) => console.error("Live Panchang error:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900/90 via-[#0a1020]/95 to-slate-950/90 border border-amber-500/30 p-5 sm:p-6 shadow-2xl backdrop-blur-xl">
      {/* Golden divine background aura */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shadow-md">
            <Sun className="w-4 h-4 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-amber-400 font-semibold tracking-wider uppercase text-[11px]">Aaj Ka Panchang</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[10px] text-emerald-400 font-medium">Real-time Ephemeris</span>
            </div>
            <h3 className="font-serif text-lg sm:text-xl font-bold text-white tracking-wide">
              {data ? data.date : "Today's Sacred Vedic Calendar"}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-[11px]">
            {data?.vikramSamvat || "Vikram Samvat 2083"}
          </span>
          <button
            onClick={() => onNavigate ? onNavigate({ page: "horoscope" }) : (window.location.href = "/panchang")}
            className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 font-semibold transition-colors group cursor-pointer"
          >
            <span>Full View</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Grid of 4 Key Pillars */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-slate-800/60" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10 text-xs">
          {/* Tithi */}
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 hover:border-amber-500/30 transition-colors">
            <span className="text-slate-400 block text-[11px] mb-0.5">Tithi (Lunar Day)</span>
            <span className="font-bold text-slate-100 text-sm block truncate" title={data?.tithi}>
              {data?.tithi || "Shukla Pratipada"}
            </span>
          </div>

          {/* Nakshatra */}
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 hover:border-amber-500/30 transition-colors">
            <span className="text-slate-400 block text-[11px] mb-0.5">Nakshatra</span>
            <span className="font-bold text-amber-300 text-sm block truncate" title={data?.nakshatra}>
              {data?.nakshatra || "Ashwini"}
            </span>
          </div>

          {/* Shubh Muhurat */}
          <div className="p-3 rounded-xl bg-slate-900/80 border border-emerald-500/30 bg-emerald-950/10">
            <span className="text-emerald-400 block text-[11px] mb-0.5 font-semibold">Shubh Muhurat</span>
            <span className="font-bold text-slate-100 text-xs block truncate" title={data?.shubhMuhurat}>
              {data?.shubhMuhurat?.split("(")[0].trim() || "11:45 AM - 12:35 PM"}
            </span>
          </div>

          {/* Rahu Kaal */}
          <div className="p-3 rounded-xl bg-slate-900/80 border border-red-500/30 bg-red-950/10">
            <span className="text-red-400 block text-[11px] mb-0.5 font-semibold">Rahu Kaal (Avoid)</span>
            <span className="font-bold text-slate-200 text-xs block truncate" title={data?.rahuKaal}>
              {data?.rahuKaal?.split("(")[0].trim() || "01:30 PM - 03:00 PM"}
            </span>
          </div>
        </div>
      )}

      {/* Sub-bar: Sunrise / Sunset & Moon Sign */}
      {data && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-[11px] text-slate-400 relative z-10 gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Sun className="w-3 h-3 text-amber-400" /> Sunrise: <strong className="text-slate-300">{data.sunrise}</strong>
            </span>
            <span className="flex items-center gap-1">
              <Moon className="w-3 h-3 text-slate-400" /> Sunset: <strong className="text-slate-300">{data.sunset}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1 text-amber-300">
            <Sparkles className="w-3 h-3" /> Chandra Rashi: <strong className="text-white">{data.moonSign}</strong>
          </div>
        </div>
      )}
    </div>
  );
};
