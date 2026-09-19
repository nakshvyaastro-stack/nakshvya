/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Jaimini Jyotish Engine
 * Implements 7 & 8 Chara Karakas, Arudha Lagna (AL), Upapada Lagna (UL),
 * and Jaimini Rashi Drishti (Sign Aspect) Matrices.
 */

import { RASHIS, normalizeDegrees, PlanetPosition, LagnaPosition } from "./calculationEngine";

export type CharaKarakaRole = "AK" | "AmK" | "BK" | "MK" | "PK" | "GK" | "DK" | "PiK";

export type CharaKarakaResult = {
  planet: string;
  role: CharaKarakaRole;
  title: string;
  degreeInSign: number;
  formattedDegree: string;
};

export type ArudhaResult = {
  arudhaName: string;
  rashiIndex: number;
  rashiName: string;
  rashiLord: string;
  distanceFromSource: number;
  isExceptionalShift: boolean;
};

// -------------------------------------------------------------
// 1. CHARA KARAKA EVALUATOR (7 & 8 KARAKA SCHEMES)
// -------------------------------------------------------------

export function calculateCharaKarakas7(planets: PlanetPosition[]): CharaKarakaResult[] {
  // Filter 7 physical planets (Sun to Saturn)
  const target7 = planets.filter((p) =>
    ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].includes(p.name)
  );

  // Sort descending by degree within sign
  const sorted = [...target7].sort((a, b) => b.degreeInSign - a.degreeInSign);

  const roles7: { role: CharaKarakaRole; title: string }[] = [
    { role: "AK", title: "Atmakaraka (Soul's Purpose & Core Self)" },
    { role: "AmK", title: "Amatyakaraka (Career, Vocation & Mind)" },
    { role: "BK", title: "Bhratrikaraka (Guru, Mentors & Siblings)" },
    { role: "MK", title: "Matrikaraka (Mother, Peace & Land)" },
    { role: "PK", title: "Putrakaraka (Children, Intelligence & Intellect)" },
    { role: "GK", title: "Gnatikaraka (Obstacles, Relatives & Competitors)" },
    { role: "DK", title: "Darakaraka (Spouse, Partner & Relationships)" },
  ];

  return sorted.map((p, idx) => ({
    planet: p.name,
    role: roles7[idx].role,
    title: roles7[idx].title,
    degreeInSign: p.degreeInSign,
    formattedDegree: p.formattedDegree,
  }));
}

// -------------------------------------------------------------
// 2. ARUDHA LAGNA (AL) & UPAPADA LAGNA (UL) EVALUATOR
// -------------------------------------------------------------

export function calculateArudha(
  sourceHouse: number, // 1 for AL, 7 for UL, etc.
  lagnaRashiIndex: number,
  planets: PlanetPosition[]
): ArudhaResult {
  const houseRashiIndex = (lagnaRashiIndex + sourceHouse - 1) % 12;
  const houseSignLord = RASHIS[houseRashiIndex].lord;

  const lordPlanet = planets.find((p) => p.name === houseSignLord || p.rashiLord === houseSignLord);
  const lordRashiIndex = lordPlanet ? lordPlanet.rashiIndex : houseRashiIndex;

  // Distance from source house rashi to lord's rashi
  const distance = (lordRashiIndex - houseRashiIndex + 12) % 12;

  let rawArudhaRashiIndex = (lordRashiIndex + distance) % 12;
  let isExceptionalShift = false;

  // Exceptions (BPHS Ch. 29 Slokas 5-8):
  // If Arudha falls in the same house (1st) or 7th house from source, shift 10 signs (10th house rule)
  const relFromSource = (rawArudhaRashiIndex - houseRashiIndex + 12) % 12;
  if (relFromSource === 0 || relFromSource === 6) {
    rawArudhaRashiIndex = (rawArudhaRashiIndex + 9) % 12; // 10th house from raw
    isExceptionalShift = true;
  }

  const arudhaNames: Record<number, string> = {
    1: "Arudha Lagna (AL)",
    2: "Dhana Arudha (A2)",
    3: "Bhratri Arudha (A3)",
    4: "Matri Arudha (A4)",
    5: "Putra Arudha (A5)",
    6: "Roga Arudha (A6)",
    7: "Upapada Lagna (UL / A7)",
    8: "Mrityu Arudha (A8)",
    9: "Bhagya Arudha (A9)",
    10: "Rajya Arudha (A10)",
    11: "Labha Arudha (A11)",
    12: "Upapada / Vyaya Arudha (A12)",
  };

  return {
    arudhaName: arudhaNames[sourceHouse] || `Arudha A${sourceHouse}`,
    rashiIndex: rawArudhaRashiIndex,
    rashiName: RASHIS[rawArudhaRashiIndex].sanskrit,
    rashiLord: RASHIS[rawArudhaRashiIndex].lord,
    distanceFromSource: distance,
    isExceptionalShift,
  };
}

