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
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50 backdrop-blur-sm lg:hidden animate-fade-in">
          <div className="bg-[#FAF7F2] border-t border-amber-900/15 rounded-t-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-amber-900/10 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h3 className="font-display font-bold text-[#1A1024] text-base">{dict.bottomNav.servicesAndTools}</h3>
              </div>
              <button
                onClick={() => setIsExploreOpen(false)}
                className="p-1.5 rounded-full bg-amber-100 text-[#3B0759] hover:bg-amber-200 cursor-pointer"
                aria-label={t("Close menu", "मेनू बंद करें")}
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3">
              <button
                onClick={() => handleQuickNav({ page: "profile", tab: "history" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-800 hover:bg-cyan-100 active:scale-95 transition-all cursor-pointer"
              >
                <MessageSquare className="w-6 h-6 mb-1 text-cyan-600" />
                <span className="notranslate text-xs font-bold">{isHi ? "चैट इतिहास" : "Chats"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "kundli-matching" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-pink-50 border border-pink-200 text-pink-800 hover:bg-pink-100 active:scale-95 transition-all cursor-pointer"
              >
                <HeartHandshake className="w-6 h-6 mb-1 text-pink-600" />
                <span className="notranslate text-xs font-bold">{isHi ? "गुण मिलान" : "Kundli Milan"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "love-problem" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 hover:bg-rose-100 active:scale-95 transition-all cursor-pointer"
              >
                <HeartCrack className="w-6 h-6 mb-1 text-rose-600" />
                <span className="notranslate text-xs font-bold">{isHi ? "प्रेम अनुकूलता" : "Love Radar"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "horoscope", initialTab: "rashifal" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100 active:scale-95 transition-all cursor-pointer"
              >
                <Moon className="w-6 h-6 mb-1 text-amber-600" />
                <span className="notranslate text-xs font-bold">{isHi ? "दैनिक राशिफल" : "Horoscope"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "horoscope", initialTab: "panchang" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100 active:scale-95 transition-all cursor-pointer"
              >
                <Sun className="w-6 h-6 mb-1 text-amber-600" />
                <span className="notranslate text-xs font-bold">{isHi ? "दैनिक पंचांग" : "Panchang"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "festivals" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100 active:scale-95 transition-all cursor-pointer"
              >
                <Calendar className="w-6 h-6 mb-1 text-amber-600" />
                <span className="notranslate text-xs font-bold">{isHi ? "व्रत-त्योहार" : "Festivals"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "tarot" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-purple-50 border border-purple-200 text-purple-900 hover:bg-purple-100 active:scale-95 transition-all cursor-pointer"
              >
                <Sparkles className="w-6 h-6 mb-1 text-purple-600" />
                <span className="notranslate text-xs font-bold">{isHi ? "टैरो कार्ड" : "Tarot Cards"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "remedies" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-orange-50 border border-orange-200 text-orange-900 hover:bg-orange-100 active:scale-95 transition-all cursor-pointer"
              >
                <Flame className="w-6 h-6 mb-1 text-orange-600" />
                <span className="notranslate text-xs font-bold">{isHi ? "ज्योतिषीय उपाय" : "Remedies"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "archetype" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 hover:bg-blue-100 active:scale-95 transition-all cursor-pointer"
              >
                <Compass className="w-6 h-6 mb-1 text-blue-600" />
                <span className="notranslate text-xs font-bold">{isHi ? "व्यक्तित्व व स्वभाव" : "Cosmic Archetype"}</span>
              </button>

              <button
                onClick={() => handleQuickNav({ page: "life-timeline" })}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 hover:bg-emerald-100 active:scale-95 transition-all cursor-pointer"
              >
                <TrendingUp className="w-6 h-6 mb-1 text-emerald-600" />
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
      <nav className="fixed bottom-0 left-0 w-full z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-amber-900/10 shadow-[0_-4px_20px_rgba(59,7,89,0.06)] lg:hidden notranslate" translate="no" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.5rem)' }}>
        <div className="flex items-center justify-around px-1 py-2">
          <button
            onClick={() => onNavigate({ page: "landing" })}
            className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
              isRouteActive("landing") || isRouteActive("home") ? "text-[#3B0759] font-extrabold" : "text-slate-600 hover:text-[#3B0759]"
            }`}
          >
            <Sparkles size={20} className={isRouteActive("landing") || isRouteActive("home") ? "text-amber-500 animate-pulse" : ""} />
            <span className="text-xs font-semibold mt-0.5">{dict.bottomNav.home}</span>
          </button>

          <button
            onClick={() => onNavigate({ page: "kundli" })}
            className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
              isRouteActive("kundli") ? "text-[#3B0759] font-extrabold" : "text-slate-600 hover:text-[#3B0759]"
            }`}
          >
            <ScrollText size={20} />
            <span className="text-xs font-semibold mt-0.5">{dict.bottomNav.kundli}</span>
          </button>

          <button
            onClick={() => setIsExploreOpen(true)}
            className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
              isExploreOpen ? "text-[#3B0759] font-extrabold" : "text-slate-600 hover:text-[#3B0759]"
            }`}
          >
            <Grid size={20} />
            <span className="text-xs font-semibold mt-0.5">{dict.bottomNav.explore}</span>
          </button>

          <button
            onClick={() => onNavigate({ page: "consult" })}
            className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
              isRouteActive("consult") ? "text-[#3B0759] font-extrabold" : "text-slate-600 hover:text-[#3B0759]"
            }`}
          >
            <Phone size={20} />
            <span className="text-xs font-semibold mt-0.5">{dict.bottomNav.consult}</span>
          </button>

          {isClerkConfigured ? (
            <div className="flex flex-col items-center justify-center py-1 px-2">
              <Show when="signed-in">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "profile" })}
                  className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
                    isRouteActive("profile") ? "text-[#3B0759] font-extrabold" : "text-slate-600 hover:text-[#3B0759]"
                  }`}
                >
                  <User size={20} />
                  <span className="text-xs font-semibold mt-0.5">{dict.bottomNav.profile}</span>
                </button>
              </Show>
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="flex flex-col items-center justify-center text-slate-600 hover:text-[#3B0759] cursor-pointer"
                  >
                    <User size={20} />
                    <span className="text-xs font-semibold mt-0.5">{dict.nav.signIn}</span>
                  </button>
                </SignInButton>
              </Show>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate({ page: "profile" })}
              className={`flex flex-col items-center justify-center py-1 px-2 cursor-pointer transition-colors ${
                isRouteActive("profile") ? "text-[#3B0759] font-extrabold" : "text-slate-600 hover:text-[#3B0759]"
              }`}
            >
              <User size={20} />
              <span className="text-xs font-semibold mt-0.5">{dict.bottomNav.profile}</span>
            </button>
          )}
        </div>
      </nav>
    </>
  );
}

