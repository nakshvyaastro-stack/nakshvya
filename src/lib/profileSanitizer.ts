/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Profile Sanitizer & Universal Date Normalizer
 * Handles flexible date formats (DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD)
 * and eliminates restrictive blacklists that previously blocked genuine users.
 */

/**
 * Normalizes any user-entered date string into a standard ISO 'YYYY-MM-DD' string.
 * Gracefully handles Indian standard (DD/MM/YYYY), US standard (MM/DD/YYYY),
 * and standard ISO (YYYY-MM-DD) with hyphens, slashes, or dots.
 */
export function normalizeBirthDate(rawDate?: string | null): string | null {
  if (!rawDate || typeof rawDate !== "string") return null;
  const clean = rawDate.trim();
  if (!clean) return null;

  // 1. Direct ISO Check (YYYY-MM-DD)
  const isoMatch = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10);
    const day = parseInt(isoMatch[3], 10);
    if (isValidDateComponents(year, month, day)) {
      return formatDateISO(year, month, day);
    }
  }

  // 2. Day/Month/Year or Month/Day/Year (DD/MM/YYYY or MM/DD/YYYY)
  const dmyMatch = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmyMatch) {
    const part1 = parseInt(dmyMatch[1], 10);
    const part2 = parseInt(dmyMatch[2], 10);
    const year = parseInt(dmyMatch[3], 10);

    let day = part1;
    let month = part2;

    // Disambiguation
    if (part1 > 12 && part2 <= 12) {
      // First part must be day (e.g. 21/12/2005)
      day = part1;
      month = part2;
    } else if (part2 > 12 && part1 <= 12) {
      // Second part must be day (e.g. 12/21/2005 - US format)
      month = part1;
      day = part2;
    } else {
      // Both <= 12: default to Indian standard DD/MM/YYYY
      day = part1;
      month = part2;
    }

    if (isValidDateComponents(year, month, day)) {
      return formatDateISO(year, month, day);
    }
  }

  // 3. Fallback to standard JS Date parser
  const parsed = new Date(clean);
  if (!isNaN(parsed.getTime())) {
    const year = parsed.getFullYear();
    const month = parsed.getMonth() + 1;
    const day = parsed.getDate();
    if (isValidDateComponents(year, month, day)) {
      return formatDateISO(year, month, day);
    }
  }

  return null;
}

function isValidDateComponents(year: number, month: number, day: number): boolean {
  const currentYear = new Date().getFullYear();
  if (year < 1900 || year > currentYear + 1) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;

  // Check days in specific month (including leap years)
  const daysInMonth = new Date(year, month, 0).getDate();
  return day <= daysInMonth;
}

function formatDateISO(year: number, month: number, day: number): string {
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

/**
 * Checks if a birth date is invalid or completely missing.
 * No longer blacklists genuine dates like 2005-12-21 or 2000-01-01!
 */
export function isDummyBirthDate(dob?: string | null): boolean {
  if (!dob || typeof dob !== "string") return true;
  const normalized = normalizeBirthDate(dob);
  return normalized === null;
}

const DUMMY_NAMES = new Set([
  "",
  "guest",
  "anonymous",
  "unnamed",
  "golden fixture native",
  "golden fixture",
  "fixture native",
  "golden fixture 001",
  "golden fixture-001",
  "astro seeker",
  "जिज्ञासु जातक",
  "test user",
  "dummy user",
  "sample user",
  "anonymous user",
]);

/**
 * Checks if a display name is completely empty or an unconfigured placeholder/fixture name.
 * Automatically catches and rejects "Golden Fixture Native" and test placeholders.
 */
export function isDummyDisplayName(name?: string | null): boolean {
  if (!name || typeof name !== "string") return true;
  const clean = name.trim().toLowerCase();
  if (DUMMY_NAMES.has(clean)) return true;
  if (
    clean.includes("golden fixture") ||
    clean.includes("fixture native") ||
    clean.includes("test user") ||
    clean.includes("dummy user")
  ) {
    return true;
  }
  return false;
}

/**
 * Validates whether a user profile has all required astrological coordinates
 * and an authentic user name (rejects dummy/test placeholders).
 */
export function isProfileFullySet(profile?: {
  displayName?: string;
  name?: string;
  birthDate?: string;
  birthPlace?: string;
  isProfileComplete?: boolean;
} | null): boolean {
  if (!profile) return false;
  const name = (profile.displayName || profile.name || "").trim();
  if (!name || isDummyDisplayName(name)) return false;
  if (!profile.birthDate || isDummyBirthDate(profile.birthDate)) return false;
  if (!profile.birthPlace || profile.birthPlace.trim() === "") return false;
  
  return true;
}
