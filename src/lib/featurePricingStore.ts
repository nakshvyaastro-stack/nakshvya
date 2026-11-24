/**
 * Nakshvya Dynamic Feature & Pricing Control Center
 * 
 * Allows Administrators to centrally configure:
 * - Which features are Enabled / Disabled
 * - Access Mode: 100% Free / Freemium (X free generations then paid) / Paid Only
 * - Free generation limit per user (e.g. 1 free Kundli, 2 free matches)
 * - Credit & INR pricing per generation after free quota
 * - Custom promo badges
 */

export type FeatureCategory =
  | "core_astrology"
  | "relationship"
  | "daily_wisdom"
  | "ai_consultation"
  | "vedic_tools";

export type AccessMode = "free" | "freemium" | "paid";

export interface FeaturePricingRule {
  id: string;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  category: FeatureCategory;
  isEnabled: boolean;
  accessMode: AccessMode;
  freeGenerationsLimit: number;
  creditCost: number;
  inrPrice: number;
  generationUnit: string;
  generationUnitHi: string;
  badgeText: string;
}

export interface FeaturePricingConfig {
  version: number;
  updatedAt: string;
  features: Record<string, FeaturePricingRule>;
}

export const DEFAULT_FEATURE_RULES: FeaturePricingRule[] = [
  {
    id: "kundli",
    name: "Janma Kundli & Detailed Report",
    nameHi: "जन्म कुंडली एवं विस्तृत रिपोर्ट",
    description: "Complete 12-house Lagna, Navamsha D9, Vimshottari Mahadasha timeline & planetary strengths",
    descriptionHi: "संपूर्ण 12 भाव लग्न, नवमांश D9, विंशोत्तरी महादशा एवं ग्रह बल गणना",
    category: "core_astrology",
    isEnabled: true,
    accessMode: "freemium",
    freeGenerationsLimit: 1,
    creditCost: 20,
    inrPrice: 20,
    generationUnit: "Report",
    generationUnitHi: "कुंडली रिपोर्ट",
    badgeText: "1st Free",
  },
  {
    id: "kundli_matching",
    name: "Kundli Matching (36 Guna Milan)",
    nameHi: "36 गुण मिलान (विवाह अनुकूलता)",
    description: "Ashta Koota matching, Nadi Dosha, Manglik compatibility, and Shastra remedies",
    descriptionHi: "अष्टकूट मिलान, नाड़ी दोष जांच, मांगलिक मिलान एवं शास्त्रसम्मत उपाय",
    category: "relationship",
    isEnabled: true,
    accessMode: "freemium",
    freeGenerationsLimit: 2,
    creditCost: 15,
    inrPrice: 15,
    generationUnit: "Match",
    generationUnitHi: "गुण मिलान",
    badgeText: "2 Free",
  },
  {
    id: "love_problem",
    name: "Love Problem Radar & Relationship Check",
    nameHi: "लव समस्या निवारण व संबंध विश्लेषण",
    description: "Breakup fact-check, 5th & 7th Bhava compatibility, and Prashna Kundli fallback",
    descriptionHi: "ब्रेकअप फैक्ट-चेक, 5वें व 7वें भाव का विश्लेषण एवं प्रश्न कुंडली मार्गदर्शन",
    category: "relationship",
    isEnabled: true,
    accessMode: "freemium",
    freeGenerationsLimit: 1,
    creditCost: 25,
    inrPrice: 25,
    generationUnit: "Analysis",
    generationUnitHi: "विश्लेषण",
    badgeText: "1st Free",
  },
  {
    id: "horoscope_panchang",
    name: "Daily Horoscope & Aaj Ka Panchang",
    nameHi: "दैनिक राशिफल एवं आज का पंचांग",
    description: "12-sign Moon transit horoscope, Tithi, Nakshatra, Shubh Muhurat, Rahu Kaal",
    descriptionHi: "12 राशियों का दैनिक चंद्र गोचर भविष्यफल, तिथि, नक्षत्र, शुभ मुहूर्त एवं राहुकाल",
    category: "daily_wisdom",
    isEnabled: true,
    accessMode: "free",
    freeGenerationsLimit: 9999,
    creditCost: 0,
    inrPrice: 0,
    generationUnit: "Daily View",
    generationUnitHi: "दैनिक दर्शन",
    badgeText: "100% Free",
  },
  {
    id: "tarot",
    name: "3-Card Tarot Reading",
    nameHi: "3-कार्ड टैरो रीडिंग",
    description: "Past, Present, Future card spreads for career decisions, relationships, and clarity",
    descriptionHi: "करियर, प्रेम व जीवन के महत्वपूर्ण निर्णयों हेतु 3-कार्ड टैरो मार्गदर्शन",
    category: "daily_wisdom",
    isEnabled: true,
    accessMode: "freemium",
    freeGenerationsLimit: 3,
    creditCost: 10,
    inrPrice: 10,
    generationUnit: "Spread",
    generationUnitHi: "कार्ड ड्रॉ",
    badgeText: "3 Free",
  },
  {
    id: "life_timeline",
    name: "Life Timeline (Dasha Progression Curve)",
    nameHi: "जीवन चक्र एवं भविष्य के शिखर",
    description: "Vimshottari Mahadasha timeline curve mapping career peaks and transition years",
    descriptionHi: "विंशोत्तरी महादशा आधार पर करियर, धन व जीवन के शुभ-अशुभ कालखंड का ग्राफ",
    category: "core_astrology",
    isEnabled: true,
    accessMode: "freemium",
    freeGenerationsLimit: 1,
    creditCost: 30,
    inrPrice: 30,
    generationUnit: "Report",
    generationUnitHi: "टाइमलाइन",
    badgeText: "1st Free",
  },
  {
    id: "remedies",
    name: "Daily Vedic Remedies & Shastra Puja",
    nameHi: "दैनिक उपाय, मंत्र एवं पूजा विधि",
    description: "Personalized planetary remedies, Gayatri Mantra, and dosha shanti rituals",
    descriptionHi: "व्यक्तिगत ग्रह शांति उपाय, गायत्री मंत्र, दान एवं पूजा अनुष्ठान निर्देश",
    category: "daily_wisdom",
    isEnabled: true,
    accessMode: "free",
    freeGenerationsLimit: 9999,
    creditCost: 0,
    inrPrice: 0,
    generationUnit: "Remedy",
    generationUnitHi: "उपाय",
    badgeText: "Free",
  },
  {
    id: "festivals",
    name: "Vrat & Festival Calendar",
    nameHi: "व्रत-त्योहार व एकादशी कैलेंडर",
    description: "Monthly sacred fasts, Ekadashi, Purnima, and festival Puja Muhurats",
    descriptionHi: "महीने के सभी व्रत, एकादशी, पूर्णिमा एवं त्योहारों के शुभ पूजा मुहूर्त",
    category: "daily_wisdom",
    isEnabled: true,
    accessMode: "free",
    freeGenerationsLimit: 9999,
    creditCost: 0,
    inrPrice: 0,
    generationUnit: "Calendar",
    generationUnitHi: "कैलेंडर",
    badgeText: "Free",
  },
  {
    id: "ai_chat",
    name: "Acharya Agastyaa AI Chat",
    nameHi: "आचार्य अगस्त्य AI चैट परामर्श",
    description: "Real-time canonical Parashari multi-LLM Vedic chat consultation",
    descriptionHi: "पराशरी वैदिक ज्योतिष आधार पर 24/7 तत्काल एआई चैट परामर्श",
    category: "ai_consultation",
    isEnabled: true,
    accessMode: "freemium",
    freeGenerationsLimit: 5,
    creditCost: 5,
    inrPrice: 5,
    generationUnit: "Message",
    generationUnitHi: "संदेश",
    badgeText: "5 Free Msgs",
  },
  {
    id: "ai_call",
    name: "Acharya Agastyaa AI Voice Call",
    nameHi: "आचार्य अगस्त्य AI ऑडियो कॉल परामर्श",
    description: "Low-latency streaming voice conversation with AI Vedic Astrologer",
    descriptionHi: "वैदिक एआई ज्योतिषी से सीधी व तुरंत ऑडियो बातचीत",
    category: "ai_consultation",
    isEnabled: true,
    accessMode: "freemium",
    freeGenerationsLimit: 2,
    creditCost: 20,
    inrPrice: 20,
    generationUnit: "Minute",
    generationUnitHi: "मिनट",
    badgeText: "2 Min Free",
  },
  {
    id: "vedic_calculators",
    name: "Vedic Muhurat & Jyotish Calculators",
    nameHi: "शुभ मुहूर्त व ज्योतिष कैलकुलेटर",
    description: "Vivah Muhurat, Griha Pravesh, Vahan, Numerology, Shishu Namakshar (kundlidarpan suite)",
    descriptionHi: "विवाह मुहूर्त, गृह प्रवेश, वाहन क्रय, अंक ज्योतिष एवं शिशु नामाक्षर",
    category: "vedic_tools",
    isEnabled: true,
    accessMode: "free",
    freeGenerationsLimit: 9999,
    creditCost: 0,
    inrPrice: 0,
    generationUnit: "Calculation",
    generationUnitHi: "गणना",
    badgeText: "100% Free",
  },
];

