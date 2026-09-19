import type { GunMilanResult, GunaKoota } from "../../types";
import {
  calculateJulianDay,
  calculateLahiriAyanamsha,
  calculatePlanetaryPositions,
  calculateSiderealLagna,
  mapLongitudeToJyotish,
  normalizeDegrees,
  evaluateManglikDosha,
} from "./calculationEngine";

// ============================================================
// CANONICAL VEDIC CONSTANTS (Gun Milan)
// ============================================================

const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha",
  "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
];

const RASHIS = [
  "Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya",
  "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena"
];

// Rashi Lords
const RASHI_LORDS: Record<string, string> = {
  Mesha: "Mars", Vrishabha: "Venus", Mithuna: "Mercury", Karka: "Moon",
  Simha: "Sun", Kanya: "Mercury", Tula: "Venus", Vrishchika: "Mars",
  Dhanu: "Jupiter", Makara: "Saturn", Kumbha: "Saturn", Meena: "Jupiter"
};

// Varna per sign (4=Brahmin, 3=Kshatriya, 2=Vaishya, 1=Shudra)
const VARNA_MAP: Record<string, number> = {
  Karka: 4, Vrishchika: 4, Meena: 4,   // Brahmin
  Mesha: 3, Simha: 3, Dhanu: 3,         // Kshatriya
  Vrishabha: 2, Kanya: 2, Makara: 2,   // Vaishya
  Mithuna: 1, Tula: 1, Kumbha: 1       // Shudra
};

// Gana per Nakshatra (Deva, Manushya, Rakshasa)
const GANA_MAP: Record<string, "Deva" | "Manushya" | "Rakshasa"> = {
  Ashwini: "Deva", Mrigashira: "Deva", Punarvasu: "Deva", Pushya: "Deva",
  Hasta: "Deva", Swati: "Deva", Anuradha: "Deva", Shravana: "Deva", Revati: "Deva",

  Bharani: "Manushya", Rohini: "Manushya", Ardra: "Manushya",
  "Purva Phalguni": "Manushya", "Uttara Phalguni": "Manushya", "Purva Ashadha": "Manushya",
  "Uttara Ashadha": "Manushya", "Purva Bhadrapada": "Manushya", "Uttara Bhadrapada": "Manushya",

  Krittika: "Rakshasa", Ashlesha: "Rakshasa", Magha: "Rakshasa",
  Chitra: "Rakshasa", Vishakha: "Rakshasa", Jyeshtha: "Rakshasa",
  Mula: "Rakshasa", Dhanishta: "Rakshasa", Shatabhisha: "Rakshasa"
};

// Nadi per Nakshatra (Adi=1, Madhya=2, Antya=3)
const NADI_SEQUENCE: (1 | 2 | 3)[] = [
  1, 2, 3, 3, 2, 1, 1, 2, 3,
  3, 2, 1, 1, 2, 3, 3, 2, 1,
  1, 2, 3, 3, 2, 1, 1, 2, 3
];

const NADI_NAMES: Record<number, string> = {
  1: "Adi (Vata)",
  2: "Madhya (Pitta)",
  3: "Antya (Kapha)"
};

// Yoni Animals per Nakshatra
const YONI_MAP: Record<string, string> = {
  Ashwini: "Horse", Shatabhisha: "Horse",
  Bharani: "Elephant", Revati: "Elephant",
  Krittika: "Sheep", Pushya: "Sheep",
  Rohini: "Serpent", Mrigashira: "Serpent",
  Ardra: "Dog", Mula: "Dog",
  Punarvasu: "Cat", Ashlesha: "Cat",
  Magha: "Rat", "Purva Phalguni": "Rat",
  "Uttara Phalguni": "Cow", "Uttara Bhadrapada": "Cow",
  Hasta: "Buffalo", Swati: "Buffalo",
  Chitra: "Tiger", Vishakha: "Tiger",
  Anuradha: "Hare", Jyeshtha: "Hare",
  "Purva Ashadha": "Monkey", Shravana: "Monkey",
  "Uttara Ashadha": "Mongoose",
  Dhanishta: "Lion", "Purva Bhadrapada": "Lion"
};

