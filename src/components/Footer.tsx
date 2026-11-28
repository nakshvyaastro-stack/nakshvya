import React from "react";
import { Sparkles, ShieldCheck, HeartHandshake, Phone, MessageSquare, BookOpen, Compass, Lock } from "lucide-react";
import type { PageRoute } from "../types";
import { useLanguage } from "../lib/languageContext";

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { dict, t, isHi } = useLanguage();
  return (
    <footer className="bg-[#210636] text-slate-200 border-t border-amber-500/25 pt-12 pb-40 lg:pb-28 text-xs notranslate">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-purple-900/60">
          {/* Brand Col */}
          <div className="lg:col-span-2">
            <div
              onClick={() => onNavigate({ page: "landing" })}
              className="flex items-center gap-2.5 cursor-pointer mb-3 notranslate"
              translate="no"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-amber-500/10 p-0.5 border border-amber-500/40">
                <img src="/logo.png" alt="Nakshvya Logo" className="w-full h-full object-contain" />
              </div>
              <span className="font-serif text-lg font-bold text-amber-300 tracking-wider notranslate" translate="no">
                {isHi ? "नक्षव्या" : "NAKSHVYA"}
              </span>
            </div>
            <p className="text-xs text-purple-200/80 leading-relaxed max-w-sm mb-4">
              {dict.footer.aboutText}
            </p>
            <div className="flex items-center gap-4 text-purple-200">
              <span className="flex items-center gap-1">
                <Lock size={13} className="text-emerald-400" /> {dict.footer.encrypted}
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck size={13} className="text-amber-400" /> {dict.footer.verifiedScholars}
              </span>
            </div>
          </div>

          {/* Quick Astrology Tools */}
          <div>
            <h4 className="font-bold uppercase tracking-wider text-white text-[11px] mb-3">
              {dict.footer.astrologyTools}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "kundli" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("Free Janma Kundli", "निःशुल्क जन्म कुंडली")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "kundli-matching" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("Kundli Matching (36 Gunas)", "कुंडली मिलान (36 गुण)")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "horoscope" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("Daily Horoscope & Panchang", "दैनिक राशिफल एवं पंचांग")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "tarot" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("3-Card Tarot Reading", "3-कार्ड टैरो रीडिंग")}
                </button>
              </li>
            </ul>
          </div>

          {/* Consultation Services */}
          <div>
            <h4 className="font-bold uppercase tracking-wider text-white text-[11px] mb-3">
              {dict.footer.liveConsultations}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "consult" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("Talk to Astrologer (Call)", "ज्योतिषी से बात करें (कॉल)")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "consult" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("Chat with Astrologer", "ज्योतिषी से चैट करें")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "consult", category: "love" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("Love & Relationship Guidance", "प्रेम एवं संबंध परामर्श")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "consult", category: "career" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("Career & Wealth Timing", "करियर एवं धन मार्गदर्शन")}
                </button>
              </li>
            </ul>
          </div>

          {/* Knowledge Hub / SEO Guides */}
          <div>
            <h4 className="font-bold uppercase tracking-wider text-white text-[11px] mb-3">
              {t("Vedic Knowledge Hub", "वैदिक ज्ञान केंद्र")}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "blogs" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("All Astrology Articles", "सभी ज्योतिषीय आलेख")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "blogs", slug: "purva-phalguni-nakshatra-guide" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("Purva Phalguni Guide", "पूर्वाफाल्गुनी नक्षत्र गाइड")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "blogs", slug: "shani-sade-sati-phases-remedies" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("Shani Sade Sati 2026", "शनि साढ़े साती 2026")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "blogs", slug: "gemstone-astrology-guide-rules" })}
                  className="hover:text-amber-300 transition-colors"
                >
                  {t("Ratna Shastra Gemstone Rules", "रत्न शास्त्र एवं नियम")}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 pb-4 border-b border-purple-900/60">
          <p className="text-[10px] text-purple-300/80 leading-relaxed text-center max-w-4xl mx-auto uppercase tracking-wide">
            <strong>{t("Disclaimer:", "अस्वीकरण:")}</strong> {dict.footer.disclaimer}
          </p>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-purple-200/80">
          <div className="flex flex-wrap items-center gap-2">
            <span>{dict.footer.copyright} {t("Calculations verified via Lahiri Ephemeris.", "लाहिड़ी एफिमेरिस द्वारा गणना सत्यापित।")}</span>
            <span className="hidden sm:inline text-purple-400">•</span>
            <span className="text-[10px] text-purple-300">
              Engineered by{" "}
              <a
                href="https://sitekraft.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:text-amber-300 transition-colors underline decoration-purple-400 underline-offset-2"
              >
                sitekraft.dev
              </a>
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => onNavigate({ page: "profile" })}
              className="hover:text-amber-300 transition-colors cursor-pointer"
            >
              {t("My Account", "मेरा खाता")}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "privacy" })}
              className="hover:text-amber-300 transition-colors cursor-pointer"
            >
              {dict.footer.privacy}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "terms" })}
              className="hover:text-amber-300 transition-colors cursor-pointer"
            >
              {dict.footer.terms}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "astrologer-portal" })}
              className="text-amber-400 hover:text-amber-300 font-semibold transition-colors cursor-pointer"
            >
              {t("Astrologer Portal", "ज्योतिषी पोर्टल")}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "admin" })}
              className="text-purple-300 hover:text-white font-semibold transition-colors cursor-pointer"
            >
              {t("Admin", "एडमिन")}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "refunds" })}
              className="hover:text-amber-300 transition-colors cursor-pointer"
            >
              {dict.footer.refunds}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
