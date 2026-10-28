"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import { Globe, ChevronDown } from "lucide-react";
import { useLanguage } from "../lib/languageContext";

export interface SupportedLanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
}

export const SUPPORTED_LANGUAGES: SupportedLanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi", nativeLabel: "हिंदी" },
  { code: "bn", label: "Bengali", nativeLabel: "বাংলা" },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी" },
  { code: "gu", label: "Gujarati", nativeLabel: "ગુજરાતી" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు" },
  { code: "kn", label: "Kannada", nativeLabel: "ಕನ್ನಡ" },
  { code: "or", label: "Odia", nativeLabel: "ଓଡ଼ିଆ" },
  { code: "pa", label: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ" },
];

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
  }
}

interface LanguageSelectorProps {
  className?: string;
  variant?: "dropdown" | "pill";
}

export default function LanguageSelector({ className = "", variant = "dropdown" }: LanguageSelectorProps) {
  const { language, setLanguage } = useLanguage();
  const [selectedLang, setSelectedLang] = useState<string>("en");
  const [isScriptLoaded, setIsScriptLoaded] = useState<boolean>(false);

  useEffect(() => {
    // 1. Read existing googtrans cookie
    if (typeof document !== "undefined") {
      const match = document.cookie.match(/googtrans=\/([^/]+)\/([^;]+)/);
      if (match && match[2]) {
        setSelectedLang(match[2]);
      } else {
        const saved = localStorage.getItem("astroguru_language");
        if (saved) {
          setSelectedLang(saved);
        } else if (language) {
          setSelectedLang(language);
        }
      }
    }

    // 2. Google Translate script callback setup
    window.googleTranslateElementInit = () => {
      try {
        if (window.google && window.google.translate) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "en",
              autoDisplay: false,
              includedLanguages: "en,hi,bn,mr,gu,ta,te,kn,or,pa",
              layout: window.google.translate.TranslateElement.InlineLayout?.SIMPLE,
            },
            "google_translate_element"
          );
        }
      } catch (e) {
        console.warn("Google Translate init caught:", e);
      }
    };

    // If script is already in window, call callback immediately
    if (window.google && window.google.translate) {
      window.googleTranslateElementInit();
    }
  }, [language]);

  const changeLanguage = (langCode: string) => {
    setSelectedLang(langCode);

    // Sync internal app context state
    if (langCode === "hi" || langCode === "en") {
      setLanguage(langCode as "en" | "hi");
    }

    if (typeof window !== "undefined") {
      try {
        const domain = window.location.hostname;
        const isLocal = domain === "localhost" || domain.includes("127.0.0.1");

        if (langCode === "en") {
          // Clear Google translate cookies for English
          document.cookie = `googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;`;
          document.cookie = `googtrans=/en/en; path=/;`;
          if (!isLocal) {
            document.cookie = `googtrans=; path=/; domain=.${domain}; expires=Thu, 01 Jan 1970 00:00:00 UTC;`;
            document.cookie = `googtrans=/en/en; path=/; domain=.${domain};`;
          }
        } else {
          // Set Google translate cookie for selected language
          document.cookie = `googtrans=/en/${langCode}; path=/;`;
          document.cookie = `googtrans=/auto/${langCode}; path=/;`;
          if (!isLocal) {
            document.cookie = `googtrans=/en/${langCode}; path=/; domain=.${domain};`;
            document.cookie = `googtrans=/auto/${langCode}; path=/; domain=.${domain};`;
          }
        }

        localStorage.setItem("astroguru_language", langCode);

        // Try instant live translation via Google hidden select combo if available
        const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
        if (combo) {
          combo.value = langCode;
          combo.dispatchEvent(new Event("change"));
        } else {
          window.location.reload();
        }
      } catch (err) {
        console.warn("Error changing language cookie:", err);
        window.location.reload();
      }
    }
  };

  return (
    <>
      {/* Hidden placeholder required for background script */}
      <div id="google_translate_element" className="hidden" style={{ display: "none" }} />

      {/* Google Translate Script in background */}
      <Script
        id="google-translate-script"
        src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
        strategy="afterInteractive"
        onLoad={() => {
          setIsScriptLoaded(true);
          if (window.googleTranslateElementInit) {
            window.googleTranslateElementInit();
          }
        }}
      />

      {/* Custom Clean Tailwind UI Dropdown */}
      <div className={`relative inline-flex items-center ${className}`}>
        <div className="relative flex items-center">
          <Globe
            size={13}
            className="absolute left-2.5 text-amber-400 pointer-events-none z-10 opacity-90"
          />
          <select
            value={selectedLang}
            onChange={(e) => changeLanguage(e.target.value)}
            aria-label="Select Language"
            className="appearance-none bg-slate-900/90 hover:bg-slate-800/90 border border-amber-500/30 hover:border-amber-500/60 text-slate-100 pl-7 pr-6 py-1 rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer shadow-sm transition-all"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-[#0b101f] text-slate-100 py-1">
                {lang.nativeLabel} ({lang.label})
              </option>
            ))}
          </select>
          <ChevronDown
            size={12}
            className="pointer-events-none absolute right-2 text-slate-400 z-10"
          />
        </div>
      </div>
    </>
  );
}
