"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import Script from "next/script";
import { en } from "../locales/en";
import { hi } from "../locales/hi";
import { lookupHindiTranslation } from "../locales/masterHindiMap";

export type SupportedLanguage = "en" | "hi" | "bn" | "mr" | "gu" | "ta" | "te" | "kn" | "or" | "pa" | string;

export type TranslationDictionary = typeof en;

export interface SupportedLanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
  shortLabel: string;
}

export const SUPPORTED_LANGUAGES: SupportedLanguageOption[] = [
  { code: "hi", label: "Hindi", nativeLabel: "हिंदी", shortLabel: "हिं" },
  { code: "en", label: "English", nativeLabel: "English", shortLabel: "EN" },
  { code: "bn", label: "Bengali", nativeLabel: "বাংলা", shortLabel: "বাং" },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी", shortLabel: "मरा" },
  { code: "gu", label: "Gujarati", nativeLabel: "ગુજરાતી", shortLabel: "गुज" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்", shortLabel: "தமி" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు", shortLabel: "తెలు" },
  { code: "kn", label: "Kannada", nativeLabel: "ಕನ್ನಡ", shortLabel: "ಕನ್ನ" },
  { code: "or", label: "Odia", nativeLabel: "ଓଡ଼ିଆ", shortLabel: "ଓଡ଼ି" },
  { code: "pa", label: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ", shortLabel: "ਪੰਜਾ" },
];

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
  }
}

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string, fullCode?: string) => void;
  toggleLanguage: () => void;
  t: (enText: string, hiText?: string) => string;
  dict: TranslationDictionary;
  isHi: boolean;
}

const STORAGE_KEY = "astroguru_language";

