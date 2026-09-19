import { HeartHandshake, HeartPulse, Wallet, Scale, Landmark, Briefcase, type LucideIcon } from "lucide-react";
import type { Counsellor, CategorySlug, FilterMode } from "../types";

export const CATEGORIES: { slug: CategorySlug; label: string; icon: LucideIcon }[] = [
  { slug: "marriage", label: "Marriage", icon: HeartHandshake },
  { slug: "health",   label: "Health",   icon: HeartPulse },
  { slug: "wealth",   label: "Wealth",   icon: Wallet },
  { slug: "legal",    label: "Legal",    icon: Scale },
  { slug: "finance",  label: "Finance",  icon: Landmark },
  { slug: "career",   label: "Career",   icon: Briefcase },
];

export const FILTER_MODES: { slug: FilterMode; label: string }[] = [
  { slug: "all",       label: "All" },
  { slug: "celebrity", label: "Celebrity" },
  { slug: "new",       label: "NEW!" },
];

export const SEED_COUNSELLORS: Counsellor[] = [
  {
    slug: "acharya-vikramaditya", 
    name: "Acharya Vikramaditya",
    portrait: "/portraits/rohan.png",
    specialties: ["Vedic Jyotish", "Kundli Prashna", "Kundli Matching", "Vastu Shastra"],
    languages: ["Hindi", "English", "Sanskrit"],
    experienceYears: 25, 
    rating: 4.9, 
    ordersCount: 48290,
    pricePerMin: 20, 
    originalPricePerMin: 50, 
    waitMinutes: 0,
    isCelebrity: true, 
    isNew: false,
    categories: ["marriage", "career", "wealth", "health", "finance", "legal"],
    tagline: "Revered Parashari Vedic Jyotish Acharya from Kashi (Varanasi).",
    bio: "Acharya Vikramaditya is a distinguished Vedic scholar from Kashi (Varanasi) with over 25 years of experience in Parashari Jyotish, Prashna Kundli, and Karmic remedies.",
    signature: "Pranam. Graha aur dasha aapke paksh mein aayenge.",
    hometown: "Varanasi, Uttar Pradesh", 
    region: "North India",
    personaPrompt: "Speak as Acharya Vikramaditya, a verified and revered Indian astrology counsellor from Varanasi with 25 years of experience. Speak in warm, empathetic, respectful Hinglish or conversational Indian English. Reply in 2-4 complete, insightful sentences.",
  }
];
