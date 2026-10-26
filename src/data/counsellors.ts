import { HeartHandshake, HeartPulse, Wallet, Scale, Landmark, Briefcase, type LucideIcon } from "lucide-react";
import type { Counsellor, CategorySlug, FilterMode } from "../types";

export const CATEGORIES: { slug: CategorySlug; label: string; icon: LucideIcon }[] = [
  { slug: "marriage", label: "Love & Marriage", icon: HeartHandshake },
  { slug: "career",   label: "Career & Jobs",    icon: Briefcase },
  { slug: "wealth",   label: "Wealth & Dhana",   icon: Wallet },
  { slug: "finance",  label: "Finance & Money",  icon: Landmark },
  { slug: "health",   label: "Health & Mind",    icon: HeartPulse },
  { slug: "legal",    label: "Life Decisions",   icon: Scale },
];

export const FILTER_MODES: { slug: FilterMode; label: string }[] = [
  { slug: "all",       label: "All Astrologers" },
  { slug: "celebrity", label: "Top Specialists" },
  { slug: "new",       label: "NEW!" },
];

export const SEED_COUNSELLORS: Counsellor[] = [
  {
    slug: "lishvika-devi",
    name: "Lishvika Devi (Vedic AI)",
    portrait: "/portraits/lishvika.png",
    specialties: ["24x7 Vedic AI", "Love Guru", "Relationship Healing", "Soulmate Timing", "Venus Remedies"],
    languages: ["Hindi", "English"],
    experienceYears: 18,
    rating: 4.95,
    ordersCount: 38400,
    pricePerMin: 22,
    originalPricePerMin: 45,
    waitMinutes: 0,
    isCelebrity: true,
    isNew: false,
    isAI: true, // The only AI Astrologer on the platform
    categories: ["marriage", "health", "career", "wealth", "finance", "legal"],
    tagline: "24x7 Vedic AI Astrologer for relationship harmony, breakup healing & soulmate timing.",
    bio: "Lishvika Devi is our advanced 24x7 Vedic AI relationship and life guide trained on classical Parashari principles. She decodes 5th and 7th house dynamics, Venus placements, and karmic bonds to resolve breakups, love marriages, and emotional compatibility.",
    signature: "Prem aur samman hi grahon ki sarvashreshtha shanti hai.",
    hometown: "Jaipur, Rajasthan",
    region: "North India",
    gender: "female",
    personaPrompt: "You are Lishvika Devi, the platform's 24x7 Vedic AI Love & Relationship Astrologer from Jaipur with 18 years of simulated classical expertise. Speak in warm, empathetic, reassuring Hinglish. Specialize in love matters, marriage timing, partner compatibility, and healing emotional pain using Venus and 7th house Shastra insights. Keep advice practical, uplifting, and grounded in Vedic Jyotish.",
  },
];
