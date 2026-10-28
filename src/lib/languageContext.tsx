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

  // Universal Native DOM Localizer: ensures inner pages (Kundli, Matching, Tarot, Profile, etc.)
  // are translated automatically into Hindi when language === 'hi', without ugly third-party banners
  useEffect(() => {
    if (typeof window === "undefined" || !document.body) return;

    if (language !== "hi") {
      // Restore original English text when language is switched back to English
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
        parent.hasAttribute("data-no-translate")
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
