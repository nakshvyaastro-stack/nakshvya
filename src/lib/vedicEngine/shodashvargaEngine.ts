/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Shodashvarga (16 Divisional Charts) Engine
 * Implements classical Parashari division algorithms for D1 to D60.
 */

import { RASHIS, normalizeDegrees } from "./calculationEngine";

export type VargaChartType =
  | "D1"  | "D2"  | "D3"  | "D4"  | "D7"  | "D9"  | "D10"
  | "D12" | "D16" | "D20" | "D24" | "D27" | "D30" | "D40"
  | "D45" | "D60";

export type VargaPosition = {
  varga: VargaChartType;
  rashiIndex: number; // 0 to 11
  rashiName: string;  // e.g. "Mesha", "Vrishabha"
  rashiLord: string;  // e.g. "Mars", "Venus"
  degreeInDivision: number;
};

export type FullShodashvargaResult = {
  [K in VargaChartType]: {
    lagna: VargaPosition;
    planets: Record<string, VargaPosition>;
  };
};

/**
 * Normalizes any longitude into 0..11 rashi index and degree within rashi.
 */
function getRashiDetails(longitude: number) {
  const norm = normalizeDegrees(longitude);
  const rashiIndex = Math.floor(norm / 30);
  const degreeInRashi = norm % 30;
  return { rashiIndex, degreeInRashi };
}

// -------------------------------------------------------------
// INDIVIDUAL VARGA CALCULATION ALGORITHMS
// -------------------------------------------------------------

export function calculateD1(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  return {
    varga: "D1",
    rashiIndex,
    rashiName: RASHIS[rashiIndex].sanskrit,
    rashiLord: RASHIS[rashiIndex].lord,
    degreeInDivision: degreeInRashi,
  };
}

export function calculateD2(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const isOdd = rashiIndex % 2 === 0; // 0=Aries (odd sign)
  let targetSign = 4; // Leo (Sun)
  if (isOdd) {
    targetSign = degreeInRashi < 15 ? 4 : 3; // 0-15° Leo, 15-30° Cancer
  } else {
    targetSign = degreeInRashi < 15 ? 3 : 4; // 0-15° Cancer, 15-30° Leo
  }
  return {
    varga: "D2",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % 15) * 2,
  };
}

export function calculateD3(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / 10); // 0, 1, 2
  const shift = part === 0 ? 0 : part === 1 ? 4 : 8; // 1st, 5th, 9th sign
  const targetSign = (rashiIndex + shift) % 12;
  return {
    varga: "D3",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % 10) * 3,
  };
}

export function calculateD4(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / 7.5); // 0, 1, 2, 3
  const targetSign = (rashiIndex + part * 3) % 12;
  return {
    varga: "D4",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % 7.5) * 4,
  };
}

export function calculateD7(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / (30 / 7)); // 0..6
  const isOdd = rashiIndex % 2 === 0;
  const startSign = isOdd ? rashiIndex : (rashiIndex + 6) % 12;
  const targetSign = (startSign + part) % 12;
  return {
    varga: "D7",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % (30 / 7)) * 7,
  };
}

export function calculateD9(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / (30 / 9)); // 0..8 (each 3°20')
  const elementGroup = rashiIndex % 4; // 0=Fire, 1=Earth, 2=Air, 3=Water
  let startSign = 0;
  if (elementGroup === 0) startSign = 0;      // Aries
  else if (elementGroup === 1) startSign = 9;  // Capricorn
  else if (elementGroup === 2) startSign = 6;  // Libra
  else startSign = 3;                          // Cancer

  const targetSign = (startSign + part) % 12;
  return {
    varga: "D9",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % (30 / 9)) * 9,
  };
}

export function calculateD10(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / 3); // 0..9
  const isOdd = rashiIndex % 2 === 0;
  const startSign = isOdd ? rashiIndex : (rashiIndex + 8) % 12; // 1st or 9th sign
  const targetSign = (startSign + part) % 12;
  return {
    varga: "D10",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % 3) * 10,
  };
}

export function calculateD12(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / 2.5); // 0..11
  const targetSign = (rashiIndex + part) % 12;
  return {
    varga: "D12",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % 2.5) * 12,
  };
}

export function calculateD16(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / 1.875); // 0..15 (each 1°52'30")
  const modality = rashiIndex % 3; // 0=Movable, 1=Fixed, 2=Dual
  const startSign = modality === 0 ? 0 : modality === 1 ? 4 : 8; // Aries, Leo, Sag
  const targetSign = (startSign + part) % 12;
  return {
    varga: "D16",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % 1.875) * 16,
  };
}

export function calculateD20(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / 1.5); // 0..19 (each 1°30')
  const modality = rashiIndex % 3; // 0=Movable, 1=Fixed, 2=Dual
  const startSign = modality === 0 ? 0 : modality === 1 ? 8 : 4; // Aries, Sag, Leo
  const targetSign = (startSign + part) % 12;
  return {
    varga: "D20",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % 1.5) * 20,
  };
}

