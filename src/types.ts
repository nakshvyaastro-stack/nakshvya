import type {
  CalculatedChartV1,
  PlanetPosition,
  LagnaPosition,
  VimshottariDashaTree,
  ProvenanceRecord,
} from "./lib/vedicEngine/calculationEngine";

export type CategorySlug = "marriage" | "health" | "wealth" | "legal" | "finance" | "career";

export type FilterMode = "all" | "celebrity" | "new";

export type Counsellor = {
  slug: string;
  name: string;
  portrait: string;
  specialties: string[];
  languages: string[];
  experienceYears: number;
  rating: number;
  ordersCount: number;
  pricePerMin: number;
  originalPricePerMin: number;
  waitMinutes: number;
  isCelebrity: boolean;
  isNew: boolean;
  categories: CategorySlug[];
  tagline: string;
  bio: string;
  signature: string;
  hometown: string;
  phone?: string;
  region: "North India" | "South India" | "East India" | "West India" | "Central India" | "Diaspora";
  personaPrompt: string;
  gender?: "male" | "female";
  isAI?: boolean;
};

export type UserProfile = {
  id?: string;
  displayName: string;
  gender: "male" | "female" | "other" | null;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:mm
  birthTimeUnknown: boolean;
  birthPlace: string;
  lat?: number;
  lng?: number;
  /** True when displayName, birthDate, birthTime, and birthPlace are all set */
  isProfileComplete?: boolean;
};

export type KundliHouse = {
  house: number;
  sign: string;
  signLord: string;
  planets: string[];
  aspectedBy?: string[];
  significations?: string;
};

export type WhyThisConclusionData = {
  claim: string;
  claimHi?: string;
  category: "planet_rashi" | "nakshatra_pada" | "lagna" | "dasha" | "graha_drishti" | "manglik" | "remedy" | "ai_synthesis";
  astronomicalCalculation: {
    rawTropicalDeg?: string;
    ayanamsaName: string;
    ayanamsaValue: string;
    trueSiderealDeg: string;
    signRange?: string;
    nakshatraSpan?: string;
    padaSpan?: string;
    formula?: string;
    stepExplanation?: string;
  };
  provenance: {
    engine: string;
    engineVersion: string;
    julianDate: number;
    utcTimestamp: string;
    coordinates: string;
    auditStatus?: string;
  };
  classicalShastra: {
    sourceBook: string;
    chapter: string;
    verse: string;
    sanskritSloka: string;
    englishPurport: string;
    hindiPurport?: string;
    evidenceType: "CLASSICAL_RULE" | "MATHEMATICAL_AXIOM" | "SYNTHESIZED_PARASHARI";
    scriptureSlug?: string;
  };
};

export type KundliData = {
  name: string;
  dob: string;
  tob: string;
  pob: string;
  lagna: string;
  lagnaLord: string;
  element: string;
  moonSign: string;
  nakshatra: string;
  nakshatraPada?: number;
  nakshatraLord?: string;
  isManglik: boolean;
  currentDasha: string;
  currentAntardasha?: string;
  currentPratyantardasha?: string;
  luckyGemstone: string;
  luckyNumber: number;
  luckyColor: string;
  houses: KundliHouse[];
  summary: string;
  chartV1?: CalculatedChartV1;
  planetsDetailed?: PlanetPosition[];
  lagnaDetailed?: LagnaPosition;
  dashaTree?: VimshottariDashaTree;
  provenance?: ProvenanceRecord;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  kind?: "text" | "voice";
  audioPlaying?: boolean;
  trace?: OrchestratorTrace;
};

export type ActiveCall = {
  counsellor: Counsellor;
  startTime: number;
  durationSeconds: number;
  isMuted: boolean;
  isSpeaker: boolean;
  status: "connecting" | "active" | "ended";
  audioWaveform: number[];
};

export type PanchangInfo = {
  date: string;
  tithi: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  sunrise: string;
  sunset: string;
  rahuKaal: string;
  shubhMuhurat: string;
  amritKaal: string;
  moonSign: string;
  vikramSamvat: string;
};

export type SignForecast = {
  sign: string;
  hindi: string;
  sanskrit: string;
  symbol: string;
  dates: string;
  element: "Fire" | "Earth" | "Air" | "Water";
  rashiLord: string;
  transitHouse: number;
  transitHouseName: string;
  transitHouseNameHi: string;
  transitSummary: string;
  transitSummaryHi: string;
  overview: string;
  overviewHi: string;
  career: string;
  careerHi: string;
  love: string;
  loveHi: string;
  health: string;
  healthHi: string;
  finance: string;
  financeHi: string;
  luckyNumber: number;
  luckyColor: string;
  luckyColorHi: string;
  luckyHours: string;
  scores: {
    career: number;
    love: number;
    finance: number;
    health: number;
  };
};