// Animal Enemy Pairs
const YONI_ENEMIES: Record<string, string> = {
  Horse: "Buffalo", Buffalo: "Horse",
  Elephant: "Lion", Lion: "Elephant",
  Sheep: "Monkey", Monkey: "Sheep",
  Serpent: "Mongoose", Mongoose: "Serpent",
  Dog: "Hare", Hare: "Dog",
  Cat: "Rat", Rat: "Cat",
  Cow: "Tiger", Tiger: "Cow"
};

// ============================================================
// REAL ASTRONOMICAL MOON POSITION DERIVATION
// ============================================================

/**
 * Computes actual Moon nakshatra, rashi, pada & Mars house for a given DOB.
 * Uses the same Lahiri sidereal engine as the main Kundli calculator.
 * Default birth time = noon (12:00 IST) when not provided for matching.
 */
function computeAstroDetailsForDate(
  dobStr: string,
  tobStr?: string
): {
  nakshatraIdx: number;
  nakshatra: string;
  rashiIdx: number;
  rashi: string;
  pada: number;
  marsHouse: number; // 1-12 from Lagna (whole-sign)
  isManglik: boolean;
} {
  const parts = dobStr.split("-");
  const year = parseInt(parts[0] || "2000", 10);
  const month = parseInt(parts[1] || "6", 10);
  const day = parseInt(parts[2] || "15", 10);

  // Parse time — default noon IST
  let hour = 12;
  let minute = 0;
  if (tobStr) {
    const clean = tobStr.trim().toLowerCase();
    const isPM = clean.includes("pm");
    const isAM = clean.includes("am");
    const nums = clean.replace(/[^0-9:]/g, "").split(":");
    hour = parseInt(nums[0] || "12", 10);
    minute = parseInt(nums[1] || "0", 10);
    if (isPM && hour < 12) hour += 12;
    if (isAM && hour === 12) hour = 0;
  }

  // Convert IST → UTC (IST = UTC+5:30)
  let utcHour = hour - 5;
  let utcMinute = minute - 30;
  let utcDay = day;
  let utcMonth = month;
  let utcYear = year;
  if (utcMinute < 0) { utcMinute += 60; utcHour -= 1; }
  if (utcHour < 0) {
    utcHour += 24;
    utcDay -= 1;
    if (utcDay < 1) {
      utcMonth -= 1;
      if (utcMonth < 1) { utcMonth = 12; utcYear -= 1; }
      utcDay = new Date(utcYear, utcMonth, 0).getDate();
    }
  }

  // Julian Day + Ayanamsha
  const jd = calculateJulianDay(utcYear, utcMonth, utcDay, utcHour, utcMinute, 0);
  const ayanamsa = calculateLahiriAyanamsha(jd);

  // Planetary positions (sidereal)
  const planets = calculatePlanetaryPositions(jd, ayanamsa);
  const moonSidereal = normalizeDegrees(planets["Moon"].sidereal);

  // Map Moon to Nakshatra / Rashi / Pada
  const moonJyotish = mapLongitudeToJyotish(moonSidereal);

  // Compute Lagna for Mars house placement (Delhi coords as fallback)
  const lagnaResult = calculateSiderealLagna(jd, 28.6139, 77.2090, ayanamsa);
  const lagnaJyotish = mapLongitudeToJyotish(lagnaResult.siderealLagna);

  // Mars house (whole-sign from Lagna)
  const marsSidereal = normalizeDegrees(planets["Mars"].sidereal);
  const marsJyotish = mapLongitudeToJyotish(marsSidereal);
  const marsHouse = ((marsJyotish.rashiIndex - lagnaJyotish.rashiIndex + 12) % 12) + 1;

  const dummyLagnaObj = {
    tropicalLongitude: lagnaResult.tropicalLagna,
    siderealLongitude: lagnaResult.siderealLagna,
    rashiIndex: lagnaJyotish.rashiIndex,
    rashi: lagnaJyotish.rashi,
    rashiLord: lagnaJyotish.rashiLord,
    degreeInSign: lagnaJyotish.degInRashi,
    formattedDegree: "",
    nakshatraIndex: lagnaJyotish.nakshatraIndex,
    nakshatra: lagnaJyotish.nakshatra,
    pada: lagnaJyotish.pada,
    nakshatraLord: lagnaJyotish.nakshatraLord,
    element: "Air" as const,
    provenance: {} as any,
  };

  const planetNames = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"] as const;
  const dummyPlanets = planetNames.map((pName) => {
    const pSid = normalizeDegrees(planets[pName].sidereal);
    const pJyo = mapLongitudeToJyotish(pSid);
    const pHouse = ((pJyo.rashiIndex - lagnaJyotish.rashiIndex + 12) % 12) + 1;
    return {
      name: pName,
      vedicName: pName as any,
      tropicalLongitude: planets[pName].tropical,
      siderealLongitude: pSid,
      rashiIndex: pJyo.rashiIndex,
      rashi: pJyo.rashi,
      rashiLord: pJyo.rashiLord,
      degreeInSign: pJyo.degInRashi,
      formattedDegree: "",
      nakshatraIndex: pJyo.nakshatraIndex,
      nakshatra: pJyo.nakshatra,
      pada: pJyo.pada,
      nakshatraLord: pJyo.nakshatraLord,
      house: pHouse,
      isRetrograde: planets[pName].isRetro,
      dignity: "Neutral" as any,
      drishtiHouses: [],
      provenance: {} as any,
    };
  });

  const marsObj = dummyPlanets.find((p) => p.name === "Mars")!;
  const manglikEval = evaluateManglikDosha(marsObj, dummyLagnaObj, dummyPlanets);
  const isManglik = manglikEval.isManglik;

  return {
    nakshatraIdx: moonJyotish.nakshatraIndex,
    nakshatra: NAKSHATRAS[moonJyotish.nakshatraIndex],
    rashiIdx: moonJyotish.rashiIndex,
    rashi: RASHIS[moonJyotish.rashiIndex],
    pada: moonJyotish.pada,
    marsHouse,
    isManglik,
  };
}

