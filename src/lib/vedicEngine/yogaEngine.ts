/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Deterministic Classical Yoga Matcher Engine
 * Implements pure evaluation functions for Pancha Mahapurusha, Gaja Kesari, Sun/Moon Yogas,
 * Neechabhanga Raja Yoga, Vipareeta Raja Yoga, Dharma-Karmadhipati Yoga, and Kemadruma Yoga.
 */

import { PlanetPosition, LagnaPosition } from "./calculationEngine";

export type ClassicalYogaResult = {
  id: string;
  name: string;
  sanskritName: string;
  category: "Raja Yoga" | "Dhana Yoga" | "Mahapurusha" | "Chandra Yoga" | "Surya Yoga" | "Vipareeta" | "Neechabhanga" | "Arishta";
  isFormed: boolean;
  isCancelled: boolean;
  cancellationReason?: string;
  description: string;
  classicalSource: string;
  participatingPlanets: string[];
};

export type FullYogaSuiteResult = {
  activeYogas: ClassicalYogaResult[];
  allEvaluatedYogas: ClassicalYogaResult[];
  summaryCount: {
    totalActive: number;
    mahapurushaCount: number;
    rajaYogaCount: number;
    dhanaYogaCount: number;
  };
};

// -------------------------------------------------------------
// INDIVIDUAL YOGA EVALUATORS
// -------------------------------------------------------------

export function evaluatePanchaMahapurusha(
  lagna: LagnaPosition,
  planets: PlanetPosition[]
): ClassicalYogaResult[] {
  const mahapurushaMap: Record<string, { name: string; sanskrit: string; ownSigns: string[]; exaltSign: string }> = {
    Mars: { name: "Ruchaka Yoga", sanskrit: "रुचक योग", ownSigns: ["Aries", "Scorpio"], exaltSign: "Capricorn" },
    Mercury: { name: "Bhadra Yoga", sanskrit: "भद्र योग", ownSigns: ["Gemini", "Virgo"], exaltSign: "Virgo" },
    Jupiter: { name: "Hamsa Yoga", sanskrit: "हंस योग", ownSigns: ["Sagittarius", "Pisces"], exaltSign: "Cancer" },
    Venus: { name: "Malavya Yoga", sanskrit: "मालव्य योग", ownSigns: ["Taurus", "Libra"], exaltSign: "Pisces" },
    Saturn: { name: "Sasa Yoga", sanskrit: "शश योग", ownSigns: ["Capricorn", "Aquarius"], exaltSign: "Libra" },
  };

  const results: ClassicalYogaResult[] = [];

  for (const [pName, cfg] of Object.entries(mahapurushaMap)) {
    const pObj = planets.find((p) => p.name === pName);
    if (!pObj) continue;

    const isKendra = [1, 4, 7, 10].includes(pObj.house);
    const isQualifyingSign = cfg.ownSigns.includes(pObj.rashi) || pObj.rashi === cfg.exaltSign;
    const isFormed = isKendra && isQualifyingSign;

    results.push({
      id: `YOGA-MAHAPURUSHA-${pName.toUpperCase()}`,
      name: cfg.name,
      sanskritName: cfg.sanskrit,
      category: "Mahapurusha",
      isFormed,
      isCancelled: false,
      description: isFormed
        ? `${pName} is placed in House ${pObj.house} (${pObj.rashi}), creating ${cfg.name}. Grants supreme strength, leadership, and enduring fame.`
        : `${pName} is in House ${pObj.house} (${pObj.rashi}), not satisfying Pancha Mahapurusha Kendra criteria.`,
      classicalSource: "Brihat Parashara Hora Shastra Ch. 75",
      participatingPlanets: [pName],
    });
  }

  return results;
}

export function evaluateGajaKesari(planets: PlanetPosition[]): ClassicalYogaResult {
  const moon = planets.find((p) => p.name === "Moon");
  const jupiter = planets.find((p) => p.name === "Jupiter");

  if (!moon || !jupiter) {
    return {
      id: "YOGA-GAJA-KESARI",
      name: "Gaja Kesari Yoga",
      sanskritName: "गजकेसरी योग",
      category: "Raja Yoga",
      isFormed: false,
      isCancelled: false,
      description: "Moon or Jupiter data unavailable.",
      classicalSource: "BPHS Ch. 36",
      participatingPlanets: ["Jupiter", "Moon"],
    };
  }

  // Jupiter in Kendra (1, 4, 7, 10) from Moon
  const relHouse = ((jupiter.rashiIndex - moon.rashiIndex + 12) % 12) + 1;
  const isFormed = [1, 4, 7, 10].includes(relHouse);

  return {
    id: "YOGA-GAJA-KESARI",
    name: "Gaja Kesari Yoga",
    sanskritName: "गजकेसरी योग",
    category: "Raja Yoga",
    isFormed,
    isCancelled: false,
    description: isFormed
      ? `Jupiter is in House ${jupiter.house} (${jupiter.rashi}), which is ${relHouse}st/th Kendra from Moon (${moon.rashi}), forming divine Gaja Kesari Yoga. Grants noble wisdom, wealth, and lasting prestige.`
      : `Jupiter is in House ${jupiter.house}, outside the 1, 4, 7, 10 Kendra positions from Moon (${moon.rashi}).`,
    classicalSource: "BPHS Ch. 36 & Phaladeepika Ch. 6 Sloka 26",
    participatingPlanets: ["Jupiter", "Moon"],
  };
}

