/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Hindu Vrat & Festival Registry
 * Powered by Algorithmic Vedic Ephemeris Engine (Lifetime Dynamic)
 */

export type { HinduFestival, FestivalMasterRule } from "../lib/vedicEngine/festivalEngine";
export {
  MONTH_NAMES,
  HINDU_MONTHS,
  calculateFestivalsForYear,
  getFestivalsForYear,
  getFestivalsForMonth,
  getUpcomingFestivals,
  getFeaturedFestivals,
  FESTIVALS_2026_PRECALIBRATED,
} from "../lib/vedicEngine/festivalEngine";

import { getFestivalsForYear } from "../lib/vedicEngine/festivalEngine";

/**
 * Universal canonical festival dataset for the calendar
 * Defaulted to 2026, dynamic for any requested year via getFestivalsForYear(year)
 */
export const HINDU_FESTIVALS = getFestivalsForYear(2026);