export type DailyHoroscopeResult = {
  date: string;
  isoDate: string;
  vaara: string;
  vaaraLord: string;
  transitingMoon: {
    rashi: string;
    rashiEnglish: string;
    nakshatra: string;
    nakshatraLord: string;
    pada: number;
    degree: string;
  };
  transitingSun: {
    rashi: string;
    rashiEnglish: string;
  };
  transitingJupiter: {
    rashi: string;
    rashiEnglish: string;
  };
  predictions: Record<string, SignForecast>;
};

export type AstrologyIntent =
  | "DETERMINISTIC_DIRECT"
  | "CAREER_10TH_HOUSE"
  | "MARRIAGE_7TH_HOUSE"
  | "WEALTH_2ND_11TH"
  | "HEALTH_6TH_8TH"
  | "DOSHA_REMEDY"
  | "GENERAL_SHASTRA_DEF"
  | "COMPLEX_SYNTHESIS";

export type ClassicalRuleCitation = {
  id: string;
  sourceText: "Brihat Parashara Hora Shastra" | "Phaladeepika" | "Saravali" | "Jataka Parijata" | "Lal Kitab" | "Daivajna Vallabha";
  chapter: string;
  verse: string;
  sanskritSloka?: string;
  purport: string;
  tags: string[];
};

export type OrchestratorTrace = {
  traceId: string;
  userQuestion: string;
  intent: AstrologyIntent;
  isDeterministic: boolean;
  rawTokensEstimate: number;
  prunedTokensSent: number;
  tokensSavedPercentage: number;
  matchedRules: ClassicalRuleCitation[];
  prunedFactsSummary: string[];
  routeDecision: {
    providerName: "Deterministic Engine" | "Sarvam Synthesizer" | "Gemini Deep Reasoning" | "Cache Layer" | "External LLM Provider";
    pool: "Deterministic" | "Primary Pool (Sarvam)" | "Fallback Pool (Gemini)" | "Semantic Cache" | "External LLM Pool";
    accountSlot: string;
    latencyMs: number;
    creditsCharged: number;
    costReason: string;
  };
  factCheck: {
    verified: boolean;
    chartTruthConfirmed: boolean;
    verifiedClaims: string[];
    correctedDiscrepancies: string[];
  };
  cached: boolean;
};

export type AICreditProfile = {
  planName: "₹10 / 24-Hour Pass" | "Explorer Free" | "Shastra Scholar";
  dailyCreditsLimit: number;
  creditsRemaining: number;
  creditsUsedToday: number;
  totalTokensSaved: number;
  deterministicQueriesCount: number;
  llmQueriesCount: number;
  expiresAt: string;
};

// Enterprise Multi-Page Navigation Route Definition
export type PageRoute =
  | { page: "landing" }
  | { page: "home" }
  | { page: "archetype" }
  | { page: "life-timeline" }
  | { page: "remedies" }
  | { page: "consult"; category?: string }
  | { page: "astrologer-detail"; slug: string }
  | { page: "kundli" }
  | { page: "kundli-matching" }
  | { page: "love-problem"; category?: string }
  | { page: "horoscope"; sign?: string; initialTab?: "panchang" | "rashifal" | "festivals" }
  | { page: "festivals"; month?: number; year?: number }
  | { page: "tarot" }
  | { page: "wallet" }
  | { page: "profile"; tab?: "details" | "charts" | "history" | "ledger" }
  | { page: "blogs"; slug?: string }
  | { page: "shastra"; slug?: string }
  | { page: "support" }
  | { page: "privacy" }
  | { page: "terms" }
  | { page: "refunds" }
  | { page: "admin"; tab?: string }
  | { page: "astrologer-portal"; tab?: string };

// Gun Milan (36 Gunas Ashta Koota) Types
export type GunaKoota = {
  name: "Varna" | "Vashya" | "Tara" | "Yoni" | "Graha Maitri" | "Gana" | "Bhakoot" | "Nadi";
  maxPoints: number;
  obtainedPoints: number;
  description: string;
  meaning: string;
  isFavorable: boolean;
};

export type GunMilanResult = {
  boyDetails: { name: string; moonSign: string; nakshatra: string; pada: number };
  girlDetails: { name: string; moonSign: string; nakshatra: string; pada: number };
  totalScore: number;
  maxScore: 36;
  recommendation: "Excellent Match" | "Good Match" | "Average Match" | "Challenging Match";
  summary: string;
  kootas: GunaKoota[];
  manglikAnalysis: {
    boyManglik: boolean;
    girlManglik: boolean;
    isCompatible: boolean;
    remedies: string[];
    explanation: string;
  };
  classicalVerse: {
    text: string;
    source: string;
  };
};

// SEO Knowledge Hub Articles
export type ArticleCategory = "nakshatras" | "grahas" | "yogas" | "sade-sati" | "gemstones" | "transits" | "doshas" | "matching";

export type AstrologyArticle = {
  slug: string;
  title: string;
  category: ArticleCategory;
  categoryLabel: string;
  readTime: string;
  publishedDate: string;
  author: string;
  authorRole: string;
  excerpt: string;
  headings: string[];
  content: string[];
  faqs: { question: string; answer: string }[];
  tags: string[];
};