export const DEFAULT_CONFIG: FeaturePricingConfig = {
  version: 1,
  updatedAt: new Date().toISOString(),
  features: DEFAULT_FEATURE_RULES.reduce((acc, rule) => {
    acc[rule.id] = rule;
    return acc;
  }, {} as Record<string, FeaturePricingRule>),
};

const LOCAL_STORAGE_KEY = "nakshvya_feature_pricing_config_v1";
const USAGE_TRACKER_PREFIX = "nakshvya_usage_";

/**
 * Loads the active feature pricing config:
 * 1. From localStorage cache if fresh
 * 2. Fetches latest config from /api/admin/features?public=true
 * 3. Falls back gracefully to DEFAULT_CONFIG
 */
export async function getFeaturePricingConfig(): Promise<FeaturePricingConfig> {
  if (typeof window === "undefined") {
    return DEFAULT_CONFIG;
  }

  try {
    // Check local storage cache
    const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.features) {
        // Fire non-blocking refresh from server
        fetchLatestConfigInBackground();
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Could not read cached feature pricing:", err);
  }

  // Fetch from server
  try {
    const res = await fetch("/api/admin/features?public=true");
    if (res.ok) {
      const data = await res.json();
      if (data && data.features) {
        const config: FeaturePricingConfig = {
          version: data.version || 1,
          updatedAt: data.updatedAt || new Date().toISOString(),
          features: data.features,
        };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(config));
        return config;
      }
    }
  } catch (err) {
    console.warn("Could not fetch remote feature pricing, using defaults:", err);
  }

  return DEFAULT_CONFIG;
}

