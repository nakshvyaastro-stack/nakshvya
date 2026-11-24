"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Globe, ChevronDown, Check, X } from "lucide-react";
import { useLanguage, SUPPORTED_LANGUAGES, SupportedLanguageOption } from "../lib/languageContext";

export { SUPPORTED_LANGUAGES };
export type { SupportedLanguageOption };

interface LanguageSelectorProps {
  className?: string;
  variant?: "navbar" | "drawer" | "compact" | "dropdown";
}

export default function LanguageSelector({ className = "", variant = "navbar" }: LanguageSelectorProps) {
  const { language, setLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Active language option derived directly from single source of truth in context
  const activeLangOption =
    SUPPORTED_LANGUAGES.find((lang) => lang.code === language) ||
    SUPPORTED_LANGUAGES.find((lang) => lang.code === "hi") ||
    SUPPORTED_LANGUAGES[0];

  // Lock body scroll when mobile sheet is open
  useEffect(() => {
    if (!mounted || !isOpen) return;
    const shouldLock = isMobile || variant === "drawer";
    if (shouldLock) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen, isMobile, variant, mounted]);

  // Close desktop dropdown on click outside or Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const clickedInsideContainer = containerRef.current && containerRef.current.contains(target);
      const clickedInsideSheet = sheetRef.current && sheetRef.current.contains(target);
      const clickedInsideDropdown = dropdownRef.current && dropdownRef.current.contains(target);

      if (!clickedInsideContainer && !clickedInsideSheet && !clickedInsideDropdown) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectLanguage = (code: string) => {
    setIsOpen(false);
    setLanguage(code);
  };

  const isDrawerVariant = variant === "drawer" || variant === "compact";
  const showMobileSheet = isOpen && mounted && (isMobile || isDrawerVariant);
  const showDesktopDropdown = isOpen && mounted && !isMobile && !isDrawerVariant;

  return (
    <div ref={containerRef} className={`relative inline-flex items-center ${className}`}>
      {/* ─── TRIGGER BUTTONS ─── */}
      {isDrawerVariant ? (
        // Drawer / Inline Trigger
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={`Select Language, currently ${activeLangOption.label}`}
          aria-expanded={isOpen}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white hover:bg-amber-50 border border-amber-900/15 hover:border-amber-400 active:scale-95 text-[#1A1024] text-xs font-semibold shadow-xs transition-all cursor-pointer select-none notranslate" translate="no"
        >
          <Globe size={14} className="text-amber-600 shrink-0" />
          <span className="notranslate text-[#3B0759] font-bold">
            {activeLangOption.nativeLabel} ({activeLangOption.label})
          </span>
          <ChevronDown
            size={13}
            className={`text-slate-500 shrink-0 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      ) : (
        // Navbar Trigger: Single responsive pill button (never duplicates or collides)
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={`Select Language, currently ${activeLangOption.label}`}
          aria-expanded={isOpen}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-white hover:bg-amber-50 border border-amber-900/15 hover:border-amber-400 active:scale-95 text-[#1A1024] text-xs font-semibold shadow-xs transition-all cursor-pointer select-none notranslate" translate="no"
        >
          <Globe size={13} className="text-amber-600 shrink-0" />
          {/* Mobile view short label: हिं / EN */}
          <span className="notranslate font-bold text-[#3B0759] text-xs sm:hidden">
            {activeLangOption.shortLabel}
          </span>
          {/* Desktop view native label: हिंदी / English */}
          <span className="notranslate font-medium text-[#1A1024] text-xs hidden sm:inline">
            {activeLangOption.nativeLabel}
          </span>
          {/* Desktop view English name in parentheses */}
          <span className="notranslate text-[#5A5266] text-[11px] hidden md:inline">
            ({activeLangOption.label})
          </span>
          <ChevronDown
            size={12}
            className={`text-slate-500 shrink-0 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      )}

      {/* ─── DESKTOP FLOATING DROPDOWN MENU ─── */}
      {showDesktopDropdown && (
        <div
          ref={dropdownRef}
          className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-white border border-amber-500/30 shadow-2xl z-50 py-2 animate-in fade-in zoom-in-95 duration-150 notranslate text-[#1A1024]" translate="no"
        >
          <div className="px-3.5 py-1.5 border-b border-amber-900/10 flex items-center justify-between">
            <span className="notranslate text-xs font-bold text-[#3B0759]">
              {t("Choose Language", "भाषा चुनें")}
            </span>
            <span className="text-[10px] text-[#5A5266] font-medium">10 Languages</span>
          </div>

          <div className="max-h-72 overflow-y-auto py-1 no-scrollbar overscroll-contain">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isSelected = lang.code === language;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelectLanguage(lang.code)}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-xs transition-colors cursor-pointer text-left ${
                    isSelected
                      ? "bg-amber-100 text-[#3B0759] font-bold border-l-2 border-amber-500"
                      : "text-[#1A1024] hover:bg-amber-50 hover:text-[#3B0759]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="notranslate font-semibold text-xs">{lang.nativeLabel}</span>
                    <span className="notranslate text-[#5A5266] text-[11px]">({lang.label})</span>
                  </div>
                  {isSelected && <Check size={14} className="text-[#D97706] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── MOBILE BOTTOM SHEET MODAL (Portaled to document.body) ─── */}
      {showMobileSheet && typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex flex-col justify-end bg-black/60 backdrop-blur-sm animate-fade-in notranslate" translate="no"
            onClick={() => setIsOpen(false)}
          >
            {/* Sheet Content Card */}
            <div
              ref={sheetRef}
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="relative bg-[#FAF7F2] border-t border-amber-900/15 rounded-t-3xl p-5 pb-8 shadow-2xl max-h-[82vh] flex flex-col z-10 animate-in slide-in-from-bottom duration-200 text-[#1A1024]"
            >
              {/* Pill grab handle */}
              <div className="w-10 h-1 bg-amber-900/20 rounded-full mx-auto mb-3" />

              {/* Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-amber-900/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-amber-500/15 border border-amber-500/35 flex items-center justify-center">
                    <Globe size={15} className="text-amber-600" />
                  </div>
                  <div>
                    <h3 className="notranslate text-sm font-bold text-[#1A1024] leading-tight">
                      {t("Select Language", "अपनी भाषा चुनें")}
                    </h3>
                    <p className="notranslate text-[11px] text-[#5A5266] mt-0.5">
                      10 भारतीय भाषाएं समर्थित हैं
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-full bg-amber-100 text-[#3B0759] hover:bg-amber-200 transition-colors cursor-pointer"
                  aria-label="Close language selector"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Scrollable Language List */}
              <div
                className="overflow-y-auto py-3 space-y-2 overscroll-contain max-h-[58vh] no-scrollbar"
                style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}
              >
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const isSelected = lang.code === language;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleSelectLanguage(lang.code)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-amber-100 border border-amber-400 text-[#3B0759] font-bold shadow-xs"
                          : "bg-white hover:bg-amber-50 border border-amber-900/10 text-[#1A1024] active:scale-[0.99]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="notranslate text-base font-semibold text-[#1A1024]">
                          {lang.nativeLabel}
                        </span>
                        <span className="notranslate text-xs text-[#5A5266]">
                          ({lang.label})
                        </span>
                      </div>

                      {isSelected ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-200 text-[#3B0759] font-bold border border-amber-400">
                            {lang.code === "hi" ? "सक्रिय" : "Active"}
                          </span>
                          <div className="w-6 h-6 rounded-full bg-amber-200 border border-amber-400 flex items-center justify-center">
                            <Check size={14} className="text-[#3B0759]" />
                          </div>
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full border border-amber-900/20" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
