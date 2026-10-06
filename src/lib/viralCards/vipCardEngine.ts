import type { UserProfile } from "../../types";
import { isDummyBirthDate } from "../profileSanitizer";
import { calculateVedicChartV1, RASHIS, type CalculatedChartV1 } from "../vedicEngine/calculationEngine";

export interface VipCardMetric {
  label: string;
  val: string;
  desc: string;
  color: string;
  rawPercent: number;
}

export interface VipCardData {
  isReady: boolean;
  displayName: string;
  serialNo: string;
  lagna: string;
  nakshatra: string;
  moonSign: string;
  currentDasha: string;
  wealthMetric: VipCardMetric;
  auraMetric: VipCardMetric;
  witMetric: VipCardMetric;
  meters: VipCardMetric[];
  chart?: CalculatedChartV1;
}

// Major Indian & Global Cities Coordinates Database
const POPULAR_CITIES: Record<string, { lat: number; lon: number }> = {
  delhi: { lat: 28.6139, lon: 77.209 },
  "new delhi": { lat: 28.6139, lon: 77.209 },
  mumbai: { lat: 19.076, lon: 72.8777 },
  bengaluru: { lat: 12.9716, lon: 77.5946 },
  bangalore: { lat: 12.9716, lon: 77.5946 },
  varanasi: { lat: 25.3176, lon: 82.9739 },
  kolkata: { lat: 22.5726, lon: 88.3639 },
  chennai: { lat: 13.0827, lon: 80.2707 },
  hyderabad: { lat: 17.385, lon: 78.4867 },
  pune: { lat: 18.5204, lon: 73.8567 },
  ahmedabad: { lat: 23.0225, lon: 72.5714 },
  jaipur: { lat: 26.9124, lon: 75.7873 },
  lucknow: { lat: 26.8467, lon: 80.9462 },
  kanpur: { lat: 26.4499, lon: 80.3319 },
  patna: { lat: 25.5941, lon: 85.1376 },
  surat: { lat: 21.1702, lon: 72.8311 },
  indore: { lat: 22.7196, lon: 75.8577 },
  bhopal: { lat: 23.2599, lon: 77.4126 },
  nagpur: { lat: 21.1458, lon: 79.0882 },
  chandigarh: { lat: 30.7333, lon: 76.7794 },
  noida: { lat: 28.5355, lon: 77.391 },
  gurgaon: { lat: 28.4595, lon: 77.0266 },
  gurugram: { lat: 28.4595, lon: 77.0266 },
  agra: { lat: 27.1767, lon: 78.0081 },
  amritsar: { lat: 31.634, lon: 74.8723 },
  dehradun: { lat: 30.3165, lon: 78.0322 },
  dubai: { lat: 25.2048, lon: 55.2708 },
  london: { lat: 51.5074, lon: -0.1278 },
  "new york": { lat: 40.7128, lon: -74.006 },
  toronto: { lat: 43.6532, lon: -79.3832 },
  sydney: { lat: -33.8688, lon: 151.2093 },
  singapore: { lat: 1.3521, lon: 103.8198 },
};

function parseTimeToHourMinute(timeStr?: string): { hour: number; minute: number } {
  if (!timeStr) return { hour: 12, minute: 0 };
  const clean = timeStr.trim().toLowerCase();
  const isPM = clean.includes("pm");
  const isAM = clean.includes("am");
  const numbers = clean.replace(/[^0-9:]/g, "").split(":");
  let hour = parseInt(numbers[0] || "12", 10);
  const minute = parseInt(numbers[1] || "0", 10);
  if (isPM && hour < 12) hour += 12;
  if (isAM && hour === 12) hour = 0;
  return {
    hour: isNaN(hour) ? 12 : Math.min(23, Math.max(0, hour)),
    minute: isNaN(minute) ? 0 : Math.min(59, Math.max(0, minute)),
  };
}

function resolveCoords(place?: string, userLat?: number, userLng?: number): { lat: number; lon: number } {
  if (typeof userLat === "number" && typeof userLng === "number" && !isNaN(userLat) && !isNaN(userLng)) {
    return { lat: userLat, lon: userLng };
  }
  if (!place) return { lat: 28.6139, lon: 77.209 };

  const clean = place.toLowerCase().trim();
  for (const [key, coords] of Object.entries(POPULAR_CITIES)) {
    if (clean.includes(key)) {
      return coords;
    }
  }
  return { lat: 28.6139, lon: 77.209 }; // Default to New Delhi coordinates
}

/**
 * Derives unique, authentic Vedic Identity Pass metrics strictly from
 * the user's Swiss Ephemeris Lahiri Janma Kundli calculation.
 */
