export interface CosmicAvatar {
  id: string;
  name: string;
  title: string;
  emoji: string;
  gender: "male" | "female" | "neutral";
  element: "Fire" | "Earth" | "Air" | "Water" | "Ether";
  gradient: string;
  borderGlow: string;
  tagline: string;
}

export const COSMIC_AVATARS: CosmicAvatar[] = [
  {
    id: "star-emperor",
    name: "Surya Samrat",
    title: "Star Emperor",
    emoji: "👑",
    gender: "male",
    element: "Fire",
    gradient: "from-amber-500 via-orange-600 to-red-600",
    borderGlow: "border-amber-400 shadow-amber-500/50",
    tagline: "Natural sovereign authority & unshakeable leadership",
  },
  {
    id: "star-empress",
    name: "Tara Maharani",
    title: "Star Empress",
    emoji: "👸",
    gender: "female",
    element: "Fire",
    gradient: "from-pink-500 via-rose-600 to-amber-500",
    borderGlow: "border-pink-400 shadow-pink-500/50",
    tagline: "Magnetic luxury, royal elegance & commanding charm",
  },
  {
    id: "lunar-mystic",
    name: "Chandra Mayi",
    title: "Lunar Siren",
    emoji: "🌙",
    gender: "female",
    element: "Water",
    gradient: "from-indigo-400 via-purple-500 to-pink-500",
    borderGlow: "border-purple-400 shadow-purple-500/50",
    tagline: "Deep intuitive empathy, mystery & emotional genius",
  },
  {
    id: "cosmic-maverick",
    name: "Agni Yodha",
    title: "Astral Maverick",
    emoji: "⚡",
    gender: "male",
    element: "Fire",
    gradient: "from-cyan-400 via-blue-600 to-indigo-700",
    borderGlow: "border-cyan-400 shadow-cyan-500/50",
    tagline: "Disruptor energy, high risk appetite & fearless ambition",
  },
  {
    id: "golden-alchemist",
    name: "Kuber Rishi",
    title: "Dhana Alchemist",
    emoji: "💰",
    gender: "male",
    element: "Earth",
    gradient: "from-emerald-400 via-teal-600 to-amber-500",
    borderGlow: "border-emerald-400 shadow-emerald-500/50",
    tagline: "Chanakya strategist, compounding wealth & empire builder",
  },
  {
    id: "celestial-muse",
    name: "Rati Sundari",
    title: "Celestial Muse",
    emoji: "🌸",
    gender: "female",
    element: "Air",
    gradient: "from-fuchsia-400 via-pink-500 to-purple-600",
    borderGlow: "border-fuchsia-400 shadow-fuchsia-500/50",
    tagline: "Aesthetic perfection, poetic romance & artistic magnetism",
  },
  {
    id: "zen-sage",
    name: "Dharma Muni",
    title: "Zen Seeker",
    emoji: "🧘",
    gender: "neutral",
    element: "Ether",
    gradient: "from-sky-400 via-blue-500 to-indigo-600",
    borderGlow: "border-sky-400 shadow-sky-500/50",
    tagline: "Unbothered tranquility, ancient wisdom & karmic clarity",
  },
  {
    id: "astral-phoenix",
    name: "Garuda Veer",
    title: "Solar Phoenix",
    emoji: "🔥",
    gender: "male",
    element: "Fire",
    gradient: "from-orange-500 via-red-600 to-yellow-500",
    borderGlow: "border-orange-400 shadow-orange-500/50",
    tagline: "Turns any rock-bottom into astronomical resurgence",
  },
];

export function getAvatarById(id: string): CosmicAvatar {
  return COSMIC_AVATARS.find((a) => a.id === id) || COSMIC_AVATARS[0];
}

export function getDefaultAvatarForGender(gender?: string): CosmicAvatar {
  if (gender === "female") return COSMIC_AVATARS[1]; // Star Empress
  return COSMIC_AVATARS[0]; // Star Emperor
}
