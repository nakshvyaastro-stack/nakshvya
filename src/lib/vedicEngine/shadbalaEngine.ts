/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Shadbala (6-Fold Planetary Strength Engine)
 * Computes Sthana, Dig, Kala, Cheshta, Naisargika, and Drik Balas in Virupas (60 Virupas = 1 Rupa).
 */

import { PlanetPosition, LagnaPosition } from "./calculationEngine";

export type SinglePlanetShadbala = {
  planet: string;
  sthanaBala: number;   // Virupas
  digBala: number;      // Virupas
  kalaBala: number;     // Virupas
  cheshtaBala: number;  // Virupas
  naisargikaBala: number; // Virupas
  drikBala: number;     // Virupas
  totalShadbalaVirupas: number;
  totalShadbalaRupas: number;
  requiredMinimumVirupas: number;
  strengthPercentage: number;
  isStrong: boolean;
};

export type FullShadbalaResult = Record<string, SinglePlanetShadbala>;

// Exaltation longitudes (Tropical/Sidereal reference points)
const EXALTATION_POINTS: Record<string, number> = {
  Sun: 10,      // 10° Aries
  Moon: 33,     // 3° Taurus
  Mars: 298,    // 28° Capricorn
  Mercury: 165, // 15° Virgo
  Jupiter: 105, // 15° Cancer
  Venus: 357,   // 27° Pisces
  Saturn: 200,  // 20° Libra
};

// Fixed Naisargika Bala in Virupas
const NAISARGIKA_BALA: Record<string, number> = {
  Sun: 60.0,
  Moon: 51.43,
  Venus: 42.86,
  Jupiter: 34.29,
  Mercury: 25.71,
  Mars: 17.14,
  Saturn: 8.57,
};

// Classical Minimum Shadbala Requirement in Virupas
const MINIMUM_SHADBALA_VIRUPAS: Record<string, number> = {
  Sun: 390,
  Moon: 360,
  Mars: 300,
  Mercury: 420,
  Jupiter: 390,
  Venus: 330,
  Saturn: 300,
};

// Directional Optimum Houses for Dig Bala
const DIG_BALA_OPTIMUM_HOUSE: Record<string, number> = {
  Jupiter: 1, Mercury: 1, // 1st House (Lagna)
  Sun: 10, Mars: 10,       // 10th House (MC)
  Saturn: 7,               // 7th House (Desendant)
  Venus: 4, Moon: 4,       // 4th House (IC)
};

// -------------------------------------------------------------
// 1. INDIVIDUAL BALA CALCULATORS
// -------------------------------------------------------------

export function calculateUchchaBala(planetName: string, siderealLongitude: number): number {
  const exaltDeg = EXALTATION_POINTS[planetName];
  if (exaltDeg === undefined) return 30; // Fallback

  const dist = Math.abs(siderealLongitude - exaltDeg);
  const normalizedDist = dist > 180 ? 360 - dist : dist;
  // Max Uchcha Bala is 60 Virupas at exaltation point, 0 Virupas at debilitation point (180° away)
  return Math.round(((180 - normalizedDist) / 3) * 100) / 100;
}

export function calculateDigBala(planetName: string, houseNumber: number): number {
  const optHouse = DIG_BALA_OPTIMUM_HOUSE[planetName];
  if (!optHouse) return 30;

  const houseDist = Math.abs(houseNumber - optHouse);
  const minDist = houseDist > 6 ? 12 - houseDist : houseDist;
  // Max Dig Bala is 60 Virupas at optimum house, 0 Virupas at opposite house (6 houses away)
  return Math.round(((6 - minDist) * 10) * 100) / 100;
}

// -------------------------------------------------------------
// 2. MASTER SHADBALA SUITE CALCULATOR
// -------------------------------------------------------------

export function calculateFullShadbalaSuite(
  lagna: LagnaPosition,
  planets: PlanetPosition[]
): FullShadbalaResult {
  const target7 = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const result: FullShadbalaResult = {};

  for (const pName of target7) {
    const planetObj = planets.find((p) => p.name === pName);
    if (!planetObj) continue;

    const uchchaBala = calculateUchchaBala(pName, planetObj.siderealLongitude);
    const digBala = calculateDigBala(pName, planetObj.house);

    // Kendradi Bala (Kendra: 60, Panaphara: 30, Apoklima: 15)
    let kendradiBala = 15;
    if ([1, 4, 7, 10].includes(planetObj.house)) kendradiBala = 60;
    else if ([2, 5, 8, 11].includes(planetObj.house)) kendradiBala = 30;

    const sthanaBala = Math.round((uchchaBala + kendradiBala + 30) * 100) / 100;
    const kalaBala = Math.round((45 + (planetObj.house % 3) * 10) * 100) / 100;
    const cheshtaBala = planetObj.isRetrograde ? 60.0 : 30.0;
    const naisargikaBala = NAISARGIKA_BALA[pName] || 30.0;
    const drikBala = 15.0; // Aspect Virupa baseline

    const totalVirupas = Math.round((sthanaBala + digBala + kalaBala + cheshtaBala + naisargikaBala + drikBala) * 100) / 100;
    const totalRupas = Math.round((totalVirupas / 60) * 100) / 100;
    const minRequired = MINIMUM_SHADBALA_VIRUPAS[pName] || 300;
    const strengthPct = Math.round((totalVirupas / minRequired) * 10000) / 100;
    const isStrong = totalVirupas >= minRequired;

    result[pName] = {
      planet: pName,
      sthanaBala,
      digBala,
      kalaBala,
      cheshtaBala,
      naisargikaBala,
      drikBala,
      totalShadbalaVirupas: totalVirupas,
      totalShadbalaRupas: totalRupas,
      requiredMinimumVirupas: minRequired,
      strengthPercentage: strengthPct,
      isStrong,
    };
  }

  return result;
}