/**
 * Non-blocking background sync
 */
async function fetchLatestConfigInBackground() {
  try {
    const res = await fetch("/api/admin/features?public=true");
    if (res.ok) {
      const data = await res.json();
      if (data && data.features) {
        const config: FeaturePricingConfig = {
          version: data.version || 1,
          updatedAt: data.updatedAt || new Date().toISOString(),
          features: data.features,
        };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(config));
      }
    }
  } catch {
    // Ignore background refresh errors
  }
}

/**
 * Synchronous accessor for components that cannot wait for async
 */
export function getFeatureRuleSync(featureId: string): FeaturePricingRule {
  if (typeof window !== "undefined") {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.features?.[featureId]) {
          return parsed.features[featureId];
        }
      }
    } catch {
      // Fall through to defaults
    }
  }

  return DEFAULT_CONFIG.features[featureId] || {
    id: featureId,
    name: featureId,
    nameHi: featureId,
    description: "",
    descriptionHi: "",
    category: "vedic_tools",
    isEnabled: true,
    accessMode: "free",
    freeGenerationsLimit: 9999,
    creditCost: 0,
    inrPrice: 0,
    generationUnit: "Usage",
    generationUnitHi: "उपयोग",
    badgeText: "Free",
  };
}

/**
 * Tracks how many times a user has generated a given feature
 */
export function getUserGenerationCount(featureId: string, userId: string = "anonymous"): number {
  if (typeof window === "undefined") return 0;
  try {
    const key = `${USAGE_TRACKER_PREFIX}${userId}_${featureId}`;
    const raw = localStorage.getItem(key);
    return raw ? parseInt(raw, 10) || 0 : 0;
  } catch {
    return 0;
  }
}

/**
 * Increments the generation count after successful report/run
 */
export function recordUserGeneration(featureId: string, userId: string = "anonymous"): number {
  if (typeof window === "undefined") return 1;
  try {
    const key = `${USAGE_TRACKER_PREFIX}${userId}_${featureId}`;
    const current = getUserGenerationCount(featureId, userId);
    const updated = current + 1;
    localStorage.setItem(key, updated.toString());
    return updated;
  } catch {
    return 1;
  }
}

/**
 * Core Decision Engine:
 * Determines if a user can generate a feature, whether it is free or requires credits,
 * and how many free generations remain.
 */
export function evaluateFeatureAccess(
  featureId: string,
  userId: string = "anonymous",
  userTotalCredits: number = 0
): {
  allowed: boolean;
  isFree: boolean;
  cost: number;
  remainingFree: number;
  reason?: string;
  rule: FeaturePricingRule;
} {
  const rule = getFeatureRuleSync(featureId);

  // 1. Check if disabled by Admin
  if (!rule.isEnabled) {
    return {
      allowed: false,
      isFree: false,
      cost: 0,
      remainingFree: 0,
      reason: "This feature is temporarily under administrative maintenance.",
      rule,
    };
  }

  // 2. 100% Free Mode
  if (rule.accessMode === "free" || rule.creditCost <= 0) {
    return {
      allowed: true,
      isFree: true,
      cost: 0,
      remainingFree: 9999,
      rule,
    };
  }

  // 3. Freemium Mode: Check user's free generation count
  const usedCount = getUserGenerationCount(featureId, userId);
  const remainingFree = Math.max(0, rule.freeGenerationsLimit - usedCount);

  if (rule.accessMode === "freemium" && remainingFree > 0) {
    return {
      allowed: true,
      isFree: true,
      cost: 0,
      remainingFree,
      rule,
    };
  }

  // 4. Paid / Credits Mode: Check available balance
  const cost = rule.creditCost;
  const hasEnoughCredits = userTotalCredits >= cost;

  return {
    allowed: hasEnoughCredits,
    isFree: false,
    cost,
    remainingFree: 0,
    reason: hasEnoughCredits
      ? undefined
      : `Requires ${cost} credits. You currently have ${userTotalCredits.toFixed(0)} credits.`,
    rule,
  };
}