// Saved Kundlis for Profile Management
export type SavedKundli = {
  id: string;
  relation: "Self" | "Spouse" | "Child" | "Parent" | "Friend" | "Business";
  name: string;
  gender: "male" | "female" | "other";
  dob: string;
  tob: string;
  pob: string;
  moonSign?: string;
  lagna?: string;
  savedAt: string;
};

export type PastSessionLog = {
  id: string;
  type: "call" | "chat";
  counsellorName: string;
  counsellorSlug: string;
  counsellorPortrait: string;
  date: string;
  durationMinutes: number;
  amountCharged: number;
  status: "completed" | "interrupted";
};

// ==========================================
// LOVE PROBLEM & RELATIONSHIP RADAR TYPES
// ==========================================

export type LoveProblemCategory =
  | "breakup_nocontact"
  | "delay_commitment"
  | "family_opposition"
  | "constant_fights"
  | "cheating_suspicion"
  | "onesided_crush";

export type LoveContactStatus =
  | "blocked"
  | "no_contact"
  | "on_and_off"
  | "talking_normally"
  | "complicated";

export type LoveTimeline =
  | "under_1_month"
  | "1_to_3_months"
  | "3_to_6_months"
  | "6_to_12_months"
  | "over_1_year";

export interface LoveProblemInput {
  userName: string;
  userGender: "male" | "female" | "other";
  userDob: string; // YYYY-MM-DD
  userTob: string; // HH:mm
  userPob: string;

  hasPartnerDetails: boolean;
  partnerName?: string;
  partnerGender?: "male" | "female" | "other";
  partnerDob?: string;
  partnerTob?: string;
  partnerPob?: string;

  category: LoveProblemCategory;
  timeline: LoveTimeline;
  contactStatus: LoveContactStatus;
  customNotes?: string;
}

export interface LoveProblemFactor {
  title: string;
  status: "positive" | "warning" | "critical" | "neutral";
  houseOrPlanet: string;
  explanation: string;
  impactScore: number; // -10 to +10
}

export interface LoveProblemFactCheck {
  claimTested: string;
  realityAudit: string;
  isTruthConfirmed: boolean;
  severity: "Temporary Phase" | "Moderate Karmic Test" | "Structural Obstacle";
  confidencePercentage: number;
  reconnectionProbability: number; // 0 to 100%
  verdictTag: string;
}

export interface LoveProblemRemedy {
  title: string;
  type: "mantra" | "daan" | "vrata" | "behavioral" | "gemstone";
  instruction: string;
  deityOrPlanet: string;
  duration: string;
}

export interface LoveProblemResult {
  calculatedAt: string;
  mode: "synastry" | "prashna_single";
  userChartSummary: {
    lagna: string;
    moonSign: string;
    moonNakshatra: string;
    venusSign: string;
    venusHouse: number;
    seventhLord: string;
    fifthLord: string;
    currentDasha: string;
  };
  partnerChartSummary?: {
    lagna?: string;
    moonSign?: string;
    moonNakshatra?: string;
    venusSign?: string;
  };
  factCheck: LoveProblemFactCheck;
  keyFactors: LoveProblemFactor[];
  gunaScore?: {
    totalScore: number;
    recommendation: string;
    bhakootFavorable: boolean;
    nadiFavorable: boolean;
    summary: string;
  };
  resolutionTimeline: {
    estimatedWindow: string;
    peakReliefDate: string;
    planetaryTrigger: string;
    advice: string;
  };
  actionableRemedies: LoveProblemRemedy[];
  classicalCitation: {
    sourceBook: string;
    chapter: string;
    sanskritSloka: string;
    purport: string;
  };
}

// ==========================================
// ASTROLOGER MANAGEMENT & PAYOUT TYPES
// ==========================================

export interface AstrologerBankDetails {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  upiId: string;
}

export interface AstrologerAdminRecord {
  id: string;
  slug: string;
  name: string;
  email: string;
  phone: string;
  portrait: string;
  hometown?: string;
  bio?: string;
  specialties: string[];
  languages: string[];
  experienceYears: number;
  rating: number;
  ordersCount: number;
  pricePerMin: number;
  minPriceAllowed?: number;
  maxPriceAllowed?: number;
  commissionRate: number; // e.g. 0.70
  isOnline: boolean;
  isBusy: boolean;
  isActive: boolean;
  isAI?: boolean;
  lifetimeGrossEarnings: number;
  withdrawableBalance: number;
  totalPaidOut: number;
  bankDetails: AstrologerBankDetails;
  createdAt: string;
  totalChats?: number;
  totalMessages?: number;
  lastChatAt?: string | null;
}

export interface PayoutRequestItem {
  id: string;
  astrologerId: string;
  astrologerSlug: string;
  astrologerName: string;
  amount: number;
  status: "pending" | "processing" | "paid" | "rejected";
  payoutMethod: "upi" | "bank_transfer";
  payoutDetails: Partial<AstrologerBankDetails>;
  utrNumber?: string;
  adminNotes?: string;
  requestedAt: string;
  paidAt?: string;
}


