import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { en } from "../locales/en";
import { hi } from "../locales/hi";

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

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (enText, _hiText) => enText,
  dict: en,
  isHi: false,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>("en");

  // Read saved preference from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(STORAGE_KEY) as SupportedLanguage | null;
        if (saved === "en" || saved === "hi") {
          setLanguageState(saved);
          document.documentElement.lang = saved;
          document.cookie = `googtrans=/en/${saved}; path=/; max-age=31536000; SameSite=Lax`;
        }
      } catch (err) {
        console.warn("Could not read language preference from storage:", err);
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
        document.cookie = `googtrans=/en/${lang}; path=/; max-age=31536000; SameSite=Lax`;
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
      return hiText !== undefined ? hiText : enText;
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
