"use client";

import React, { useEffect } from "react";
import { useLanguage } from "../../lib/languageContext";

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
  }
}

export const GoogleTranslateIntegration: React.FC = () => {
  const { language } = useLanguage();

  // Helper to set googtrans cookie for current hostname and path
  const syncGoogleCookie = (lang: string) => {
    if (typeof document === "undefined") return;
    const targetVal = `/auto/${lang}`;
    document.cookie = `googtrans=${targetVal}; path=/; max-age=31536000; SameSite=Lax`;

    // Also set for current host domain
    try {
      const host = window.location.hostname;
      if (host && host !== "localhost") {
        document.cookie = `googtrans=${targetVal}; path=/; domain=${host}; max-age=31536000; SameSite=Lax`;
        const parts = host.split(".");
        if (parts.length > 2) {
          const rootDomain = "." + parts.slice(-2).join(".");
          document.cookie = `googtrans=${targetVal}; path=/; domain=${rootDomain}; max-age=31536000; SameSite=Lax`;
        }
      }
    } catch (e) {
      // Ignore domain parsing errors
    }
  };

  // Helper to trigger select in Google Translate widget if already mounted
  const triggerGoogleSelect = (lang: string) => {
    try {
      const select = document.querySelector(".goog-te-combo") as HTMLSelectElement | null;
      if (select && select.value !== lang) {
        select.value = lang;
        select.dispatchEvent(new Event("change"));
      }
    } catch (e) {
      // Ignore widget access errors
    }
  };

  useEffect(() => {
    // 1. Synchronize cookie immediately on mount & language change
    syncGoogleCookie(language);
    triggerGoogleSelect(language);

    // 2. Define global callback for Google Translate
    window.googleTranslateElementInit = () => {
      try {
        if (window.google?.translate?.TranslateElement) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "hi",
              includedLanguages: "hi,en",
              autoDisplay: true,
              layout: window.google.translate.TranslateElement.InlineLayout?.HORIZONTAL,
            },
            "google_translate_element"
          );

          // Apply language after small render tick
          setTimeout(() => {
            syncGoogleCookie(language);
            triggerGoogleSelect(language);
          }, 300);
        }
      } catch (err) {
        console.warn("Google Translate initialization warning:", err);
      }
    };

    // 3. Inject script only once if not present
    const SCRIPT_ID = "google-translate-script";
    if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.type = "text/javascript";
      script.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }
  }, [language]);

  return (
    <div
      id="google_translate_element"
      style={{ display: "none", position: "absolute", top: "-9999px", left: "-9999px" }}
      aria-hidden="true"
    />
  );
};
