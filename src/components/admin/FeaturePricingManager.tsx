"use client";

import React, { useState, useEffect } from "react";
import {
  Tag,
  Sliders,
  Sparkles,
  Check,
  AlertCircle,
  Save,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  IndianRupee,
  Coins,
  ShieldCheck,
  Gift,
  Flame,
  Clock,
  Compass,
  HeartHandshake,
  HeartCrack,
  Moon,
  MessageSquare,
  Phone,
  Calendar,
} from "lucide-react";
import {
  FeaturePricingRule,
  FeaturePricingConfig,
  DEFAULT_CONFIG,
  DEFAULT_FEATURE_RULES,
  FeatureCategory,
  AccessMode,
} from "../../lib/featurePricingStore";

const CATEGORY_LABELS: Record<FeatureCategory | "all", { en: string; hi: string }> = {
  all: { en: "All Features", hi: "सभी फ़ीचर्स" },
  core_astrology: { en: "Core Astrology", hi: "मूल ज्योतिष (कुंडली)" },
  relationship: { en: "Relationships", hi: "संबंध व मिलान" },
  daily_wisdom: { en: "Daily Wisdom", hi: "दैनिक पंचांग व टैरो" },
  ai_consultation: { en: "AI Consultation", hi: "AI परामर्श" },
  vedic_tools: { en: "Vedic Tools", hi: "वैदिक टूल्स" },
};

const FEATURE_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  kundli: Compass,
  kundli_matching: HeartHandshake,
  love_problem: HeartCrack,
  horoscope_panchang: Clock,
  tarot: Sparkles,
  life_timeline: Flame,
  remedies: Moon,
  festivals: Calendar,
  ai_chat: MessageSquare,
  ai_call: Phone,
  vedic_calculators: Sliders,
};

