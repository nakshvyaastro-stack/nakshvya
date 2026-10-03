import React from "react";
import { Sparkles, ShieldCheck, HeartHandshake, Phone, MessageSquare, BookOpen, Compass, Lock } from "lucide-react";
import type { PageRoute } from "../types";

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#080c16] text-slate-300 border-t border-slate-800/80 pt-12 pb-16 md:pb-12 text-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-slate-800/80">
          {/* Brand Col */}
          <div className="lg:col-span-2">
            <div
              onClick={() => onNavigate({ page: "landing" })}
              className="flex items-center gap-2 cursor-pointer mb-3"
            >
              <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white">
                <Sparkles size={16} />
              </div>
              <span className="font-serif text-lg font-bold text-white tracking-wider">
                ASTROGURU
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm mb-4">
              India's premier Vedic astrology consultation network. Connecting millions with certified Vedic scholars, Prashna Jyotish masters, and tarot readers with 100% confidential privacy.
            </p>
            <div className="flex items-center gap-4 text-slate-300">
              <span className="flex items-center gap-1">
                <Lock size={13} className="text-emerald-400" /> 256-bit Encrypted
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck size={13} className="text-amber-400" /> Verified Scholars
              </span>
            </div>
          </div>

          {/* Quick Astrology Tools */}
          <div>
            <h4 className="font-bold uppercase tracking-wider text-white text-[11px] mb-3">
              Astrology Tools
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "kundli" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  Free Janma Kundli
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "kundli-matching" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  Kundli Matching (36 Gunas)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "horoscope" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  Daily Horoscope & Panchang
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "tarot" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  3-Card Tarot Reading
                </button>
              </li>
            </ul>
          </div>

          {/* Consultation Services */}
          <div>
            <h4 className="font-bold uppercase tracking-wider text-white text-[11px] mb-3">
              Live Consultations
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "consult" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  Talk to Astrologer (Call)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "consult" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  Chat with Astrologer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "consult", category: "love" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  Love & Relationship Guidance
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "consult", category: "career" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  Career & Wealth Timing
                </button>
              </li>
            </ul>
          </div>

          {/* Knowledge Hub / SEO Guides */}
          <div>
            <h4 className="font-bold uppercase tracking-wider text-white text-[11px] mb-3">
              Vedic Knowledge Hub
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "blogs" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  All Astrology Articles
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "blogs", slug: "purva-phalguni-nakshatra-guide" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  Purva Phalguni Guide
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "blogs", slug: "shani-sade-sati-phases-remedies" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  Shani Sade Sati 2026
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "blogs", slug: "gemstone-astrology-guide-rules" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  Ratna Shastra Gemstone Rules
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 pb-4 border-b border-slate-800/80">
          <p className="text-[10px] text-slate-500 leading-relaxed text-center max-w-4xl mx-auto uppercase tracking-wide">
            <strong>Entertainment & AI Disclaimer:</strong> Astrology, Tarot, and related services are provided for entertainment purposes only. The information provided by Astroguru is generated by Artificial Intelligence (AI) algorithms and should not be treated as medical, psychological, financial, or legal advice. You are interacting with AI agents, not human astrologers. Users must be 18 years or older. All outcomes are based on individual beliefs and interpretations.
          </p>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            © 2026 Astroguru Services Private Limited. All rights reserved. Calculations verified via Lahiri Ephemeris.
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate({ page: "profile" })}
              className="hover:text-white transition-colors"
            >
              My Account
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "privacy" })}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "terms" })}
              className="hover:text-white transition-colors"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "refunds" })}
              className="hover:text-white transition-colors"
            >
              Refund Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
