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
  BookOpen,
  Cpu,
  LogIn,
  Key,
} from "lucide-react";
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton, useUser } from "@clerk/clerk-react";
import type { UserProfile, PageRoute } from "../types";
import { isProfileFullySet } from "../lib/profileSanitizer";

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
          <span>Sign In</span>
        </button>

        {showSetupNotice && (
          <div className="absolute right-0 mt-2 w-80 p-4 bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-2xl z-50 text-left">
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
              If you added <strong>VITE_CLERK_PUBLISHABLE_KEY</strong> or <strong>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</strong> in Vercel, please trigger a <strong>Redeploy</strong> (without build cache) so Next.js embeds the key.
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
                  Open Profile
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowSetupNotice(false)}
                className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <SignedIn>
        <div className="flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-slate-900/80 border border-cyan-500/30">
          <UserButton afterSignOutUrl="/" />
        </div>
      </SignedIn>
      <SignedOut>
        <div className="flex items-center gap-1.5">
          <SignInButton mode="modal">
            <button
              id="clerk-hidden-signin"
              className="hidden"
              type="button"
            >
              Hidden Sign In
            </button>
          </SignInButton>
          <SignInButton mode="modal">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-800/90 hover:bg-slate-700/90 text-amber-200 border border-amber-500/30 hover:border-amber-400 text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <LogIn size={13} className="text-amber-400" />
              <span>Log In</span>
            </button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button
              type="button"
              className="hidden md:inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 text-xs font-bold shadow-md shadow-amber-500/25 transition-all cursor-pointer"
            >
              <span>Sign Up</span>
            </button>
          </SignUpButton>
        </div>
      </SignedOut>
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
  const navItems: {
    id: string;
    label: string;
    route: PageRoute;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }[] = [
    { id: "home", label: "Home", route: { page: "landing" }, icon: Sparkles },
    { id: "consult", label: "Consult", route: { page: "consult" }, icon: Phone },
    { id: "kundli", label: "Kundli", route: { page: "kundli" }, icon: ScrollText },
    { id: "matching", label: "Matching (36 Gunas)", route: { page: "kundli-matching" }, icon: HeartHandshake },
    { id: "horoscope", label: "Horoscope", route: { page: "horoscope" }, icon: Sun },
    { id: "tarot", label: "Tarot", route: { page: "tarot" }, icon: Compass },
    { id: "blogs", label: "Articles", route: { page: "blogs" }, icon: BookOpen },
  ];

  const isRouteActive = (route: PageRoute) => {
    return currentRoute.page === route.page;
  };

  return (
    <header className="sticky top-0 z-40 bg-[#070c18]/95 backdrop-blur-xl border-b border-amber-500/20 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo & Name: ASTROGURU */}
        <div
          onClick={() => onNavigate({ page: "landing" })}
          className="flex items-center gap-2.5 cursor-pointer select-none group shrink-0"
        >
          <div className="w-10 h-10 rounded-full shadow-md overflow-hidden flex-shrink-0 border-2 border-amber-500/40 group-hover:border-amber-300 transition-colors shadow-[0_0_15px_rgba(245,158,11,0.2)]">
            <img src="/logo.png" alt="AstroGuru Logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-sacred text-base sm:text-lg font-bold tracking-wider text-white">
                ASTROGURU
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-xs shadow-amber-400 animate-pulse" />
            </div>
            <span className="text-[10px] text-amber-300/80 tracking-wide block -mt-1 font-display font-medium">
              Vedic Guidance & Living Counsel
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-900/90 p-1 rounded-full border border-amber-500/20 shadow-inner">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.route);
            return (
              <button
                key={item.id}
                id={`nav-link-${item.id}`}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-slate-950 font-bold shadow-md shadow-amber-500/20 border border-amber-300/40"
                    : "text-slate-300 hover:text-amber-200 hover:bg-slate-800/80"
                }`}
              >
                <Icon size={13} className={active ? "text-slate-950" : "text-amber-400/80"} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Kundli Profile, AI Orchestrator, Clerk Auth & Wallet Action */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Setup Kundli Button if Profile Incomplete */}
          {onOpenOnboarding && !isProfileFullySet(userProfile) && (
            <button
              id="nav-setup-birth-details"
              type="button"
              onClick={onOpenOnboarding}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/50 hover:border-amber-300 text-xs font-bold text-amber-200 shadow-xs animate-pulse transition-all cursor-pointer"
              title="Set your birth details for accurate Kundli"
            >
              <Sparkles size={13} className="text-amber-400" />
              <span>Setup Kundli</span>
            </button>
          )}

          {/* Clerk Auth Section */}
          <div className="flex items-center">
            <ClerkAuthSection isClerkConfigured={isClerkConfigured} onOpenProfile={onOpenProfile} />
          </div>

          {/* AI Orchestrator Trigger Button */}
          {onOpenOrchestrator && (
            <button
              id="nav-orchestrator-btn"
              type="button"
              onClick={onOpenOrchestrator}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 border border-amber-500/40 hover:border-amber-300 text-xs font-bold text-amber-300 shadow-xs transition-all cursor-pointer"
              title="Inspect AI Orchestrator, Quota Pools & Evidence Pipeline"
            >
              <Cpu size={14} className="text-amber-400 animate-pulse" />
              <span className="hidden md:inline">AI Router</span>
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 font-mono text-[10px] text-amber-200 border border-amber-500/30">
                {aiCredits} cr
              </span>
            </button>
          )}

          {/* Profile Shortcut */}
          <button
            id="nav-profile-btn"
            type="button"
            onClick={onOpenProfile}
            className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
              currentRoute.page === "profile"
                ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold border-amber-300 shadow-md"
                : "bg-slate-900/80 border-slate-800 hover:border-amber-500/40 text-slate-200"
            }`}
            title="My Account & Saved Charts"
          >
            <User size={14} className={currentRoute.page === "profile" ? "text-slate-950" : "text-amber-400"} />
            <span className="hidden sm:inline truncate max-w-[80px]">
              {userProfile.displayName ? userProfile.displayName.split(" ")[0] : "Profile"}
            </span>
          </button>

          {/* Wallet Recharge / Balance Button */}
          <button
            id="nav-wallet-btn"
            type="button"
            onClick={onOpenWallet}
            className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/30 hover:border-amber-400/70 shadow-xs transition-all cursor-pointer group"
          >
            <Wallet size={14} className="text-amber-400 group-hover:scale-110 transition-transform" />
            <div className="flex flex-col items-start leading-none">
              <span className="text-[10px] font-bold text-amber-300">F: {freeCredits.toFixed(0)}</span>
              <span className="text-[10px] font-bold text-orange-400">P: {paidCredits.toFixed(0)}</span>
            </div>
            <span className="w-5 h-5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-[11px] font-bold flex items-center justify-center shadow-xs">
              +
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
