import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { en } from "../locales/en";
import { hi } from "../locales/hi";
import { lookupHindiTranslation } from "../locales/masterHindiMap";

export type SupportedLanguage = "en" | "hi";

export type TranslationDictionary = typeof en;

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  toggleLanguage: () => void;
  t: (enText: string, hiText?: string) => string;
  dict: TranslationDictionary;
  isHi: boolean;
}

const STORAGE_KEY = "astroguru_language";

function getInitialLanguage(): SupportedLanguage {
  if (typeof window === "undefined") return "hi";
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as SupportedLanguage | null;
    if (saved === "en" || saved === "hi") return saved;

    const cookieMatch = document.cookie.match(/(?:^|;\s*)astroguru_language=(en|hi)/);
    if (cookieMatch) return cookieMatch[1] as SupportedLanguage;

    // Timezone check: Indian region defaults to Hindi like kundlidarpan.in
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
  const [language, setLanguageState] = useState<SupportedLanguage>(() => getInitialLanguage());

  // Ensure document and cookies match detected language on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const active = getInitialLanguage();
        setLanguageState(active);
        document.documentElement.lang = active;
        document.cookie = `astroguru_language=${active}; path=/; max-age=31536000; SameSite=Lax`;
        // Strictly prevent any stale third-party translation cookies from altering styles
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        try {
          const host = window.location.hostname;
          if (host && host !== "localhost") {
            document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${host};`;
          }
        } catch (_) {}
      } catch (err) {
        console.warn("Language init notice:", err);
      }
    }
  }, []);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
        document.documentElement.lang = lang;
        document.cookie = `astroguru_language=${lang}; path=/; max-age=31536000; SameSite=Lax`;
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        window.dispatchEvent(new CustomEvent("astroguru:languagechange", { detail: { language: lang } }));
      } catch (e) {
        console.warn("Could not save language preference:", e);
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
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