export const FeaturePricingManager: React.FC = () => {
  const [config, setConfig] = useState<FeaturePricingConfig>(DEFAULT_CONFIG);
  const [features, setFeatures] = useState<Record<string, FeaturePricingRule>>(DEFAULT_CONFIG.features);
  const [selectedCategory, setSelectedCategory] = useState<FeatureCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Load configuration on mount
  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/features");
      if (res.ok) {
        const data = await res.json();
        if (data && data.features) {
          setConfig({
            version: data.version || 1,
            updatedAt: data.updatedAt || new Date().toISOString(),
            features: data.features,
          });
          setFeatures(data.features);
        }
      }
    } catch (err) {
      console.warn("Failed to load admin feature pricing:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateFeature = (id: string, updates: Partial<FeaturePricingRule>) => {
    setFeatures((prev) => {
      const current = prev[id] || DEFAULT_CONFIG.features[id];
      const updated = { ...current, ...updates };
      // Auto sync inrPrice with creditCost if inrPrice wasn't explicitly changed
      if (updates.creditCost !== undefined && updates.inrPrice === undefined) {
        updated.inrPrice = updates.creditCost;
      }
      return {
        ...prev,
        [id]: updated,
      };
    });
  };

  // Quick Preset Actions
  const handleApplyPreset = (mode: "all_free" | "recommended_freemium" | "paid_strict") => {
    setFeatures((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((id) => {
        const rule = { ...updated[id] };
        if (mode === "all_free") {
          rule.accessMode = "free";
          rule.freeGenerationsLimit = 9999;
          rule.creditCost = 0;
          rule.inrPrice = 0;
          rule.badgeText = "100% Free";
          rule.isEnabled = true;
        } else if (mode === "recommended_freemium") {
          const defaultRule = DEFAULT_CONFIG.features[id];
          if (defaultRule) {
            rule.accessMode = defaultRule.accessMode;
            rule.freeGenerationsLimit = defaultRule.freeGenerationsLimit;
            rule.creditCost = defaultRule.creditCost;
            rule.inrPrice = defaultRule.inrPrice;
            rule.badgeText = defaultRule.badgeText;
            rule.isEnabled = true;
          }
        } else if (mode === "paid_strict") {
          rule.accessMode = "paid";
          rule.freeGenerationsLimit = 0;
          if (rule.creditCost === 0) {
            rule.creditCost = 20;
            rule.inrPrice = 20;
          }
          rule.badgeText = `${rule.creditCost} Credits`;
          rule.isEnabled = true;
        }
        updated[id] = rule;
      });
      return updated;
    });

    setSaveStatus({
      type: "success",
      message:
        mode === "all_free"
          ? "Preset applied: All features set to 100% Free. Click 'Save Changes' to commit."
          : mode === "recommended_freemium"
          ? "Preset applied: Standard Freemium limits restored. Click 'Save Changes' to commit."
          : "Preset applied: Paid Only mode configured. Click 'Save Changes' to commit.",
    });
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    setSaveStatus(null);
    try {
      const res = await fetch("/api/admin/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version: config.version,
          features,
        }),
      });

      const data = await res.json();
      if (res.ok && data.status === "ok") {
        setSaveStatus({
          type: "success",
          message: "सफलतापूर्वक सहेजा गया! सभी मूल्य एवं मुफ़्त जेनरेशन सीमाएं तुरंत लागू हो गई हैं।",
        });
        setConfig(data.config || { version: config.version + 1, updatedAt: new Date().toISOString(), features });
        // Update client local cache
        if (typeof window !== "undefined") {
          localStorage.setItem("nakshvya_feature_pricing_config_v1", JSON.stringify(data.config || { version: config.version + 1, features }));
        }
      } else {
        setSaveStatus({
          type: "error",
          message: data.message || "Failed to persist changes.",
        });
      }
    } catch (err: any) {
      setSaveStatus({
        type: "error",
        message: err.message || "Network error while saving feature rules.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const featureList = Object.values(features);
  const filteredFeatures = featureList.filter((f) => {
    const matchesCategory = selectedCategory === "all" || f.category === selectedCategory;
    const matchesSearch =
      searchQuery === "" ||
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.nameHi.includes(searchQuery) ||
      f.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* ─── Top Control Header ─── */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/90 border border-amber-500/30 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Coins size={13} />
            <span>Feature Monetization & Quota Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white font-display">
            फ़ीचर्स, मुफ़्त जेनरेशन एवं मूल्य निर्धारण
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            यहाँ से आप तय कर सकते हैं कि कौन सा फ़ीचर मुफ़्त रहेगा, कितने जेनरेशन मुफ़्त मिलेंगे, और मुफ़्त कोटा समाप्त होने के बाद प्रति रिपोर्ट कितने क्रेडिट्स (₹) लिए जाएंगे।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={loadConfig}
            disabled={isLoading || isSaving}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/10 text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
            title="Refresh current settings"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
            <span className="hidden sm:inline">रीफ्रेश</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>सहेज रहे हैं...</span>
              </>
            ) : (
              <>
                <Save size={14} />
                <span>बदलाव सहेजें (Save All)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ─── Feedback Toast Banner ─── */}
      {saveStatus && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs sm:text-sm animate-in slide-in-from-top ${
            saveStatus.type === "success"
              ? "bg-emerald-950/70 border border-emerald-500/40 text-emerald-200"
              : "bg-rose-950/70 border border-rose-500/40 text-rose-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {saveStatus.type === "success" ? (
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle size={18} className="text-rose-400 shrink-0" />
            )}
            <span>{saveStatus.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveStatus(null)}
            className="text-xs opacity-70 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* ─── Quick Presets Bar ─── */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-300 font-semibold">
          <Sparkles size={14} className="text-amber-400" />
          <span>त्वरित प्रीसेट (Quick Presets):</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleApplyPreset("all_free")}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-medium transition-all cursor-pointer"
          >
            🎁 सब कुछ 100% मुफ़्त करें (Launch Promo)
          </button>

          <button
            type="button"
            onClick={() => handleApplyPreset("recommended_freemium")}
            className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-medium transition-all cursor-pointer"
          >
            ⚖️ अनुशंसित फ़्रीमियम (1-2 Free, फिर सशुल्क)
          </button>

          <button
            type="button"
            onClick={() => handleApplyPreset("paid_strict")}
            className="px-3 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 font-medium transition-all cursor-pointer"
          >
            💎 केवल सशुल्क मोड (Paid Only)
          </button>
        </div>
      </div>

      {/* ─── Filter & Search Bar ─── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {(["all", "core_astrology", "relationship", "daily_wisdom", "ai_consultation", "vedic_tools"] as const).map(
            (cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                      : "bg-slate-900/80 text-slate-400 hover:text-white border border-white/5"
                  }`}
                >
                  {CATEGORY_LABELS[cat].hi} ({CATEGORY_LABELS[cat].en})
                </button>
              );
            }
          )}
        </div>

        <div className="relative w-full sm:w-64 shrink-0">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="फ़ीचर खोजें..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 text-xs outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* ─── Features Control Cards Grid ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredFeatures.map((rule) => {
          const IconComponent = FEATURE_ICONS[rule.id] || Tag;

          return (
            <div
              key={rule.id}
              className={`p-5 rounded-3xl border transition-all ${
                rule.isEnabled
                  ? "bg-slate-900/80 border-white/10 hover:border-amber-500/40 shadow-xl"
                  : "bg-slate-950/60 border-rose-500/30 opacity-75"
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
                      rule.isEnabled
                        ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                        : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                    }`}
                  >
                    <IconComponent size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                      {rule.nameHi}
                    </h3>
                    <div className="text-xs text-slate-400 font-mono">{rule.name}</div>
                  </div>
                </div>

                {/* Enable/Disable Toggle Switch */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateFeature(rule.id, { isEnabled: !rule.isEnabled })}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                      rule.isEnabled
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                        : "bg-rose-500/20 text-rose-300 border-rose-500/40"
                    }`}
                  >
                    {rule.isEnabled ? "● सक्रिय (Active)" : "○ बंद (Disabled)"}
                  </button>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                {rule.descriptionHi}
              </p>

              {/* ─── Control Inputs ─── */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-4">
                {/* 1. Access Mode Selector */}
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1.5 uppercase tracking-wider">
                    पहुंच का प्रकार (Access Mode):
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "free", label: "100% मुफ़्त (Free)" },
                        { id: "freemium", label: "फ़्रीमियम (Freemium)" },
                        { id: "paid", label: "केवल सशुल्क (Paid)" },
                      ] as const
                    ).map((m) => {
                      const isSelected = rule.accessMode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleUpdateFeature(rule.id, { accessMode: m.id })}
                          className={`py-2 px-2 rounded-xl text-xs font-semibold border text-center transition-all cursor-pointer ${
                            isSelected
                              ? "bg-amber-500 text-slate-950 font-bold border-amber-400 shadow-md shadow-amber-500/10"
                              : "bg-slate-900 text-slate-300 border-white/5 hover:border-amber-500/30"
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Free Quota & Credit Cost Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Free Generations Count */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                      मुफ़्त जेनरेशन सीमा (Free Quota):
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="9999"
                        disabled={rule.accessMode === "paid" || rule.accessMode === "free"}
                        value={rule.accessMode === "free" ? 9999 : rule.freeGenerationsLimit}
                        onChange={(e) =>
                          handleUpdateFeature(rule.id, {
                            freeGenerationsLimit: Math.max(0, parseInt(e.target.value, 10) || 0),
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs outline-none focus:border-amber-500 disabled:opacity-40 disabled:cursor-not-allowed font-mono"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                        {rule.generationUnitHi}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">
                      {rule.accessMode === "freemium"
                        ? `प्रत्येक यूज़र को पहले ${rule.freeGenerationsLimit} बार मुफ़्त मिलेगा`
                        : rule.accessMode === "free"
                        ? "असीमित मुफ़्त (Unlimited)"
                        : "0 मुफ़्त (शुरुआत से सशुल्क)"}
                    </span>
                  </div>

                  {/* Credits per Generation */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                      शुल्क प्रति जेनरेशन (Credits / ₹):
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="500"
                        disabled={rule.accessMode === "free"}
                        value={rule.accessMode === "free" ? 0 : rule.creditCost}
                        onChange={(e) =>
                          handleUpdateFeature(rule.id, {
                            creditCost: Math.max(0, parseInt(e.target.value, 10) || 0),
                          })
                        }
                        className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs outline-none focus:border-amber-500 disabled:opacity-40 disabled:cursor-not-allowed font-mono"
                      />
                      <Coins size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-amber-400" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-amber-300 font-bold">
                        ₹{rule.creditCost}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">
                      {rule.accessMode === "free"
                        ? "मुफ़्त (₹0)"
                        : `मुफ़्त कोटा के बाद ₹${rule.creditCost} (${rule.creditCost} क्रेडिट्स) कटेंगे`}
                    </span>
                  </div>
                </div>

                {/* 3. Custom Promo Badge Text */}
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    ऑफर बैज टेक्स्ट (Custom Badge Tag):
                  </label>
                  <input
                    type="text"
                    value={rule.badgeText || ""}
                    onChange={(e) => handleUpdateFeature(rule.id, { badgeText: e.target.value })}
                    placeholder="उदा. 1st Free, Popular, ₹20/Report"
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs outline-none focus:border-amber-500 font-medium"
                  />
                </div>
              </div>

              {/* ─── Live Rule Summary Preview ─── */}
              <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400">यूज़र अनुभव (Summary):</span>
                <span className="font-semibold text-amber-300 text-[11px] text-right truncate">
                  {!rule.isEnabled
                    ? "❌ रखरखाव पर बंद"
                    : rule.accessMode === "free"
                    ? "🎁 पूर्णतः मुफ़्त (Unlimited Free)"
                    : rule.accessMode === "freemium"
                    ? `✦ पहले ${rule.freeGenerationsLimit} मुफ़्त, फिर ${rule.creditCost} क्रेडिट्स (₹${rule.inrPrice})`
                    : `💎 ${rule.creditCost} क्रेडिट्स (₹${rule.inrPrice}) प्रति ${rule.generationUnitHi}`}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredFeatures.length === 0 && (
        <div className="p-12 text-center rounded-3xl bg-slate-900/60 border border-white/10 text-slate-400 space-y-2">
          <p>कोई फ़ीचर नहीं मिला। कृपया दूसरा कीवर्ड खोजें।</p>
        </div>
      )}
    </div>
  );
};