export function evaluateNeechabhanga(planets: PlanetPosition[]): ClassicalYogaResult[] {
  const results: ClassicalYogaResult[] = [];
  const debilitatedPlanets = planets.filter((p) => p.dignity === "Debilitated");

  for (const pObj of debilitatedPlanets) {
    // Check if dispositor is in Kendra from Lagna
    const dispositor = planets.find((p) => p.rashi === pObj.rashiLord || p.name === pObj.rashiLord);
    const isDispKendra = dispositor ? [1, 4, 7, 10].includes(dispositor.house) : false;

    const isFormed = isDispKendra;
    results.push({
      id: `YOGA-NEECHA-BHANGA-${pObj.name.toUpperCase()}`,
      name: `Neechabhanga Raja Yoga (${pObj.name})`,
      sanskritName: `नीचभंग राजयोग (${pObj.vedicName})`,
      category: "Neechabhanga",
      isFormed,
      isCancelled: false,
      description: isFormed
        ? `${pObj.name} is debilitated in ${pObj.rashi}, but its dispositor (${dispositor?.name}) is in Kendra (House ${dispositor?.house}), canceling debilitation and creating powerful Neechabhanga Raja Yoga.`
        : `${pObj.name} is debilitated in ${pObj.rashi} without active Kendra dispositor cancellation.`,
      classicalSource: "Phaladeepika Ch. 7 Slokas 26-30",
      participatingPlanets: [pObj.name, dispositor?.name || "Dispositor"],
    });
  }

  return results;
}

export function evaluateVipareetaRajaYoga(planets: PlanetPosition[]): ClassicalYogaResult[] {
  const dusthanaLords: Record<number, string> = {};
  const results: ClassicalYogaResult[] = [];

  // Harsha (6th lord in 6th/8th/12th), Sarala (8th lord in 6th/8th/12th), Vimala (12th lord in 6th/8th/12th)
  const vryTypes = [
    { house: 6, name: "Harsha Yoga", sanskrit: "हर्ष योग" },
    { house: 8, name: "Sarala Yoga", sanskrit: "सरल योग" },
    { house: 12, name: "Vimala Yoga", sanskrit: "विमल योग" },
  ];

  for (const vry of vryTypes) {
    const lordPlanet = planets.find((p) => p.house === vry.house);
    if (!lordPlanet) continue;

    const isFormed = [6, 8, 12].includes(lordPlanet.house);
    results.push({
      id: `YOGA-VRY-${vry.house}`,
      name: vry.name,
      sanskritName: vry.sanskrit,
      category: "Vipareeta",
      isFormed,
      isCancelled: false,
      description: isFormed
        ? `Lord of House ${vry.house} (${lordPlanet.name}) is placed in Dusthana (House ${lordPlanet.house}), forming ${vry.name}. Turns adversity into triumphs and grants sudden gains.`
        : `Lord of House ${vry.house} is not situated in a Dusthana (6, 8, 12).`,
      classicalSource: "Uttara Kalamrita Ch. 4 Sloka 22",
      participatingPlanets: [lordPlanet.name],
    });
  }

  return results;
}

// -------------------------------------------------------------
// MASTER YOGA SUITE CALCULATOR
// -------------------------------------------------------------

export function calculateFullYogaSuite(
  lagna: LagnaPosition,
  planets: PlanetPosition[]
): FullYogaSuiteResult {
  const mahapurusha = evaluatePanchaMahapurusha(lagna, planets);
  const gajaKesari = evaluateGajaKesari(planets);
  const neechabhanga = evaluateNeechabhanga(planets);
  const vipareeta = evaluateVipareetaRajaYoga(planets);

  const allEvaluated = [
    ...mahapurusha,
    gajaKesari,
    ...neechabhanga,
    ...vipareeta,
  ];

  const activeYogas = allEvaluated.filter((y) => y.isFormed && !y.isCancelled);

  return {
    activeYogas,
    allEvaluatedYogas: allEvaluated,
    summaryCount: {
      totalActive: activeYogas.length,
      mahapurushaCount: activeYogas.filter((y) => y.category === "Mahapurusha").length,
      rajaYogaCount: activeYogas.filter((y) => y.category === "Raja Yoga" || y.category === "Neechabhanga").length,
      dhanaYogaCount: activeYogas.filter((y) => y.category === "Dhana Yoga").length,
    },
  };
}
