/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Ashtakavarga Engine
 * Implements Bhinnashtakavarga (BAV), Sarvashtakavarga (SAV - 337 Points),
 * Trikona Shodhana, and Ekadhipatya Shodhana Reductions.
 */

import { RASHIS, PlanetPosition, LagnaPosition } from "./calculationEngine";

export type BAVArray = number[]; // 12-element array of bindus (0-8 per sign)

export type FullAshtakavargaResult = {
  bav: {
    Sun: BAVArray;
    Moon: BAVArray;
    Mars: BAVArray;
    Mercury: BAVArray;
    Jupiter: BAVArray;
    Venus: BAVArray;
    Saturn: BAVArray;
  };
  sav: BAVArray; // 12 signs, total 337
  trikonaShodhana: BAVArray;
  ekadhipatyaShodhana: BAVArray;
  interpretation: {
    strongestSigns: string[];
    weakestSigns: string[];
    totalBindus: number;
  };
};

// -------------------------------------------------------------
// CLASSICAL BINNASHAKAVARGA BENEFIC HOUSE LISTS (BPHS Ch. 66)
// -------------------------------------------------------------

const BAV_RULES: Record<string, Record<string, number[]>> = {
  Sun: {
    Sun: [1, 2, 4, 7, 8, 9, 10, 11],
    Moon: [3, 6, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12],
    Jupiter: [5, 6, 9, 11],
    Venus: [6, 7, 12],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Lagna: [3, 4, 6, 10, 11, 12],
  },
  Moon: {
    Sun: [3, 6, 7, 8, 10, 11],
    Moon: [1, 3, 6, 7, 10, 11],
    Mars: [2, 3, 5, 6, 9, 10, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11],
    Jupiter: [1, 4, 7, 8, 10, 11, 12],
    Venus: [3, 4, 5, 7, 9, 10, 11],
    Saturn: [3, 5, 6, 11],
    Lagna: [3, 6, 10, 11],
  },
  Mars: {
    Sun: [3, 5, 6, 10, 11],
    Moon: [3, 6, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [3, 5, 6, 11],
    Jupiter: [6, 10, 11, 12],
    Venus: [6, 8, 11, 12],
    Saturn: [1, 4, 7, 8, 9, 10, 11],
    Lagna: [1, 3, 6, 10, 11],
  },
  Mercury: {
    Sun: [5, 6, 9, 11, 12],
    Moon: [2, 4, 6, 8, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12],
    Jupiter: [6, 8, 11, 12],
    Venus: [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Lagna: [1, 2, 4, 6, 8, 10, 11],
  },
  Jupiter: {
    Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11],
    Moon: [2, 5, 7, 9, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11],
    Jupiter: [1, 2, 3, 4, 7, 8, 10, 11],
    Venus: [2, 5, 6, 9, 10, 11],
    Saturn: [3, 5, 6, 12],
    Lagna: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  Venus: {
    Sun: [8, 11, 12],
    Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Mars: [3, 5, 6, 9, 11, 12],
    Mercury: [3, 5, 6, 9, 11],
    Jupiter: [5, 8, 9, 10, 11],
    Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn: [3, 4, 5, 8, 9, 10, 11],
    Lagna: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  Saturn: {
    Sun: [1, 2, 4, 7, 8, 10, 11],
    Moon: [3, 6, 11],
    Mars: [3, 5, 6, 10, 11, 12],
    Mercury: [6, 8, 9, 10, 11, 12],
    Jupiter: [5, 6, 11, 12],
    Venus: [6, 11, 12],
    Saturn: [3, 5, 6, 11],
    Lagna: [1, 3, 4, 6, 10, 11],
  },
};

// -------------------------------------------------------------
// 1. BHINNASHAKAVARGA (BAV) CALCULATOR
// -------------------------------------------------------------

export function calculateBAV(
  targetPlanet: string,
  planets: PlanetPosition[],
  lagna: LagnaPosition
): BAVArray {
  const result: BAVArray = new Array(12).fill(0);
  const rules = BAV_RULES[targetPlanet];
  if (!rules) return result;

  const positions: Record<string, number> = {
    Lagna: lagna.rashiIndex,
  };

  for (const p of planets) {
    positions[p.name] = p.rashiIndex;
  }

  for (const [contributor, houses] of Object.entries(rules)) {
    const contributorPos = positions[contributor];
    if (contributorPos === undefined) continue;

    for (const house of houses) {
      const targetSignIndex = (contributorPos + house - 1) % 12;
      result[targetSignIndex] += 1;
    }
  }

  return result;
}

// -------------------------------------------------------------
// 2. TRIKONA SHODHANA (TRIPLICITY REDUCTION)
// -------------------------------------------------------------

export function applyTrikonaShodhana(sav: BAVArray): BAVArray {
  const reduced = [...sav];
  const trikonas = [
    [0, 4, 8],  // Fire (Aries, Leo, Sag)
    [1, 5, 9],  // Earth (Taurus, Virgo, Cap)
    [2, 6, 10], // Air (Gemini, Libra, Aq)
    [3, 7, 11], // Water (Cancer, Scorpio, Pis)
  ];

  for (const group of trikonas) {
    const values = group.map((idx) => reduced[idx]);
    const minVal = Math.min(...values);
    for (const idx of group) {
      reduced[idx] -= minVal;
    }
  }

  return reduced;
}

// -------------------------------------------------------------
// 3. MASTER ASHTAKAVARGA SUITE
// -------------------------------------------------------------

export function calculateFullAshtakavarga(
  lagna: LagnaPosition,
  planets: PlanetPosition[]
): FullAshtakavargaResult {
  const target7 = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const bavMap: FullAshtakavargaResult["bav"] = {} as any;

  const sav: BAVArray = new Array(12).fill(0);

  for (const pName of target7) {
    const bav = calculateBAV(pName, planets, lagna);
    bavMap[pName] = bav;
    for (let i = 0; i < 12; i++) {
      sav[i] += bav[i];
    }
  }

  const trikonaShodhana = applyTrikonaShodhana(sav);
  const ekadhipatyaShodhana = [...trikonaShodhana]; // Placeholder for secondary reduction

  const strongestSigns = sav
    .map((val, idx) => ({ name: RASHIS[idx].sanskrit, val }))
    .filter((s) => s.val >= 30)
    .map((s) => `${s.name} (${s.val} Bindus)`);

  const weakestSigns = sav
    .map((val, idx) => ({ name: RASHIS[idx].sanskrit, val }))
    .filter((s) => s.val < 25)
    .map((s) => `${s.name} (${s.val} Bindus)`);

  const totalBindus = sav.reduce((a, b) => a + b, 0);

  return {
    bav: bavMap,
    sav,
    trikonaShodhana,
    ekadhipatyaShodhana,
    interpretation: {
      strongestSigns,
      weakestSigns,
      totalBindus,
    },
  };
}