// ============================================================
// CANONICAL 36 GUNA ASHTA KOOTA ENGINE
// ============================================================

/**
 * Calculates Canonical 36 Guna Ashta Koota Compatibility
 * using real astronomical Moon positions (Lahiri sidereal).
 */
export function calculateGunMilan(
  boy: { name: string; dob: string; tob?: string; pob?: string },
  girl: { name: string; dob: string; tob?: string; pob?: string }
): GunMilanResult {
  // ── Real astronomical derivation ───────────────────────────
  const boyDetails = computeAstroDetailsForDate(boy.dob, boy.tob);
  const girlDetails = computeAstroDetailsForDate(girl.dob, girl.tob);

  const boyNakshatraIdx = boyDetails.nakshatraIdx;
  const girlNakshatraIdx = girlDetails.nakshatraIdx;
  const boyNakshatra = boyDetails.nakshatra;
  const girlNakshatra = girlDetails.nakshatra;
  const boyRashiIdx = boyDetails.rashiIdx;
  const girlRashiIdx = girlDetails.rashiIdx;
  const boyRashi = boyDetails.rashi;
  const girlRashi = girlDetails.rashi;
  const boyPada = boyDetails.pada;
  const girlPada = girlDetails.pada;

  // ── 1. VARNA (1 Point) ─────────────────────────────────────
  const boyVarna = VARNA_MAP[boyRashi] || 2;
  const girlVarna = VARNA_MAP[girlRashi] || 2;
  const varnaPoints = boyVarna >= girlVarna ? 1 : 0;

  // ── 2. VASHYA (2 Points) ──────────────────────────────────
  // Same rashi = 2, mutual vashya pairs get 1, else 0
  const VASHYA_PAIRS: [string, string][] = [
    ["Mesha", "Simha"], ["Mesha", "Vrishchika"],
    ["Vrishabha", "Karka"], ["Vrishabha", "Tula"],
    ["Mithuna", "Kanya"],
    ["Karka", "Vrishchika"],
    ["Simha", "Dhanu"],
    ["Kanya", "Meena"], ["Kanya", "Mithuna"],
    ["Tula", "Makara"], ["Tula", "Vrishabha"],
    ["Vrishchika", "Mesha"], ["Vrishchika", "Karka"],
    ["Dhanu", "Meena"],
    ["Makara", "Mesha"],
    ["Kumbha", "Mesha"],
    ["Meena", "Makara"],
  ];
  let vashyaPoints = 0;
  if (boyRashi === girlRashi) {
    vashyaPoints = 2;
  } else if (VASHYA_PAIRS.some(([a, b]) => (a === boyRashi && b === girlRashi) || (a === girlRashi && b === boyRashi))) {
    vashyaPoints = 1;
  }

  // ── 3. TARA (3 Points) ────────────────────────────────────
  // Count from girl's nakshatra to boy's (mod 9), then reverse
  const taraDistGirlToBoy = ((boyNakshatraIdx - girlNakshatraIdx + 27) % 9) + 1; // 1-indexed
  const taraDistBoyToGirl = ((girlNakshatraIdx - boyNakshatraIdx + 27) % 9) + 1;
  // Inauspicious taras: 3 (Vipat), 5 (Pratyak), 7 (Naidhana)
  const badTaras = [3, 5, 7];
  const tara1Good = !badTaras.includes(taraDistGirlToBoy);
  const tara2Good = !badTaras.includes(taraDistBoyToGirl);
  let taraPoints = 0;
  if (tara1Good && tara2Good) taraPoints = 3;
  else if (tara1Good || tara2Good) taraPoints = 1.5;

  // ── 4. YONI (4 Points) ────────────────────────────────────
  const boyYoni = YONI_MAP[boyNakshatra] || "Cow";
  const girlYoni = YONI_MAP[girlNakshatra] || "Cow";
  let yoniPoints = 2;
  if (boyYoni === girlYoni) {
    yoniPoints = 4;
  } else if (YONI_ENEMIES[boyYoni] === girlYoni || YONI_ENEMIES[girlYoni] === boyYoni) {
    yoniPoints = 0;
  } else {
    yoniPoints = 3;
  }

  // ── 5. GRAHA MAITRI (5 Points) ────────────────────────────
  // Planetary friendship table (classical Parashari)
  const FRIENDS: Record<string, string[]> = {
    Sun:     ["Moon", "Mars", "Jupiter"],
    Moon:    ["Sun", "Mercury"],
    Mars:    ["Sun", "Moon", "Jupiter"],
    Mercury: ["Sun", "Venus"],
    Jupiter: ["Sun", "Moon", "Mars"],
    Venus:   ["Mercury", "Saturn"],
    Saturn:  ["Mercury", "Venus"],
  };
  const ENEMIES: Record<string, string[]> = {
    Sun:     ["Venus", "Saturn"],
    Moon:    ["Saturn", "Rahu"],
    Mars:    ["Mercury"],
    Mercury: ["Moon"],
    Jupiter: ["Mercury", "Venus"],
    Venus:   ["Sun", "Moon"],
    Saturn:  ["Sun", "Moon", "Mars"],
  };
  const boyLord = RASHI_LORDS[boyRashi] || "Mars";
  const girlLord = RASHI_LORDS[girlRashi] || "Venus";
  let grahaMaitriPoints = 3;
  if (boyLord === girlLord) {
    grahaMaitriPoints = 5;
  } else {
    const boyFriendsGirl = FRIENDS[boyLord]?.includes(girlLord);
    const girlFriendsBoy = FRIENDS[girlLord]?.includes(boyLord);
    const boyEnemyGirl = ENEMIES[boyLord]?.includes(girlLord);
    const girlEnemyBoy = ENEMIES[girlLord]?.includes(boyLord);

    if (boyFriendsGirl && girlFriendsBoy) grahaMaitriPoints = 5;
    else if (boyFriendsGirl || girlFriendsBoy) grahaMaitriPoints = 4;
    else if (boyEnemyGirl && girlEnemyBoy) grahaMaitriPoints = 1;
    else if (boyEnemyGirl || girlEnemyBoy) grahaMaitriPoints = 2;
    else grahaMaitriPoints = 3; // neutral
  }

  // ── 6. GANA (6 Points) ────────────────────────────────────
  const boyGana = GANA_MAP[boyNakshatra] || "Deva";
  const girlGana = GANA_MAP[girlNakshatra] || "Deva";
  let ganaPoints = 0;
  if (boyGana === girlGana) {
    ganaPoints = 6;
  } else if (
    (boyGana === "Deva" && girlGana === "Manushya") ||
    (boyGana === "Manushya" && girlGana === "Deva")
  ) {
    ganaPoints = 5;
  } else if (
    (boyGana === "Deva" && girlGana === "Rakshasa") ||
    (boyGana === "Rakshasa" && girlGana === "Deva")
  ) {
    ganaPoints = 1;
  } else if (
    (boyGana === "Manushya" && girlGana === "Rakshasa") ||
    (boyGana === "Rakshasa" && girlGana === "Manushya")
  ) {
    ganaPoints = 3;
  }

  // ── 7. BHAKOOT (7 Points) ─────────────────────────────────
  // Inauspicious pairs (Shadashtak 6/8, Dwirdwadash 2/12, Navapancham 5/9)
  const diff = ((boyRashiIdx - girlRashiIdx + 12) % 12) + 1; // 1-12
  const reverseDiff = ((girlRashiIdx - boyRashiIdx + 12) % 12) + 1;
  const badPairs = [
    [6, 8], [8, 6],   // Shadashtak
    [2, 12], [12, 2], // Dwirdwadash
    [5, 9], [9, 5],   // Navapancham (controversial but included classically)
  ];
  const isBhakootDosha = badPairs.some(([a, b]) => diff === a && reverseDiff === b);
  const bhakootPoints = isBhakootDosha ? 0 : 7;

  // ── 8. NADI (8 Points) ────────────────────────────────────
  const boyNadiCode = NADI_SEQUENCE[boyNakshatraIdx] || 1;
  const girlNadiCode = NADI_SEQUENCE[girlNakshatraIdx] || 2;
  let nadiPoints = 8;
  if (boyNadiCode === girlNadiCode) {
    // Nadi Dosha is cancelled if same nakshatra but different pada
    if (boyNakshatra === girlNakshatra && boyPada !== girlPada) {
      nadiPoints = 8; // cancelled
    } else {
      nadiPoints = 0; // Nadi Dosha
    }
  }

  // ── Assemble Kootas ────────────────────────────────────────
  const kootas: GunaKoota[] = [
    {
      name: "Varna",
      maxPoints: 1,
      obtainedPoints: varnaPoints,
      description: `Boy: ${boyRashi} Varna (${boyVarna}), Girl: ${girlRashi} Varna (${girlVarna})`,
      meaning: "Spiritual compatibility, shared moral outlook, and mental maturity.",
      isFavorable: varnaPoints === 1,
    },
    {
      name: "Vashya",
      maxPoints: 2,
      obtainedPoints: vashyaPoints,
      description: `${boyRashi} and ${girlRashi} interaction`,
      meaning: "Mutual affection, magnetic pull, and equality in relationship leadership.",
      isFavorable: vashyaPoints >= 1,
    },
    {
      name: "Tara",
      maxPoints: 3,
      obtainedPoints: taraPoints,
      description: `${boyNakshatra} to ${girlNakshatra} destiny rhythm`,
      meaning: "Health, longevity, destiny alignment, and shared life milestones.",
      isFavorable: taraPoints >= 2,
    },
    {
      name: "Yoni",
      maxPoints: 4,
      obtainedPoints: yoniPoints,
      description: `${boyYoni} (${boyNakshatra}) & ${girlYoni} (${girlNakshatra})`,
      meaning: "Physical affection, instinctual chemistry, and biological harmony.",
      isFavorable: yoniPoints >= 3,
    },
    {
      name: "Graha Maitri",
      maxPoints: 5,
      obtainedPoints: grahaMaitriPoints,
      description: `${boyLord} (Boy's Rashi Lord) & ${girlLord} (Girl's Rashi Lord)`,
      meaning: "Intellectual friendship, communication comfort, and emotional resonance.",
      isFavorable: grahaMaitriPoints >= 3,
    },
    {
      name: "Gana",
      maxPoints: 6,
      obtainedPoints: ganaPoints,
      description: `Boy: ${boyGana}, Girl: ${girlGana}`,
      meaning: "Temperament, social behavior, and day-to-day lifestyle sync.",
      isFavorable: ganaPoints >= 4,
    },
    {
      name: "Bhakoot",
      maxPoints: 7,
      obtainedPoints: bhakootPoints,
      description: `${boyRashi} (pos ${diff}) — ${girlRashi} (pos ${reverseDiff})`,
      meaning: "Family prosperity, children, emotional peace, and wealth accumulation.",
      isFavorable: bhakootPoints === 7,
    },
    {
      name: "Nadi",
      maxPoints: 8,
      obtainedPoints: nadiPoints,
      description: `Boy: ${NADI_NAMES[boyNadiCode]} & Girl: ${NADI_NAMES[girlNadiCode]}`,
      meaning: "Genetic health, physiological vitality, and hereditary lineage.",
      isFavorable: nadiPoints === 8,
    },
  ];

  const totalScore = kootas.reduce((acc, k) => acc + k.obtainedPoints, 0);

  let recommendation: "Excellent Match" | "Good Match" | "Average Match" | "Challenging Match" = "Average Match";
  if (totalScore >= 28) recommendation = "Excellent Match";
  else if (totalScore >= 18) recommendation = "Good Match";
  else if (totalScore >= 12) recommendation = "Average Match";
  else recommendation = "Challenging Match";

  // ── Manglik Analysis (using real Mars house from chart) ────
  const boyManglik = boyDetails.isManglik;
  const girlManglik = girlDetails.isManglik;
  const isCompatible = (boyManglik && girlManglik) || (!boyManglik && !girlManglik) || totalScore >= 24;

  const remedies: string[] = [];
  if (nadiPoints === 0) {
    remedies.push("Mahamrityunjaya Japa (108 repetitions daily) to balance Nadi constitution.");
    remedies.push("Gold donation or feeding cows on Shukla Paksha Ekadashi.");
  }
  if (bhakootPoints === 0) {
    remedies.push("Chant Vishnu Sahasranama together every Thursday.");
  }
  if ((boyManglik && !girlManglik) || (!boyManglik && girlManglik)) {
    remedies.push("Kumbh Vivah or Hanuman Chalisa recitation to pacify single-sided Mangal influence.");
  }

  return {
    boyDetails: {
      name: boy.name,
      moonSign: boyRashi,
      nakshatra: boyNakshatra,
      pada: boyPada,
    },
    girlDetails: {
      name: girl.name,
      moonSign: girlRashi,
      nakshatra: girlNakshatra,
      pada: girlPada,
    },
    totalScore,
    maxScore: 36,
    recommendation,
    summary: `${boy.name} (${boyRashi}, ${boyNakshatra} Nakshatra) and ${girl.name} (${girlRashi}, ${girlNakshatra} Nakshatra) scored ${totalScore} out of 36 Gunas. ${
      totalScore >= 18
        ? "This marriage is astrologically favorable with strong psychological and familial foundation."
        : "Certain classical remedies are advised to neutralize energetic imbalances."
    }`,
    kootas,
    manglikAnalysis: {
      boyManglik,
      girlManglik,
      isCompatible,
      remedies,
      explanation:
        boyManglik && girlManglik
          ? "Both partners are Manglik — mutual Mars energies cancel out, creating strong vitality and willpower."
          : !boyManglik && !girlManglik
          ? "Neither partner carries Mangal Dosha — domestic harmony is naturally supported."
          : "One partner carries Mangal Dosha; classical remedies pacify Mars and nurture understanding.",
    },
    classicalVerse: {
      text: "अष्टकूटं विचार्यैव विवाहो विहितो बुधैः। वर्णादि गुणबाहुल्ये सुखं सन्तानवर्धनम्॥",
      source: "Brihat Parashara Hora Shastra, Vivaha Patala",
    },
  };
}