export const clearGoogleTranslateCookies = () => {
  if (typeof document === "undefined") return;
  try {
    const host = window.location.hostname;
    const parts = host.split(".");
    const domains: string[] = ["", host];
    for (let i = 0; i < parts.length - 1; i++) {
      domains.push("." + parts.slice(i).join("."));
    }
    const paths = ["/", "/en", "/hi", "/auto"];
    for (const d of domains) {
      for (const p of paths) {
        const dAttr = d ? `; domain=${d}` : "";
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${p}${dAttr}`;
        document.cookie = `googtrans=; Max-Age=0; path=${p}${dAttr}`;
      }
    }
  } catch (err) {
    console.warn("Could not clear google translate cookies:", err);
  }
};

function getInitialLanguage(): string {
  if (typeof window === "undefined") return "hi";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
      return saved;
    }

    const cookieMatch = document.cookie.match(/(?:^|;\s*)astroguru_language=([^;]+)/);
    if (cookieMatch && cookieMatch[1]) {
      const code = cookieMatch[1].trim();
      if (SUPPORTED_LANGUAGES.some((l) => l.code === code)) {
        return code;
      }
    }

    // Check googtrans cookie if set
    const googleCookie = document.cookie.match(/(?:^|;\s*)googtrans=\/(?:en|auto)\/([^;]+)/);
    if (googleCookie && googleCookie[1]) {
      const code = googleCookie[1].trim().toLowerCase();
      if (code && SUPPORTED_LANGUAGES.some((l) => l.code === code)) {
        return code;
      }
    }

    // Timezone check: For brand-new visitors in India who haven't picked a preference yet
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta" || tz.includes("India")) {
      return "hi";
    }

    // Browser preferred languages check
    const browserLangs = navigator.languages || [navigator.language || ""];
    if (browserLangs.length > 0 && browserLangs[0].toLowerCase().startsWith("en")) {
      return "en";
    }
  } catch (err) {
    console.warn("Language detection notice:", err);
  }
  return "hi";
}

const LanguageContext = createContext<LanguageContextType>({
  language: "hi",
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (enText, hiText) => (hiText !== undefined ? hiText : (lookupHindiTranslation(enText) || enText)),
  dict: hi,
  isHi: true,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<string>(() => getInitialLanguage());

  // Ensure document and cookies match detected language on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const active = getInitialLanguage();
        setLanguageState(active);
        localStorage.setItem(STORAGE_KEY, active);
        document.documentElement.lang = active;
        document.cookie = `astroguru_language=${active}; path=/; max-age=31536000; SameSite=Lax`;
        
        if (active !== "en" && active !== "hi") {
          document.cookie = `googtrans=/en/${active}; path=/; SameSite=Lax`;
        } else if (active === "hi") {
          document.cookie = `googtrans=/en/hi; path=/; SameSite=Lax`;
        } else {
          document.cookie = `googtrans=/en/en; path=/; SameSite=Lax`;
        }
      } catch (err) {
        console.warn("Language init notice:", err);
      }

      // Initialize Google Translate background script safely once
      window.googleTranslateElementInit = () => {
        try {
          if (window.google && window.google.translate && !document.querySelector(".goog-te-combo")) {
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

      if (window.google && window.google.translate) {
        window.googleTranslateElementInit();
      }
    }
  }, []);

  // Universal Native DOM Localizer: ensures inner pages (Kundli, Matching, Tarot, Profile, etc.)
  // are translated automatically into Hindi when language === 'hi', without ugly third-party banners
  useEffect(() => {
    if (typeof window === "undefined" || !document.body) return;

    if (language !== "hi") {
      // Restore original English text when language is switched back to English or regional
      const elementsWithOrig = document.querySelectorAll("[data-orig-text]");
      elementsWithOrig.forEach((el) => {
        const orig = el.getAttribute("data-orig-text");
        if (orig !== null) {
          el.textContent = orig;
          el.removeAttribute("data-orig-text");
        }
      });
      return;
    }

    const translateTextNode = (node: Text) => {
      const parent = node.parentElement;
      if (!parent) return;

      const tag = parent.tagName;
      if (
        tag === "SCRIPT" ||
        tag === "STYLE" ||
        tag === "NOSCRIPT" ||
        tag === "TEXTAREA" ||
        tag === "INPUT" ||
        tag === "CODE" ||
        tag === "PRE" ||
        parent.hasAttribute("data-no-translate") ||
        parent.classList.contains("notranslate")
      ) {
        return;
      }

      const raw = node.nodeValue;
      if (!raw) return;
      const trimmed = raw.trim();
      if (!trimmed || trimmed.length < 2) return;

      // Skip if already written in Hindi (Devanagari Unicode range 0900-097F)
      if (/[\u0900-\u097F]/.test(trimmed)) return;

      // Check master dictionary lookup
      const translated = lookupHindiTranslation(trimmed);
      if (translated && translated !== trimmed) {
        if (!parent.hasAttribute("data-orig-text")) {
          parent.setAttribute("data-orig-text", raw);
        }
        node.nodeValue = raw.replace(trimmed, translated);
      }
    };

    const walkAndTranslate = (root: Node = document.body) => {
      try {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        let curr = walker.nextNode();
        while (curr) {
          translateTextNode(curr as Text);
          curr = walker.nextNode();
        }
      } catch (_) {}
    };

    // Initial walk of the document
    walkAndTranslate(document.body);

    // Watch for dynamically rendered content across page changes and modals
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "childList") {
          for (let i = 0; i < m.addedNodes.length; i++) {
            const added = m.addedNodes[i];
            if (added.nodeType === Node.TEXT_NODE) {
              translateTextNode(added as Text);
            } else if (added.nodeType === Node.ELEMENT_NODE) {
              walkAndTranslate(added);
            }
          }
        } else if (m.type === "characterData" && m.target.nodeType === Node.TEXT_NODE) {
          translateTextNode(m.target as Text);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
    };
  }, [language]);

  const setLanguage = (newLang: string, fullCode?: string) => {
    const code = fullCode || newLang;
    setLanguageState(code);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, code);
        document.documentElement.lang = code;
        document.cookie = `astroguru_language=${code}; path=/; max-age=31536000; SameSite=Lax`;
        window.dispatchEvent(new CustomEvent("astroguru:languagechange", { detail: { language: code } }));

        clearGoogleTranslateCookies();

        const domain = window.location.hostname;
        const isLocal = domain === "localhost" || domain.includes("127.0.0.1");

        if (code === "en") {
          document.cookie = "googtrans=/en/en; path=/; SameSite=Lax";
          if (!isLocal) {
            document.cookie = `googtrans=/en/en; path=/; domain=.${domain}; SameSite=Lax`;
          }
        } else if (code === "hi") {
          document.cookie = "googtrans=/en/hi; path=/; SameSite=Lax";
          if (!isLocal) {
            document.cookie = `googtrans=/en/hi; path=/; domain=.${domain}; SameSite=Lax`;
          }
        } else {
          document.cookie = `googtrans=/en/${code}; path=/; SameSite=Lax`;
          document.cookie = `googtrans=/auto/${code}; path=/; SameSite=Lax`;
          if (!isLocal) {
            document.cookie = `googtrans=/en/${code}; path=/; domain=.${domain}; SameSite=Lax`;
            document.cookie = `googtrans=/auto/${code}; path=/; domain=.${domain}; SameSite=Lax`;
          }
        }

        // Try instant live translation via Google hidden select combo if available
        const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
        if (combo && code !== "en" && code !== "hi") {
          combo.value = code;
          combo.dispatchEvent(new Event("change"));
        }

        // Always reload page to guarantee fresh, glitch-free translation rendering without reverting
        window.location.reload();
      } catch (e) {
        console.warn("Could not save language preference:", e);
        window.location.reload();
      }
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "hi" : "en");
  };

  const t = (enText: string, hiText?: string): string => {
    if (language === "hi") {
      if (hiText !== undefined && hiText !== "") {
        return hiText;
      }
      // Fallback to comprehensive dictionary lookup
      const autoTranslated = lookupHindiTranslation(enText);
      if (autoTranslated) {
        return autoTranslated;
      }
    }
    return enText;
  };

  const dict = useMemo(() => {
    return language === "hi" ? hi : en;
  }, [language]);

  const contextValue = useMemo<LanguageContextType>(() => {
    return {
      language,
      setLanguage,
      toggleLanguage,
      t,
      dict,
      isHi: language === "hi",
    };
  }, [language, dict]);

  return (
    <LanguageContext.Provider value={contextValue}>
      {/* Hidden placeholder required for background Google Translate engine */}
      <div id="google_translate_element" style={{ display: "none" }} aria-hidden="true" />
      <Script
        id="google-translate-script"
        src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
        strategy="afterInteractive"
        onLoad={() => {
          if (typeof window !== "undefined" && window.googleTranslateElementInit) {
            window.googleTranslateElementInit();
          }
        }}
      />
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
