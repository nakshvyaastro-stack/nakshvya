import type { KundliData, GunMilanResult } from "../../types";
import { getAvatarById, type CosmicAvatar } from "../../data/cosmicAvatars";

export interface KundliCosmicFlexData {
  userName: string;
  lagnaSign: string;
  moonSign: string;
  avatar: CosmicAvatar;
  archetypeTitle: string;
  archetypeTag: string;
  wealthScore: number;
  wealthVerdict: string;
  auraRizz: string;
  toxicRedFlag: string;
  karmicPeakEra: string;
}

export interface CoupleVibeCheckData {
  boyName: string;
  girlName: string;
  boyAvatar: CosmicAvatar;
  girlAvatar: CosmicAvatar;
  totalScore: number;
  maxScore: 36;
  cosmicVerdict: string;
  verdictSubtitle: string;
  chemistryScore: number;
  chemistryInsight: string;
  wealthMultiplier: string;
  silentTreatmentRoast: string;
  karmicGreenFlag: string;
  weddingProbability: number;
}

/**
 * Derives 5 high-status, viral Gen-Z flex pointers from a Janam Kundli
 */
export function generateKundliCosmicFlex(
  kundli: KundliData,
  avatarId?: string
): KundliCosmicFlexData {
  const avatar = getAvatarById(avatarId || "star-emperor");
  const lagna = kundli.lagna || "Mesha (Aries)";
  const moon = kundli.moonSign || "Simha (Leo)";

  // Determine Archetype based on Lagna
  let archetypeTitle = "The Relentless Empire Builder";
  let archetypeTag = "10th House Karma • Sun-Mars Dominance";
  let wealthVerdict = "Mathematical Dhana Yoga Active: Shastra confirms you are wired to create your own business empire, not survive in a 9-to-5 cubicle.";
  let auraRizz = "Main Character Energy: People get intimidated by your silence before you even speak a word. Natural gravitational pull.";
  let toxicRedFlag = "2 AM Overthinker: Creates fake scenarios in head and gets mad at people for things they didn't even do. Secretly expects everyone to read their mind.";
  let karmicPeakEra = "Your biggest financial & reputation breakthrough era begins right around this Dasha shift. Stay locked in.";
  let wealthScore = 94;

  const lagnaLower = lagna.toLowerCase();

  if (lagnaLower.includes("mesha") || lagnaLower.includes("aries")) {
    archetypeTitle = "The Unstoppable Disruptor";
    archetypeTag = "Fiery Ambition • Mars Sovereign Energy";
    wealthScore = 96;
    wealthVerdict = "High-Risk, Multi-Billionaire DNA: You make moves while others are still debating. Money follows your speed.";
    auraRizz = "Electrifying Presence: You enter a room and the energy level shifts automatically. Zero filter, pure magnetic boldness.";
    toxicRedFlag = "Zero patience for slow walkers or indecisive people. Will solve everyone's problems but refuses to ask for help when drowning.";
    karmicPeakEra = "Next 18 months trigger a massive career surge. Your biggest competitor will be your own past self.";
  } else if (lagnaLower.includes("vrishabha") || lagnaLower.includes("taurus")) {
    archetypeTitle = "The Quiet Luxury Kingpin";
    archetypeTag = "Venusian Elegance • Unshakable Compounding";
    wealthScore = 95;
    wealthVerdict = "Old-Money Aura: You don't chase wealth; high-value assets and loyal relationships naturally gravitate to your taste.";
    auraRizz = "Effortless Rizz: Calm, composed, impeccably dressed. You look expensive even in a plain black t-shirt.";
    toxicRedFlag = "Stubborn to the bone. Will stay silent for 3 days rather than admitting you were 5% wrong.";
    karmicPeakEra = "Major real estate, investment, and long-term asset windfall locked into your chart.";
  } else if (lagnaLower.includes("mithuna") || lagnaLower.includes("gemini")) {
    archetypeTitle = "The Mastermind Strategist";
    archetypeTag = "Chanakya Wit • Mercury Intellectual Velocity";
    wealthScore = 93;
    wealthVerdict = "Monetizes Ideas in Sleep: You see 5 income streams where others just see a conversation.";
    auraRizz = "Witty Conversationalist: Can charm a room in 30 seconds and negotiate anyone down to zero.";
    toxicRedFlag = "Has 47 browser tabs open in brain at 3 AM. Bores easily and ghosts group chats without warning.";
    karmicPeakEra = "Digital, media, or tech expansion will multiply your net worth exponentially.";
  } else if (lagnaLower.includes("karka") || lagnaLower.includes("cancer")) {
    archetypeTitle = "The Intuitive Sovereign";
    archetypeTag = "Lunar Ocean • Emotional Alchemy";
    wealthScore = 92;
    wealthVerdict = "Empathic Empire: Your gut instinct about deals and people is 99% more accurate than spreadsheets.";
    auraRizz = "Deep Enigmatic Warmth: People confess their deepest secrets to you after meeting you for 10 minutes.";
    toxicRedFlag = "Stores grudges like collector's items. Remembers exactly what someone said on a Tuesday in 2021.";
    karmicPeakEra = "Massive public recognition and family wealth accumulation unlocking soon.";
  } else if (lagnaLower.includes("simha") || lagnaLower.includes("leo")) {
    archetypeTitle = "The Solar Monarch";
    archetypeTag = "Kingly Destiny • Sun Central Gravity";
    wealthScore = 98;
    wealthVerdict = "Destined for Top 1%: You cannot work for people you don't respect. Born to captain the ship.";
    auraRizz = "Unapologetic Main Character: Even when doing nothing, you command the entire spotlight.";
    toxicRedFlag = "Pride so high it needs its own zip code. Would rather suffer in silence than show vulnerability.";
    karmicPeakEra = "Peak golden era of fame, authority, and financial independence activating.";
  } else if (lagnaLower.includes("kanya") || lagnaLower.includes("virgo")) {
    archetypeTitle = "The Precision Architect";
    archetypeTag = "Flawless Execution • Analytical Sovereign";
    wealthScore = 94;
    wealthVerdict = "Systematic Wealth Engine: You build bulletproof systems that mint money while others gamble.";
    auraRizz = "Sharp Aesthetic Perfectionist: Quietly observing every detail while everyone else misses the plot.";
    toxicRedFlag = "Mental spellcheck on everyone's life. Fixes everyone else while running on 4 hours of sleep.";
    karmicPeakEra = "Major breakthrough through leadership, consulting, or founding an elite venture.";
  } else if (lagnaLower.includes("tula") || lagnaLower.includes("libra")) {
    archetypeTitle = "The High-Fashion Diplomat";
    archetypeTag = "Venus Harmonizer • Elite Network Magnet";
    wealthScore = 95;
    wealthVerdict = "Dealmaker Destiny: Your connections and charm are your unfair financial superpower.";
    auraRizz = "Irresistible Symmetry: Everyone thinks you are flirting with them when you're just existing.";
    toxicRedFlag = "Takes 45 minutes to pick a restaurant. Will agree with someone just to avoid conflict, then vanish.";
    karmicPeakEra = "High-ticket partnerships and brand monetization reach zenith.";
  } else if (lagnaLower.includes("vrishchika") || lagnaLower.includes("scorpio")) {
    archetypeTitle = "The Phoenix Alchemist";
    archetypeTag = "Viparita Raja Yoga • Reborn from Ashes";
    wealthScore = 97;
    wealthVerdict = "Crisis-Proof Wealth: Whenever people count you out, you come back with 10x the money and power.";
    auraRizz = "Dangerous Intensity: Piercing gaze, knows everyone's hidden motives before they speak.";
    toxicRedFlag = "Trust issues that require military-grade clearance to unlock. Secretly testing people's loyalty.";
    karmicPeakEra = "Transformational epoch beginning: Old chapters burning down, empire rising.";
  } else if (lagnaLower.includes("dhanu") || lagnaLower.includes("sagittarius")) {
    archetypeTitle = "The Visionary Maverick";
    archetypeTag = "Guru Grace • Boundless Expansion";
    wealthScore = 95;
    wealthVerdict = "Global Wealth Karma: Fortunate in big bets. Foreign ventures and large-scale expansion favour you.";
    auraRizz = "Radiant Free-Spirit: Funniest person in the room with sudden drops of profound philosophical wisdom.";
    toxicRedFlag = "Allergic to micromanagement. Will book a one-way flight rather than deal with domestic drama.";
    karmicPeakEra = "Expansion period: Massive horizon expansion, intellectual patents, and global reach.";
  } else if (lagnaLower.includes("makara") || lagnaLower.includes("capricorn")) {
    archetypeTitle = "The Dynasty Founder";
    archetypeTag = "Shani Tenacity • Generational Wealth";
    wealthScore = 97;
    wealthVerdict = "Unbreakable Compounder: Starts slow, ends up owning the entire chessboard. Built to last 100 years.";
    auraRizz = "Grounded Titan: Zero show-off, yet exudes immense power, competence, and reliability.";
    toxicRedFlag = "Considers rest a moral failure. Will work through a fever and call it a 'productive day'.";
    karmicPeakEra = "Age 28+ opens the gates to generational wealth, prestige, and executive control.";
  } else if (lagnaLower.includes("kumbha") || lagnaLower.includes("aquarius")) {
    archetypeTitle = "The Future Architect";
    archetypeTag = "Rebel Genius • 100-Years Ahead";
    wealthScore = 94;
    wealthVerdict = "Disruptive Innovator: You spot tech and cultural trends 3 years before they become mainstream.";
    auraRizz = "Cool Alien Energy: Detached, effortlessly cool, impossible to put in any conventional box.";
    toxicRedFlag = "Ghost mode champion. Needs 4 business days of total solitude to recover from social battery drain.";
    karmicPeakEra = "Your most unconventional ideas turn into your biggest financial windfalls.";
  } else if (lagnaLower.includes("meena") || lagnaLower.includes("pisces")) {
    archetypeTitle = "The Cosmic Alchemist";
    archetypeTag = "Mystic Visionary • Boundless Imagination";
    wealthScore = 93;
    wealthVerdict = "Creative Genius Fortune: Wealth flows when you trust your artistic vision and spiritual calling.";
    auraRizz = "Ethereal Dreamer Aura: Warm, poetic, leaves a lingering impression wherever you wander.";
    toxicRedFlag = "Lives in daydreams 60% of the day. Forgives people 8 times before realizing they are toxic.";
    karmicPeakEra = "Creative and spiritual peak aligning with unprecedented prosperity.";
  }

  return {
    userName: kundli.name || "Seeker",
    lagnaSign: lagna,
    moonSign: moon,
    avatar,
    archetypeTitle,
    archetypeTag,
    wealthScore,
    wealthVerdict,
    auraRizz,
    toxicRedFlag,
    karmicPeakEra,
  };
}

