import React from "react";
import { Sparkles, Phone, ScrollText, User, HeartHandshake } from "lucide-react";
import type { PageRoute } from "../types";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/clerk-react";

interface BottomNavProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  isClerkConfigured?: boolean;
}

export default function BottomNav({ currentRoute, onNavigate, isClerkConfigured = false }: BottomNavProps) {
  const isRouteActive = (page: string) => currentRoute.page === page;

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 bg-[#070d1a]/95 backdrop-blur-md border-t border-cyan-500/20 shadow-[0_-4px_20px_rgba(0,0,0,0.5)] lg:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-between px-2 py-2">
        <button
          onClick={() => onNavigate({ page: "landing" })}
          className={`flex flex-col items-center justify-center w-full py-1 cursor-pointer transition-colors ${
            isRouteActive("landing") ? "text-cyan-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Sparkles size={20} className={isRouteActive("landing") ? "animate-pulse" : ""} />
          <span className="text-[10px] font-semibold mt-1">Home</span>
        </button>

        <button
          onClick={() => onNavigate({ page: "kundli" })}
          className={`flex flex-col items-center justify-center w-full py-1 cursor-pointer transition-colors ${
            isRouteActive("kundli") ? "text-amber-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <ScrollText size={19} />
          <span className="text-[10px] font-semibold mt-1">Kundli</span>
        </button>

        <button
          onClick={() => onNavigate({ page: "kundli-matching" })}
          className={`flex flex-col items-center justify-center w-full py-1 cursor-pointer transition-colors ${
            isRouteActive("kundli-matching") ? "text-pink-400 font-bold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <HeartHandshake size={19} className={isRouteActive("kundli-matching") ? "text-pink-400" : ""} />
          <span className="text-[10px] font-semibold mt-1">Matching</span>
        </button>

        <button
          onClick={() => onNavigate({ page: "consult" })}
          className={`flex flex-col items-center justify-center w-full py-1 cursor-pointer transition-colors ${
            isRouteActive("consult") ? "text-orange-400 font-bold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Phone size={19} />
          <span className="text-[10px] font-semibold mt-1">Consult</span>
        </button>

        {isClerkConfigured ? (
          <div className="flex flex-col items-center justify-center w-full py-1">
            <SignedIn>
              <div className="flex items-center gap-1">
                <UserButton afterSignOutUrl="/" />
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "profile" })}
                  className={`text-[10px] font-semibold transition-colors cursor-pointer ${
                    isRouteActive("profile") ? "text-cyan-400" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Profile
                </button>
              </div>
            </SignedIn>
            <SignedOut>
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  <User size={20} />
                  <span className="text-[10px] font-semibold mt-1">Login</span>
                </button>
              </SignInButton>
            </SignedOut>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate({ page: "profile" })}
            className={`flex flex-col items-center justify-center w-full py-1 cursor-pointer transition-colors ${
              isRouteActive("profile") ? "text-cyan-400" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <User size={20} />
            <span className="text-[10px] font-semibold mt-1">Profile</span>
          </button>
        )}
      </div>
    </nav>
  );
}