export function calculateVipPassData(userProfile: UserProfile): VipCardData {
  const displayName = (userProfile.displayName || "Astro Seeker").trim();
  const hasValidBirthDate = Boolean(userProfile.birthDate && !isDummyBirthDate(userProfile.birthDate));

  if (!hasValidBirthDate) {
    // Honest Unrevealed State — prompt user to complete profile
    const placeholderSerial = "AG-" + Math.abs(
      (displayName + "PENDING").split("").reduce((acc, char) => acc + char.charCodeAt(0), 1000)
    ).toString().padStart(4, "0") + "-PASS";

    const lockedMeters: VipCardMetric[] = [
      {
        label: "WEALTH KARMA",
        val: "--%",
        desc: "Awaiting Janma Kundli",
        color: "#10b981",
        rawPercent: 0,
      },
      {
        label: "AURA RIZZ",
        val: "--%",
        desc: "Awaiting Lagna Calculation",
        color: "#ec4899",
        rawPercent: 0,
      },
      {
        label: "CHANAKYA WIT",
        val: "--%",
        desc: "Awaiting Budha Placement",
        color: "#f59e0b",
        rawPercent: 0,
      },
    ];

    return {
      isReady: false,
      displayName: displayName.toUpperCase(),
      serialNo: placeholderSerial,
      lagna: "PENDING BIRTH PROFILE",
      nakshatra: "PENDING BIRTH DETAILS",
      moonSign: "PENDING",
      currentDasha: "PENDING",
      wealthMetric: lockedMeters[0],
      auraMetric: lockedMeters[1],
      witMetric: lockedMeters[2],
      meters: lockedMeters,
    };
  }

  // Calculate Real Vedic Chart
  const dateParts = userProfile.birthDate.split("-");
  const year = parseInt(dateParts[0], 10);
  const month = parseInt(dateParts[1], 10);
  const day = parseInt(dateParts[2], 10);
  const { hour, minute } = parseTimeToHourMinute(userProfile.birthTime);
  const coords = resolveCoords(userProfile.birthPlace, userProfile.lat, userProfile.lng);

  const chart = calculateVedicChartV1({
    name: displayName,
    year: isNaN(year) ? 1998 : year,
    month: isNaN(month) ? 5 : month,
    day: isNaN(day) ? 15 : day,
    hour,
    minute,
    latitude: coords.lat,
    longitude: coords.lon,
    timezoneOffsetHours: 5.5,
    cityName: userProfile.birthPlace || "India",
  });

  const moon = chart.planets.find((p) => p.name === "Moon") || chart.planets[1];
  const jupiter = chart.planets.find((p) => p.name === "Jupiter");
  const venus = chart.planets.find((p) => p.name === "Venus");
  const mercury = chart.planets.find((p) => p.name === "Mercury");
  const sun = chart.planets.find((p) => p.name === "Sun");

  // 1. Authentic Lagna & Nakshatra
  const lagnaSanskrit = RASHIS[chart.lagna.rashiIndex]?.sanskrit || chart.lagna.rashi;
  const lagna = `${lagnaSanskrit.toUpperCase()} (${chart.lagna.rashi.toUpperCase()})`;
  const nakshatra = `${moon.nakshatra.toUpperCase()} (PADA ${moon.pada})`;
  const moonSign = `${moon.rashi.toUpperCase()}`;
  const currentDasha = `${chart.dasha.currentMahadasha} – ${chart.dasha.currentAntardasha}`;

  // 2. Deterministic Unique Serial Number
  const hashSeed = `${displayName}_${userProfile.birthDate}_${userProfile.birthTime}_${chart.lagna.rashiIndex}_${moon.nakshatraIndex}`;
  const charSum = hashSeed.split("").reduce((acc, c, idx) => acc + c.charCodeAt(0) * (idx + 1), 108);
  const serialNumberCore = Math.abs(charSum % 9000 + 1000).toString();
  const serialNo = `AG-${serialNumberCore}-VIP`;

  // 3. Mathematical Metric: WEALTH KARMA (2nd/11th houses, Jupiter dignity, Dhana Yogas)
  let wealthScore = 75;
  if (jupiter) {
    if (jupiter.dignity === "Exalted") wealthScore += 16;
    else if (jupiter.dignity === "Own Sign") wealthScore += 13;
    else if (jupiter.dignity === "Friendly") wealthScore += 9;
    else if (jupiter.dignity === "Neutral") wealthScore += 5;

    // Kendra/Trikona or 2nd/11th house placement of Jupiter
    if ([1, 2, 4, 5, 7, 9, 10, 11].includes(jupiter.house)) wealthScore += 6;
  }

  // 2nd House (Dhana Bhava) & 11th House (Labha Bhava) occupants
  const h2 = chart.houses.find((h) => h.house === 2);
  const h11 = chart.houses.find((h) => h.house === 11);
  const dhanaBenefics = ["Jupiter", "Venus", "Mercury", "Moon"];
  if (h2 && h2.occupantPlanets.some((p) => dhanaBenefics.some((b) => p.includes(b)))) wealthScore += 4;
  if (h11 && h11.occupantPlanets.some((p) => dhanaBenefics.some((b) => p.includes(b)))) wealthScore += 4;

  const finalWealth = Math.min(99, Math.max(76, wealthScore));
  let wealthDesc = "Self-Made Enterprise Karma";
  if (finalWealth >= 95) wealthDesc = "Maha Dhana Yoga Active";
  else if (finalWealth >= 90) wealthDesc = "Lakshmi Karaka Favourable";
  else if (finalWealth >= 84) wealthDesc = "Steady Asset Compounding";

  // 4. Mathematical Metric: AURA RIZZ (Lagna Lord, Venus dignity, Moon radiance)
  let auraScore = 74;
  if (venus) {
    if (venus.dignity === "Exalted") auraScore += 15;
    else if (venus.dignity === "Own Sign") auraScore += 12;
    else if (venus.dignity === "Friendly") auraScore += 8;
    else if (venus.dignity === "Neutral") auraScore += 4;

    if ([1, 4, 5, 7, 9, 10, 12].includes(venus.house)) auraScore += 5;
  }

  // Sun (Atmakaraka / Gravitas) in Kendra/11th
  if (sun && [1, 9, 10, 11].includes(sun.house)) auraScore += 5;

  // Moon in exalted/own or auspicious sign
  if (moon && ["Taurus", "Cancer", "Pisces", "Libra"].includes(moon.rashi)) auraScore += 4;

  const finalAura = Math.min(99, Math.max(75, auraScore));
  let auraDesc = "Quiet Enigmatic Magnetism";
  if (finalAura >= 95) auraDesc = "Magnetic Main Character";
  else if (finalAura >= 90) auraDesc = "Irresistible Venusian Charm";
  else if (finalAura >= 84) auraDesc = "Commanding Royal Presence";

  // 5. Mathematical Metric: CHANAKYA WIT (Mercury dignity, 5th house Buddhi, Jupiter-Mercury aspect)
  let witScore = 76;
  if (mercury) {
    if (mercury.dignity === "Exalted") witScore += 16;
    else if (mercury.dignity === "Own Sign") witScore += 13;
    else if (mercury.dignity === "Friendly") witScore += 9;
    else if (mercury.dignity === "Neutral") witScore += 5;

    if ([1, 2, 4, 5, 7, 9, 10, 11].includes(mercury.house)) witScore += 5;
  }

  // 5th House (Buddhi Sthana) occupants & sign lord
  const h5 = chart.houses.find((h) => h.house === 5);
  if (h5 && h5.occupantPlanets.length > 0) witScore += 3;

  // Jupiter-Mercury sambandha (wisdom + intelligence)
  if (jupiter && mercury && Math.abs(jupiter.house - mercury.house) % 4 === 0) witScore += 4;

  const finalWit = Math.min(99, Math.max(78, witScore));
  let witDesc = "Deep Strategic Thinker";
  if (finalWit >= 95) witDesc = "Strategic Empire Mindset";
  else if (finalWit >= 90) witDesc = "Sharp Negotiation Instinct";
  else if (finalWit >= 84) witDesc = "Pragmatic Problem Solver";

  const meters: VipCardMetric[] = [
    {
      label: "WEALTH KARMA",
      val: `${finalWealth}%`,
      desc: wealthDesc,
      color: "#10b981",
      rawPercent: finalWealth,
    },
    {
      label: "AURA RIZZ",
      val: `${finalAura}%`,
      desc: auraDesc,
      color: "#ec4899",
      rawPercent: finalAura,
    },
    {
      label: "CHANAKYA WIT",
      val: `${finalWit}%`,
      desc: witDesc,
      color: "#f59e0b",
      rawPercent: finalWit,
    },
  ];

  return {
    isReady: true,
    displayName: displayName.toUpperCase(),
    serialNo,
    lagna,
    nakshatra,
    moonSign,
    currentDasha,
    wealthMetric: meters[0],
    auraMetric: meters[1],
    witMetric: meters[2],
    meters,
    chart,
  };
}