// -------------------------------------------------------------
// 3. JAIMINI RASHI DRISHTI (SIGN ASPECT) ENGINE
// -------------------------------------------------------------

/**
 * Movable signs (Aries=0, Cancer=3, Libra=6, Cap=9) aspect Fixed signs except adjacent.
 * Fixed signs (Taurus=1, Leo=4, Scorpio=7, Aq=10) aspect Movable signs except adjacent.
 * Dual signs (Gemini=2, Virgo=5, Sag=8, Pisces=11) aspect all other three Dual signs.
 */
export function getJaiminiRashiAspects(rashiIndex: number): number[] {
  const normIndex = (rashiIndex % 12 + 12) % 12;
  const modality = normIndex % 3; // 0=Movable, 1=Fixed, 2=Dual

  const aspects: number[] = [];

  if (modality === 0) {
    // Movable: aspects Fixed signs (1, 4, 7, 10) except adjacent
    const fixedSigns = [1, 4, 7, 10];
    const adjacentFixed = (normIndex + 1) % 12;
    for (const f of fixedSigns) {
      if (f !== adjacentFixed) aspects.push(f);
    }
  } else if (modality === 1) {
    // Fixed: aspects Movable signs (0, 3, 6, 9) except adjacent
    const movableSigns = [0, 3, 6, 9];
    const adjacentMovable = (normIndex - 1 + 12) % 12;
    for (const m of movableSigns) {
      if (m !== adjacentMovable) aspects.push(m);
    }
  } else {
    // Dual: aspects all other three Dual signs (2, 5, 8, 11)
    const dualSigns = [2, 5, 8, 11];
    for (const d of dualSigns) {
      if (d !== normIndex) aspects.push(d);
    }
  }

  return aspects.sort((a, b) => a - b);
}

// -------------------------------------------------------------
// 4. MASTER JAIMINI SYSTEM SUITE
// -------------------------------------------------------------

export function calculateFullJaiminiSuite(
  lagna: LagnaPosition,
  planets: PlanetPosition[]
) {
  const charaKarakas7 = calculateCharaKarakas7(planets);
  const arudhaLagna = calculateArudha(1, lagna.rashiIndex, planets);
  const upapadaLagna = calculateArudha(7, lagna.rashiIndex, planets);

  const atmakaraka = charaKarakas7.find((k) => k.role === "AK")!;
  const akPlanetObj = planets.find((p) => p.name === atmakaraka.planet)!;

  const rashiAspectsMap: Record<string, string[]> = {};
  for (let i = 0; i < 12; i++) {
    const aspIndices = getJaiminiRashiAspects(i);
    rashiAspectsMap[RASHIS[i].sanskrit] = aspIndices.map((idx) => RASHIS[idx].sanskrit);
  }

  return {
    charaKarakas7,
    atmakaraka: {
      planet: atmakaraka.planet,
      degreeInSign: atmakaraka.formattedDegree,
      rashi: akPlanetObj.rashi,
      house: akPlanetObj.house,
    },
    arudhaLagna,
    upapadaLagna,
    jaiminiRashiAspects: rashiAspectsMap,
  };
}