/**
 * Derives 5 viral Gen-Z Couple Vibe pointers from Gun Milan compatibility
 */
export function generateCoupleVibeCheck(
  result: GunMilanResult,
  boyAvatarId?: string,
  girlAvatarId?: string
): CoupleVibeCheckData {
  const boyAvatar = getAvatarById(boyAvatarId || "cosmic-maverick");
  const girlAvatar = getAvatarById(girlAvatarId || "star-empress");
  const score = result.totalScore;

  let cosmicVerdict = "Soulmate Energy (Top 2% Matches in Vedic Shastra)";
  let verdictSubtitle = "Made in the stars. Classical Parashari alignments confirm profound karmic resonance.";
  let chemistryScore = 96;
  let chemistryInsight = "Electric Yoni Harmony: Non-stop playful banter, zero awkward silences, magnetic physical draw.";
  let wealthMultiplier = "Power Couple Alert: Together, your joint wealth karma triples. Financial compounding is unlocked.";
  let silentTreatmentRoast = "Both possess strong royal pride: 15 minutes of dramatic silence before one sends an Instagram reel to break the ice.";
  let karmicGreenFlag = "Dev Gana & Graha Maitri: Zero betrayal energy. Pure mutual loyalty and shared long-term life vision.";
  let weddingProbability = 98.6;

  if (score >= 28) {
    cosmicVerdict = "Soulmate Energy (Top 2% Vedic Match)";
    verdictSubtitle = "Rab Ne Bana Di Jodi. Astrological alignments show a rare once-in-a-lifetime karmic bond.";
    chemistryScore = 98;
    chemistryInsight = "Electric Yoni Koota: Flirty energy never dies down. You tease each other like high-school sweethearts.";
    wealthMultiplier = "Dhana Multiplier: Together, money stays and multiplies 3x faster than individually.";
    silentTreatmentRoast = "Ego clashes last exactly until one person gets hungry. Food & memes solve 100% of fights.";
    karmicGreenFlag = "Highest Spiritual Harmony: You elevate each other's career, mental peace, and social standing.";
    weddingProbability = 99.2;
  } else if (score >= 20) {
    cosmicVerdict = "Dynamic Power Couple (High Chemistry)";
    verdictSubtitle = "Opposites Attract with High Passion. Strong foundation with healthy spicy debates.";
    chemistryScore = 92;
    chemistryInsight = "Magnetic Tension: Different vibes that complement each other like fire and night skies.";
    wealthMultiplier = "Solid Prosperity: One partner creates grand visions, the other executes grounded financial systems.";
    silentTreatmentRoast = "Whoever gets stubborn first has to buy dinner. The stubbornness is real but so is the devotion.";
    karmicGreenFlag = "Emotional Anchoring: When the world outside gets overwhelming, this partnership is a safe haven.";
    weddingProbability = 91.5;
  } else {
    cosmicVerdict = "High-Intensity Karmic Bond (Spicy & Growth-Oriented)";
    verdictSubtitle = "Intense Passion with Growth Lessons. Shastric remedies smooth out the edge.";
    chemistryScore = 88;
    chemistryInsight = "Addictive Chemistry: You can't stand being apart, even when you argue about trivial stuff.";
    wealthMultiplier = "Ambitious Duo: High financial potential once you establish clear communication boundaries.";
    silentTreatmentRoast = "Drama levels: Bollywood blockbuster. Both secretly wait for the other to text first.";
    karmicGreenFlag = "Deep Karmic Teaching: This relationship forces both souls to level up maturity and patience.";
    weddingProbability = 82.4;
  }

  return {
    boyName: result.boyDetails.name || "Groom",
    girlName: result.girlDetails.name || "Bride",
    boyAvatar,
    girlAvatar,
    totalScore: score,
    maxScore: 36,
    cosmicVerdict,
    verdictSubtitle,
    chemistryScore,
    chemistryInsight,
    wealthMultiplier,
    silentTreatmentRoast,
    karmicGreenFlag,
    weddingProbability,
  };
}
