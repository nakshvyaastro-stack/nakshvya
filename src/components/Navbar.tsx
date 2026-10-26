import React from "react";
import {
  Sparkles,
  Wallet,
  User,
  Phone,
  ScrollText,
  Sun,
  Compass,
  HeartHandshake,
  HeartCrack,
  BookOpen,
  LogIn,
  Key,
  Globe,
  MessageSquare,
} from "lucide-react";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import type { UserProfile, PageRoute } from "../types";
import { isProfileFullySet } from "../lib/profileSanitizer";
import { useLanguage } from "../lib/languageContext";

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  freeCredits: number;
  paidCredits: number;
  userProfile: UserProfile;
  onOpenWallet: () => void;
  onOpenProfile: () => void;
  onOpenOrchestrator?: () => void;
  onOpenOnboarding?: () => void;
  aiCredits?: number;
  isClerkConfigured?: boolean;
}

function ClerkAuthSection({
  isClerkConfigured,
  onOpenProfile,
}: {
  isClerkConfigured?: boolean;
  onOpenProfile?: () => void;
}) {
  const { t } = useLanguage();
  const [showSetupNotice, setShowSetupNotice] = React.useState(false);

  if (!isClerkConfigured) {
    return (
      <div className="relative">
        <button
          id="clerk-setup-hint-btn"
          type="button"
          onClick={() => setShowSetupNotice(!showSetupNotice)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-500/40 text-xs font-semibold shadow-xs transition-all cursor-pointer"
          title="Clerk Auth Configuration"
        >
          <Key size={13} className="text-cyan-400" />
          <span>{t("Sign In", "साइन इन")}</span>
        </button>

        {showSetupNotice && (
          <div className="absolute right-0 mt-2 w-72 sm:w-80 p-4 bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-2xl z-50 text-left">
            <div className="flex items-center justify-between gap-2 mb-2 text-orange-400 font-bold text-xs">
              <span className="flex items-center gap-1.5">
                <Key size={14} />
                <span>Clerk Auth Setup</span>
              </span>
              <button
                type="button"
                onClick={() => setShowSetupNotice(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">
              If you added <strong>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</strong> in Vercel, please trigger a <strong>Redeploy</strong> (without build cache) so Next.js embeds the key.
            </p>
            <div className="flex items-center gap-2">
              {onOpenProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setShowSetupNotice(false);
                    onOpenProfile();
                  }}
                  className="flex-1 py-1.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer text-center"
                >
                  {t("Open Profile", "प्रोफाइल खोलें")}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowSetupNotice(false)}
                className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {t("Close", "बंद करें")}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <Show when="signed-in">
        <div className="flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-slate-900/80 border border-cyan-500/30">
          <UserButton />
        </div>
      </Show>
      <Show when="signed-out">
        <div className="flex items-center gap-1.5">
          <SignInButton mode="modal">
            <button
              type="button"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-slate-800/90 hover:bg-slate-700/90 text-amber-200 border border-amber-500/30 hover:border-amber-400 text-[11px] sm:text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <LogIn size={13} className="text-amber-400 hidden sm:inline-block" />
              <span>{t("Log In", "लॉग इन")}</span>
            </button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button
              type="button"
              className="inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 text-[11px] sm:text-xs font-bold shadow-md shadow-amber-500/25 transition-all cursor-pointer"
            >
              <span>{t("Sign Up", "साइन अप")}</span>
            </button>
          </SignUpButton>
        </div>
      </Show>
    </div>
  );
}

export default function Navbar({
  currentRoute,
  onNavigate,
  freeCredits,
  paidCredits,
  userProfile,
  onOpenWallet,
  onOpenProfile,
  onOpenOrchestrator,
  onOpenOnboarding,
  aiCredits = 86,
  isClerkConfigured = false,
}: NavbarProps) {
  const { language, setLanguage, toggleLanguage, t } = useLanguage();

  const navItems: {
    id: string;
    label: string;
    route: PageRoute;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }[] = [
    { id: "home", label: t("Home", "होम"), route: { page: "landing" }, icon: Sparkles },
    { id: "consult", label: t("Consult", "परामर्श"), route: { page: "consult" }, icon: Phone },
    { id: "kundli", label: t("Kundli", "कुंडली"), route: { page: "kundli" }, icon: ScrollText },
    { id: "matching", label: t("36 Gunas", "36 गुण"), route: { page: "kundli-matching" }, icon: HeartHandshake },
    { id: "love", label: t("Love Radar", "लव समस्या"), route: { page: "love-problem" }, icon: HeartCrack },
    { id: "horoscope", label: t("Horoscope", "राशिफल"), route: { page: "horoscope" }, icon: Sun },
    { id: "tarot", label: t("Tarot", "टैरो"), route: { page: "tarot" }, icon: Compass },
    { id: "blogs", label: t("Articles", "लेख"), route: { page: "blogs" }, icon: BookOpen },
  ];

  const isRouteActive = (route: PageRoute) => currentRoute.page === route.page;

  return (
    <header className="sticky top-0 z-40 bg-[#070c18]/95 backdrop-blur-xl border-b border-white/10 shadow-xl overflow-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Home"
          onClick={() => onNavigate({ page: "landing" })}
          onKeyDown={(e) => e.key === "Enter" && onNavigate({ page: "landing" })}
          className="flex items-center gap-2 cursor-pointer select-none group shrink-0"
        >
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex-shrink-0 p-0.5 bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 shadow-[0_0_16px_rgba(245,158,11,0.25)] group-hover:shadow-[0_0_22px_rgba(245,158,11,0.45)] group-hover:scale-105 transition-all">
            <div className="w-full h-full rounded-full overflow-hidden bg-[#070b18]">
              <img src="/logo.png" alt="AstroGuru Logo" className="w-full h-full object-cover" />
            </div>
          </div>
          {/* Tailwind v4 has no `xs` breakpoint — use an arbitrary 400px variant so the brand shows on ≥400px screens */}
          <div className="hidden min-[400px]:block">
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-base sm:text-lg font-extrabold tracking-wider bg-gradient-to-r from-white via-amber-100 to-amber-300 bg-clip-text text-transparent">
                ASTROGURU
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse shadow-[0_0_8px_#f59e0b]" />
            </div>
            <span className="text-[10px] text-slate-400 tracking-wide block -mt-1 font-display font-medium hidden sm:block">
              Vedic AI &amp; Cosmic Counsel
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-900/80 p-1 rounded-full border border-white/10 shadow-inner overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.route);
            return (
              <button
                key={item.id}
                id={`nav-link-${item.id}`}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-slate-950 font-bold shadow-md shadow-amber-500/15 border border-amber-300/40"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <Icon size={13} className={active ? "text-slate-950" : "text-slate-400"} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* KundliDarpan-style Language Switcher (EN | हिं) */}
          <div
            className="inline-flex items-center p-0.5 rounded-full bg-slate-900/90 border border-amber-500/30 shadow-xs"
            role="group"
            aria-label="Language selector"
          >
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`px-2 sm:px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                language === "en"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
              title="English"
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("hi")}
              className={`px-2 sm:px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                language === "hi"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
              title="हिंदी"
            >
              हिं
            </button>
          </div>

          {/* Quick Chat History Link */}
          <button
            type="button"
            onClick={() => onNavigate({ page: "profile", tab: "history" })}
            aria-label="Past Chat Consultations"
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
              currentRoute.page === "profile" && currentRoute.tab === "history"
                ? "bg-cyan-950/80 border-cyan-400 text-cyan-300 shadow-xs"
                : "bg-slate-900/80 border-white/10 hover:border-cyan-500/40 text-slate-300 hover:text-white"
            }`}
            title={t("Chat History", "चैट इतिहास")}
          >
            <MessageSquare size={13} className="text-cyan-400" />
            <span className="hidden sm:inline text-[11px] sm:text-xs font-medium">
              {t("Chats", "चैट")}
            </span>
          </button>

          {/* Setup Kundli — hidden on mobile to save space */}
          {onOpenOnboarding && !isProfileFullySet(userProfile) && (
            <button
              id="nav-setup-birth-details"
              type="button"
              onClick={onOpenOnboarding}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/30 hover:border-amber-400 text-xs font-bold text-amber-200 shadow-xs transition-all cursor-pointer"
              title="Set your birth details for accurate Kundli"
            >
              <Sparkles size={13} className="text-amber-400" />
              <span>{t("Setup Kundli", "कुंडली विवरण")}</span>
            </button>
          )}

          {/* Clerk Auth */}
          <ClerkAuthSection isClerkConfigured={isClerkConfigured} onOpenProfile={onOpenProfile} />

          {/* Profile — desktop only */}
          <button
            id="nav-profile-btn"
            type="button"
            onClick={onOpenProfile}
            aria-label="My profile"
            className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
              currentRoute.page === "profile" && currentRoute.tab !== "history"
                ? "bg-slate-800 text-white font-bold border-white/20 shadow-xs"
                : "bg-slate-900/80 border-white/10 hover:border-white/20 text-slate-300 hover:text-white"
            }`}
            title="My Account & Saved Charts"
          >
            <User size={14} className="text-slate-400" />
            <span className="truncate max-w-[72px]">
              {userProfile.displayName ? userProfile.displayName.split(" ")[0] : t("Profile", "प्रोफाइल")}
            </span>
          </button>

          {/* Wallet Button */}
          <button
            id="nav-wallet-btn"
            type="button"
            onClick={onOpenWallet}
            aria-label={`Wallet: ${freeCredits} free credits, ${paidCredits} paid credits`}
            className="flex items-center gap-1.5 pl-2.5 pr-2 py-1.5 rounded-full bg-slate-900/90 border border-white/15 hover:border-amber-400/50 shadow-xs transition-all cursor-pointer group"
          >
            <Wallet size={14} className="text-amber-400 group-hover:scale-110 transition-transform shrink-0" />
            <div className="hidden sm:flex flex-col items-start leading-none">
              <span className="text-[10px] font-bold text-amber-300">F:{freeCredits.toFixed(0)}</span>
              <span className="text-[10px] font-bold text-amber-400">P:{paidCredits.toFixed(0)}</span>
            </div>
            <span className="w-5 h-5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-[11px] font-bold flex items-center justify-center shadow-xs shrink-0">
              +
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
