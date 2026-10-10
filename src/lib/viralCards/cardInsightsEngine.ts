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
  mode: "vivah" | "crush" | "bff";
  boyName: string;
  girlName: string;
  boyAvatar: CosmicAvatar;
  girlAvatar: CosmicAvatar;
  boyPhotoUrl?: string | null;
  girlPhotoUrl?: string | null;
  totalScore: number;
  maxScore: 36;
  cosmicVerdict: string;
  verdictSubtitle: string;
  chemistryScore: number;
  chemistryTitle: string;
  chemistryInsight: string;
  wealthMultiplierTitle: string;
  wealthMultiplier: string;
  silentTreatmentTitle: string;
  silentTreatmentRoast: string;
  karmicGreenFlagTitle: string;
  karmicGreenFlag: string;
  weddingProbabilityTitle: string;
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
  girlAvatarId?: string,
  mode: "vivah" | "crush" | "bff" = "vivah",
  boyPhotoUrl?: string | null,
  girlPhotoUrl?: string | null
): CoupleVibeCheckData {
  const boyAvatar = getAvatarById(boyAvatarId || "cosmic-maverick");
  const girlAvatar = getAvatarById(girlAvatarId || "star-empress");
  const score = result.totalScore;

  let cosmicVerdict = "Soulmate Energy (Top 2% Matches in Vedic Shastra)";
  let verdictSubtitle = "Made in the stars. Classical Parashari alignments confirm profound karmic resonance.";
  let chemistryScore = 96;
  let chemistryTitle = "🔥 1. Passion & Chemistry";
  let chemistryInsight = "Electric Yoni Harmony: Non-stop playful banter, zero awkward silences, magnetic physical draw.";
  let wealthMultiplierTitle = "💸 2. Joint Wealth Multiplier";
  let wealthMultiplier = "Power Couple Alert: Together, your joint wealth karma triples. Financial compounding is unlocked.";
  let silentTreatmentTitle = "🚩 3. Who Breaks the Silent Treatment?";
  let silentTreatmentRoast = "Both possess strong royal pride: 15 minutes of dramatic silence before one sends an Instagram reel to break the ice.";
  let karmicGreenFlagTitle = "🧘 4. Karmic Green Flag";
  let karmicGreenFlag = "Dev Gana & Graha Maitri: Zero betrayal energy. Pure mutual loyalty and shared long-term life vision.";
  let weddingProbabilityTitle = "💍 5. Wedding Probability";
  let weddingProbability = 98.6;

  if (mode === "crush") {
    chemistryTitle = "🔥 1. Butterflies & Flirt Radar";
    wealthMultiplierTitle = "✨ 2. Situationship vs Soulmate";
    silentTreatmentTitle = "📱 3. Who Sends The First Text?";
    karmicGreenFlagTitle = "🟢 4. Secret Cosmic Green Flag";
    weddingProbabilityTitle = "💖 5. Dating-to-Soulmate Odds";

    if (score >= 28) {
      cosmicVerdict = "Instant Soulmate Attraction (Top 2% Match)";
      verdictSubtitle = "Cosmic magnet at full pull. The universe definitely did not make you two cross paths by accident.";
      chemistryScore = 99;
      chemistryInsight = "Electric Butterflies: Zero awkward silences. 4-hour late-night calls will feel like 10 minutes.";
      wealthMultiplier = "Soulmate Bound: Skip the situationship games; astrological placements favor serious mutual devotion.";
      silentTreatmentRoast = "Both refresh each other's story within 60 seconds. One accidental emoji reaction will spark a whole saga.";
      karmicGreenFlag = "Pure Authenticity: You can be your raw, weirdest self without the fear of being judged.";
      weddingProbability = 98.4;
    } else if (score >= 20) {
      cosmicVerdict = "Dangerously Spicy Chemistry";
      verdictSubtitle = "High magnetic tension. Flirty banter keeps both minds constantly guessing.";
      chemistryScore = 93;
      chemistryInsight = "Addictive Banter: Playful teasing and constant eye contact. Neither person wants to show vulnerability first.";
      wealthMultiplier = "Magnetic Potential: High spark with exciting unpredictability. Clear intentions turn this into gold.";
      silentTreatmentRoast = "Intense ego battle: Both typing... then deleting for 10 minutes straight. Stalking from burner accounts.";
      karmicGreenFlag = "Protective Instinct: Secretly fiercely defensive of each other even before making things official.";
      weddingProbability = 89.2;
    } else {
      cosmicVerdict = "High-Drama Magnetic Attraction";
      verdictSubtitle = "Opposites collide with intense sparks. Emotional rollercoaster with high passion.";
      chemistryScore = 87;
      chemistryInsight = "Unpredictable Voltage: Can argue over Spotify playlists for an hour then laugh it off over late-night chai.";
      wealthMultiplier = "Spicy Dynamic: Intense chemistry that demands patience and emotional maturity to stabilize.";
      silentTreatmentRoast = "Left on delivered for 4 hours just for the plot. Neither wants to admit they checked the chat 20 times.";
      karmicGreenFlag = "Mirror Growth: Forces both souls to mature and stop playing hard-to-get games.";
      weddingProbability = 81.6;
    }
  } else if (mode === "bff") {
    chemistryTitle = "⚡ 1. Chaos & Banter Quotient";
    wealthMultiplierTitle = "🏎️ 2. Crime Partner Multiplier";
    silentTreatmentTitle = "🍕 3. How Fights Get Resolved";
    karmicGreenFlagTitle = "🛡️ 4. Ride-or-Die Loyalty";
    weddingProbabilityTitle = "🏆 5. 3 AM Bail-Out Reliability";

    if (score >= 28) {
      cosmicVerdict = "Immortal Ride-or-Die Duo";
      verdictSubtitle = "Cosmic twin souls. Together your chaotic energy can conquer the world or get banned from a cafe.";
      chemistryScore = 99;
      chemistryInsight = "Telepathic Connection: You look across the room, make eye contact, and instantly burst out laughing.";
      wealthMultiplier = "Unstoppable Force: Start a business or plan a trip together; joint luck multiplies 4x.";
      silentTreatmentRoast = "Send an absurd reel without context after 15 minutes of silence. Fight officially erased from history.";
      karmicGreenFlag = "Ironclad Loyalty: Will defend you with pure rage even when you made questionable life choices.";
      weddingProbability = 99.8; // friendship reliability
    } else if (score >= 20) {
      cosmicVerdict = "Dynamic Partners in Crime";
      verdictSubtitle = "Chaotic synergy with unmatched comedy. One has bad ideas, the other brings the camera.";
      chemistryScore = 94;
      chemistryInsight = "High-Voltage Banter: Constant roasting with zero feelings hurt. 100% unfiltered realness.";
      wealthMultiplier = "Complementary Chaos: One spends recklessly, the other calculates the splitwise tab down to the rupee.";
      silentTreatmentRoast = "Order swiggy to their doorstep or threaten to leak 2018 middle school photos. Immediate truce.";
      karmicGreenFlag = "Safe Haven: You can vent for 2 hours straight and they will listen without judging.";
      weddingProbability = 92.4;
    } else {
      cosmicVerdict = "Spicy Frenemies With Deep Bond";
      verdictSubtitle = "Frequent debates but undeniable loyalty when real trouble strikes.";
      chemistryScore = 86;
      chemistryInsight = "Opposite Personalities: Total clashing tastes in movies & music, yet an unbreakable weird bond.";
      wealthMultiplier = "Balanced Reality Check: Call each other out on bad decisions with zero corporate sugarcoating.";
      silentTreatmentRoast = "Dramatic silence until someone needs advice on their dating life. Truce instantly formed.";
      karmicGreenFlag = "Crisis Reliability: Might not text back for 3 days, but will show up in 15 minutes if you are in trouble.";
      weddingProbability = 85.0;
    }
  } else {
    // Vivah mode (standard)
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
  }

  const rawBoy = (result.boyDetails.name || "").trim();
  const rawGirl = (result.girlDetails.name || "").trim();

  const isDefaultGroom = !rawBoy || rawBoy.toLowerCase().includes("groom") || rawBoy.includes("वर");
  const isDefaultBride = !rawGirl || rawGirl.toLowerCase().includes("bride") || rawGirl.includes("वधू");

  const resolvedBoyName = isDefaultGroom
    ? (mode === "crush" || mode === "bff" ? "You" : "Groom")
    : rawBoy;

  const resolvedGirlName = isDefaultBride
    ? (mode === "crush" ? "Crush" : mode === "bff" ? "Bestie" : "Bride")
    : rawGirl;

  return {
    mode,
    boyName: resolvedBoyName,
    girlName: resolvedGirlName,
    boyAvatar,
    girlAvatar,
    boyPhotoUrl: boyPhotoUrl || null,
    girlPhotoUrl: girlPhotoUrl || null,
    totalScore: score,
    maxScore: 36,
    cosmicVerdict,
    verdictSubtitle,
    chemistryScore,
    chemistryTitle,
    chemistryInsight,
    wealthMultiplierTitle,
    wealthMultiplier,
    silentTreatmentTitle,
    silentTreatmentRoast,
    karmicGreenFlagTitle,
    karmicGreenFlag,
    weddingProbabilityTitle,
    weddingProbability,
  };
}