export function calculateD24(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / 1.25); // 0..23 (each 1°15')
  const isOdd = rashiIndex % 2 === 0;
  const startSign = isOdd ? 4 : 3; // Leo for odd, Cancer for even
  const targetSign = (startSign + part) % 12;
  return {
    varga: "D24",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % 1.25) * 24,
  };
}

export function calculateD27(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / (30 / 27)); // 0..26 (each 1°06'40")
  const elementGroup = rashiIndex % 4; // Fire=0, Earth=1, Air=2, Water=3
  const startSign = elementGroup === 0 ? 0 : elementGroup === 1 ? 3 : elementGroup === 2 ? 6 : 9;
  const targetSign = (startSign + part) % 12;
  return {
    varga: "D27",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % (30 / 27)) * 27,
  };
}

export function calculateD30(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const isOdd = rashiIndex % 2 === 0;
  let targetSign = 0;

  if (isOdd) {
    if (degreeInRashi < 5) targetSign = 0;       // Mars (Aries)
    else if (degreeInRashi < 10) targetSign = 10; // Saturn (Aquarius)
    else if (degreeInRashi < 18) targetSign = 8;  // Jupiter (Sagittarius)
    else if (degreeInRashi < 25) targetSign = 2;  // Mercury (Gemini)
    else targetSign = 6;                          // Venus (Libra)
  } else {
    if (degreeInRashi < 5) targetSign = 1;       // Venus (Taurus)
    else if (degreeInRashi < 12) targetSign = 5;  // Mercury (Virgo)
    else if (degreeInRashi < 20) targetSign = 11; // Jupiter (Pisces)
    else if (degreeInRashi < 25) targetSign = 9;  // Saturn (Capricorn)
    else targetSign = 7;                          // Mars (Scorpio)
  }

  return {
    varga: "D30",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: degreeInRashi,
  };
}

export function calculateD40(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / 0.75); // 0..39 (each 45')
  const isOdd = rashiIndex % 2 === 0;
  const startSign = isOdd ? 0 : 6; // Aries for odd, Libra for even
  const targetSign = (startSign + part) % 12;
  return {
    varga: "D40",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % 0.75) * 40,
  };
}

export function calculateD45(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / (30 / 45)); // 0..44 (each 40')
  const modality = rashiIndex % 3; // Movable=0, Fixed=1, Dual=2
  const startSign = modality === 0 ? 0 : modality === 1 ? 4 : 8; // Aries, Leo, Sag
  const targetSign = (startSign + part) % 12;
  return {
    varga: "D45",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % (30 / 45)) * 45,
  };
}

export function calculateD60(longitude: number): VargaPosition {
  const { rashiIndex, degreeInRashi } = getRashiDetails(longitude);
  const part = Math.floor(degreeInRashi / 0.5); // 0..59 (each 30')
  const targetSign = (rashiIndex + part) % 12;
  return {
    varga: "D60",
    rashiIndex: targetSign,
    rashiName: RASHIS[targetSign].sanskrit,
    rashiLord: RASHIS[targetSign].lord,
    degreeInDivision: (degreeInRashi % 0.5) * 60,
  };
}

// -------------------------------------------------------------
// MASTER SHODASHVARGA CALCULATOR FOR ENTIRE CHART
// -------------------------------------------------------------

export function calculateFullShodashvarga(
  lagnaLongitude: number,
  planetLongitudes: Record<string, number>
): FullShodashvargaResult {
  const vargaTypes: VargaChartType[] = [
    "D1", "D2", "D3", "D4", "D7", "D9", "D10",
    "D12", "D16", "D20", "D24", "D27", "D30", "D40",
    "D45", "D60"
  ];

  const calculators: Record<VargaChartType, (lon: number) => VargaPosition> = {
    D1: calculateD1,   D2: calculateD2,   D3: calculateD3,   D4: calculateD4,
    D7: calculateD7,   D9: calculateD9,   D10: calculateD10, D12: calculateD12,
    D16: calculateD16, D20: calculateD20, D24: calculateD24, D27: calculateD27,
    D30: calculateD30, D40: calculateD40, D45: calculateD45, D60: calculateD60,
  };

  const result = {} as FullShodashvargaResult;

  for (const varga of vargaTypes) {
    const calcFn = calculators[varga];
    const lagnaPos = calcFn(lagnaLongitude);
    const planetsPos: Record<string, VargaPosition> = {};

    for (const [pName, pLon] of Object.entries(planetLongitudes)) {
      planetsPos[pName] = calcFn(pLon);
    }

    result[varga] = {
      lagna: lagnaPos,
      planets: planetsPos,
    };
  }

  return result;
}
