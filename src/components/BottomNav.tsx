import React, { useState } from "react";
import {
  Sparkles,
  Phone,
  ScrollText,
  User,
  Grid,
  Sun,
  Flame,
  TrendingUp,
  HeartHandshake,
  HeartCrack,
  Compass,
  X,
  MessageSquare,
  Calendar,
  Moon,
} from "lucide-react";
import type { PageRoute } from "../types";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { useLanguage } from "../lib/languageContext";
import LanguageSelector from "./LanguageSelector";

interface BottomNavProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  isClerkConfigured?: boolean;
}

export default function BottomNav({ currentRoute, onNavigate, isClerkConfigured = false }: BottomNavProps) {
  const { dict, t, isHi } = useLanguage();
  const [isExploreOpen, setIsExploreOpen] = useState(false);

  const isRouteActive = (page: string) => currentRoute.page === page;

  const handleQuickNav = (route: PageRoute) => {
    setIsExploreOpen(false);
    onNavigate(route);
  };

  return (
    <>
      {/* Mobile Explore Quick Drawer */}
      {isExploreOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-sm lg:hidden animate-fade-in">
          <div className="bg-[#0b101d] border-t border-white/10 rounded-t-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="font-display font-bold text-white text-base">{dict.bottomNav.servicesAndTools}</h3>
              </div>
              <button
                onClick={() => setIsExploreOpen(false)}
                className="p-1.5 rounded-full bg-slate-800 text-slate-300 hover:text-white"
                aria-label={t("Close menu", "मेनू बंद करें")}
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3">
              <button
                onClick={() => handleQuickNav({ page: "profile", tab: "history" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 active:scale-95 transition-all"
              >
                <MessageSquare className="w-6 h-6 mb-1 text-cyan-400" />
                <span className="notranslate text-xs font-bold">{isHi ? "चैट इतिहास" : "Chats"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "kundli-matching" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-pink-500/10 border border-pink-500/30 text-pink-300 hover:bg-pink-500/20 active:scale-95 transition-all"
              >
                <HeartHandshake className="w-6 h-6 mb-1 text-pink-400" />
                <span className="notranslate text-xs font-bold">{isHi ? "गुण मिलान" : "Kundli Milan"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "love-problem" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 active:scale-95 transition-all"
              >
                <HeartCrack className="w-6 h-6 mb-1 text-rose-400" />
                <span className="notranslate text-xs font-bold">{isHi ? "प्रेम अनुकूलता" : "Love Radar"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "horoscope", initialTab: "rashifal" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-amber-500/10 border border-white/10 text-amber-300 hover:bg-amber-500/20 active:scale-95 transition-all"
              >
                <Moon className="w-6 h-6 mb-1 text-amber-400" />
                <span className="notranslate text-xs font-bold">{isHi ? "दैनिक राशिफल" : "Horoscope"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "horoscope", initialTab: "panchang" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-amber-500/10 border border-white/10 text-amber-300 hover:bg-amber-500/20 active:scale-95 transition-all"
              >
                <Sun className="w-6 h-6 mb-1 text-amber-400" />
                <span className="notranslate text-xs font-bold">{isHi ? "दैनिक पंचांग" : "Panchang"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "festivals" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 hover:bg-amber-500/25 active:scale-95 transition-all"
              >
                <Calendar className="w-6 h-6 mb-1 text-amber-400" />
                <span className="notranslate text-xs font-bold">{isHi ? "व्रत-त्योहार" : "Festivals"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "tarot" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-300 hover:bg-purple-500/20 active:scale-95 transition-all"
              >
                <Sparkles className="w-6 h-6 mb-1 text-purple-400" />
                <span className="notranslate text-xs font-bold">{isHi ? "टैरो कार्ड" : "Tarot Cards"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "remedies" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-orange-300 hover:bg-orange-500/20 active:scale-95 transition-all"
              >
                <Flame className="w-6 h-6 mb-1 text-orange-400" />
                <span className="notranslate text-xs font-bold">{isHi ? "ज्योतिषीय उपाय" : "Remedies"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "archetype" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-300 hover:bg-blue-500/20 active:scale-95 transition-all"
              >
                <Compass className="w-6 h-6 mb-1 text-blue-400" />
                <span className="notranslate text-xs font-bold">{isHi ? "व्यक्तित्व व स्वभाव" : "Cosmic Archetype"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "life-timeline" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 active:scale-95 transition-all"
              >
                <TrendingUp className="w-6 h-6 mb-1 text-emerald-400" />
                <span className="notranslate text-xs font-bold">{isHi ? "जीवन चक्र व भविष्य" : "Life Timeline"}</span>
              </button>
            </div>

            {/* Language Switcher in Drawer */}
            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <span className="notranslate text-xs text-slate-300 font-semibold">{isHi ? "भाषा चुनें (Language):" : "Language:"}</span>
              <LanguageSelector variant="drawer" />
            </div>
          </div>
        </div>
      )}

      {/* Main Bottom Nav Bar */}
      <nav className="fixed bottom-0 left-0 w-full z-40 bg-[#070d1a]/95 backdrop-blur-md border-t border-white/10 shadow-[0_-4px_20px_rgba(0,0,0,0.5)] lg:hidden" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.5rem)' }}>
        <div className="flex items-center justify-around px-1 py-2">
          <button
            onClick={() => onNavigate({ page: "landing" })}
            className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
              isRouteActive("landing") || isRouteActive("home") ? "text-amber-400 font-bold" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles size={20} className={isRouteActive("landing") || isRouteActive("home") ? "animate-pulse" : ""} />
            <span className="text-xs font-medium mt-0.5">{dict.bottomNav.home}</span>
          </button>

          <button
            onClick={() => onNavigate({ page: "kundli" })}
            className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
              isRouteActive("kundli") ? "text-amber-400 font-bold" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ScrollText size={20} />
            <span className="text-xs font-medium mt-0.5">{dict.bottomNav.kundli}</span>
          </button>

          <button
            onClick={() => setIsExploreOpen(true)}
            className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
              isExploreOpen ? "text-amber-400 font-bold" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Grid size={20} />
            <span className="text-xs font-medium mt-0.5">{dict.bottomNav.explore}</span>
          </button>

          <button
            onClick={() => onNavigate({ page: "consult" })}
            className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
              isRouteActive("consult") ? "text-amber-400 font-bold" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Phone size={20} />
            <span className="text-xs font-medium mt-0.5">{dict.bottomNav.consult}</span>
          </button>

          {isClerkConfigured ? (
            <div className="flex flex-col items-center justify-center py-1 px-2">
              <Show when="signed-in">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "profile" })}
                  className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
                    isRouteActive("profile") ? "text-amber-400 font-bold" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <User size={20} />
                  <span className="text-xs font-medium mt-0.5">{dict.bottomNav.profile}</span>
                </button>
              </Show>
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    <User size={20} />
                    <span className="text-xs font-medium mt-0.5">{dict.nav.signIn}</span>
                  </button>
                </SignInButton>
              </Show>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate({ page: "profile" })}
              className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
                isRouteActive("profile") ? "text-amber-400 font-bold" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <User size={20} />
              <span className="text-xs font-medium mt-0.5">{dict.bottomNav.profile}</span>
            </button>
          )}
        </div>
      </nav>
    </>
  );
}

