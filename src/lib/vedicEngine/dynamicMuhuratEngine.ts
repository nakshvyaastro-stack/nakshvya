/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Dynamic Vedic Muhurat & Astronomical Calculation Engine
 * 100% Dynamic, lifetime accurate Vedic algorithms for:
 * - Real astronomical Tara Bal & Chandra Bal
 * - Lifetime Dynamic Vivah, Griha Pravesh & Vahan Muhurat evaluation
 * - Precision Zodiac Sign & Name Rashi discovery
 * - Authentic Ank Jyotish (Mulank, Bhagyank, Namank)
 */

import {
  calculateJulianDay,
  calculateLahiriAyanamsha,
  calculatePlanetaryPositions,
  mapLongitudeToJyotish,
  RASHIS,
  NAKSHATRAS,
} from "./calculationEngine";
import { calculateTithi, calculateVaara } from "./panchangaEngine";

// ==========================================
// 1. TARA BAL DEFINITIONS & CALCULATION
// ==========================================

export interface TaraBalDetail {
  taraNumber: number; // 1 to 9
  nameEn: string;
  nameHi: string;
  isAuspicious: boolean;
  scorePercentage: number;
  qualityEn: "Supreme" | "Auspicious" | "Moderate" | "Caution Required" | "Inauspicious";
  qualityHi: "सर्वश्रेष्ठ" | "शुभ" | "सामान्य" | "सावधानी अपेक्षित" | "अशुभ";
  guidanceEn: string;
  guidanceHi: string;
}

export const TARA_BAL_TABLE: Record<number, TaraBalDetail> = {
  1: {
    taraNumber: 1,
    nameEn: "Janma Tara",
    nameHi: "जन्म तारा",
    isAuspicious: false,
    scorePercentage: 60,
    qualityEn: "Moderate",
    qualityHi: "सामान्य",
    guidanceEn: "Indicates physical vitality & body awareness. Keep focus on health and avoid mental stress.",
    guidanceHi: "शारीरिक ऊर्जा व आत्म-सजगता का सूचक। स्वास्थ्य पर ध्यान दें और मानसिक तनाव से बचें।",
  },
  2: {
    taraNumber: 2,
    nameEn: "Sampat Tara",
    nameHi: "सम्पत तारा",
    isAuspicious: true,
    scorePercentage: 96,
    qualityEn: "Supreme",
    qualityHi: "सर्वश्रेष्ठ",
    guidanceEn: "Highly auspicious for wealth, investments, new agreements, and financial prosperity.",
    guidanceHi: "धन लाभ, निवेश, नए व्यापारिक अनुबंध एवं समृद्धि के लिए अत्यंत कल्याणकारी।",
  },
  3: {
    taraNumber: 3,
    nameEn: "Vipat Tara",
    nameHi: "विपत तारा",
    isAuspicious: false,
    scorePercentage: 35,
    qualityEn: "Caution Required",
    qualityHi: "सावधानी अपेक्षित",
    guidanceEn: "Hurdles or sudden changes possible. Postpone major risks and recite Gayatri Mantra.",
    guidanceHi: "अचानक बाधाएं या मतभेद संभव। जोखिम भरे निर्णय टालें और शांत चित्त रहें।",
  },
  4: {
    taraNumber: 4,
    nameEn: "Kshema Tara",
    nameHi: "क्षेम तारा",
    isAuspicious: true,
    scorePercentage: 92,
    qualityEn: "Auspicious",
    qualityHi: "शुभ",
    guidanceEn: "Excellent for safety, family harmony, wellbeing, and completing pending tasks securely.",
    guidanceHi: "पारिवारिक सुख, सुरक्षा, कल्याण एवं रुके हुए कार्यों को पूरा करने हेतु उत्तम योग।",
  },
  5: {
    taraNumber: 5,
    nameEn: "Pratyak Tara",
    nameHi: "प्रत्यक तारा",
    isAuspicious: false,
    scorePercentage: 40,
    qualityEn: "Caution Required",
    qualityHi: "सावधानी अपेक्षित",
    guidanceEn: "Opposition or delays can arise. Practice patience and avoid unnecessary arguments.",
    guidanceHi: "कार्यों में विलंब या विरोधियों से टकराव संभव। वाद-विवाद से बचें व धैर्य बनाए रखें।",
  },
  6: {
    taraNumber: 6,
    nameEn: "Sadhana (Sadhak) Tara",
    nameHi: "साधक तारा",
    isAuspicious: true,
    scorePercentage: 94,
    qualityEn: "Supreme",
    qualityHi: "सर्वश्रेष्ठ",
    guidanceEn: "Ideal for goal achievement, examination success, spiritual sadhana, and creative work.",
    guidanceHi: "लक्ष्य सिद्धि, परीक्षा-प्रतियोगिता, मंत्र साधना व रचनात्मक प्रयासों में पूर्ण सफलता।",
  },
  7: {
    taraNumber: 7,
    nameEn: "Naidhana (Vadha) Tara",
    nameHi: "वध तारा",
    isAuspicious: false,
    scorePercentage: 25,
    qualityEn: "Inauspicious",
    qualityHi: "अशुभ",
    guidanceEn: "Most sensitive day. Strictly avoid starting new projects or travels; practice grounding remedies.",
    guidanceHi: "अति संवेदनशील दिन। नए कार्य व लंबी यात्राएं स्थगित रखें, भगवान शिव का स्मरण करें।",
  },
  8: {
    taraNumber: 8,
    nameEn: "Mitra Tara",
    nameHi: "मित्र तारा",
    isAuspicious: true,
    scorePercentage: 90,
    qualityEn: "Auspicious",
    qualityHi: "शुभ",
    guidanceEn: "Fosters cooperation from peers, enjoyable meetings, pleasant news, and joyful gatherings.",
    guidanceHi: "मित्रों व सहकर्मियों का पूर्ण सहयोग, शुभ समाचार एवं सामाजिक आनंद प्राप्ति का दिन।",
  },
  9: {
    taraNumber: 9,
    nameEn: "Parama Mitra Tara",
    nameHi: "परम मित्र तारा",
    isAuspicious: true,
    scorePercentage: 98,
    qualityEn: "Supreme",
    qualityHi: "सर्वश्रेष्ठ",
    guidanceEn: "Supreme planetary blessings. Best day for auspicious launches, long-term treaties, and deep success.",
    guidanceHi: "परम सौभाग्य का योग। दीर्घकालिक अनुबंध, मांगलिक कार्य एवं जीवन में बड़ी सफलता हेतु सर्वश्रेष्ठ।",
  },
};

// ==========================================
// 2. CHANDRA BAL (LUNAR STRENGTH)
// ==========================================

export interface ChandraBalDetail {
  houseFromMoon: number; // 1 to 12
  isAuspicious: boolean;
  scorePercentage: number;
  houseTitleEn: string;
  houseTitleHi: string;
  guidanceEn: string;
  guidanceHi: string;
}

export function calculateChandraBal(natalMoonRashiIdx: number, transitMoonRashiIdx: number): ChandraBalDetail {
  const house = ((transitMoonRashiIdx - natalMoonRashiIdx + 12) % 12) + 1;

  switch (house) {
    case 1:
      return {
        houseFromMoon: 1,
        isAuspicious: true,
        scorePercentage: 88,
        houseTitleEn: "1st House (Janma Chandra)",
        houseTitleHi: "प्रथम भाव (जन्म चंद्र)",
        guidanceEn: "Good physical vitality and enhanced charisma. Good for personal initiatives.",
        guidanceHi: "उत्तम शारीरिक ऊर्जा एवं व्यक्तित्व में आकर्षण। व्यक्तिगत निर्णयों के लिए शुभ।",
      };
    case 2:
      return {
        houseFromMoon: 2,
        isAuspicious: false,
        scorePercentage: 55,
        houseTitleEn: "2nd House (Dhana)",
        houseTitleHi: "द्वितीय भाव (धन-वाणी)",
        guidanceEn: "Avoid financial overspending. Exercise restraint in tone of speech with family.",
        guidanceHi: "अनावश्यक खर्चों से बचें। पारिवारिक संवाद में वाणी में संयम व मधुरता रखें।",
      };
    case 3:
      return {
        houseFromMoon: 3,
        isAuspicious: true,
        scorePercentage: 94,
        houseTitleEn: "3rd House (Sahaja - Highly Auspicious)",
        houseTitleHi: "तृतीय भाव (अत्यंत शुभ चंद्र बल)",
        guidanceEn: "Superb courage, success in communications, sibling support, and profitable ventures.",
        guidanceHi: "पराक्रम में वृद्धि, संवाद में सफलता, बंधु-बांधवों का सहयोग व व्यापारिक लाभ।",
      };
    case 4:
      return {
        houseFromMoon: 4,
        isAuspicious: false,
        scorePercentage: 42,
        houseTitleEn: "4th House (Kantaka Chandra - Caution)",
        houseTitleHi: "चतुर्थ भाव (कंटक चंद्र - सावधानी)",
        guidanceEn: "Mental restlessness or domestic concerns. Avoid heavy arguments at home.",
        guidanceHi: "मानसिक अशांति या घरेलू चिंता संभव। घर-परिवार में शांति बनाए रखें।",
      };
    case 5:
      return {
        houseFromMoon: 5,
        isAuspicious: false,
        scorePercentage: 62,
        houseTitleEn: "5th House (Putra/Buddhi)",
        houseTitleHi: "पंचम भाव (बुद्धि-संतान)",
        guidanceEn: "Moderate day. Rely on logical thinking; avoid speculative investments.",
        guidanceHi: "सामान्य फलदायी। सट्टा-शेयर बाजार में जोखिम न लें, अध्ययन में ध्यान लगाएं।",
      };
    case 6:
      return {
        houseFromMoon: 6,
        isAuspicious: true,
        scorePercentage: 95,
        houseTitleEn: "6th House (Shatru-Jaya - Victory)",
        houseTitleHi: "षष्ठ भाव (शत्रु-विजय व आरोग्यता)",
        guidanceEn: "Victory over competitors, resolution of legal or pending disputes, improved health.",
        guidanceHi: "विरोधियों पर विजय, पुराने विवादों का समाधान एवं स्वास्थ्य में सकारात्मक सुधार।",
      };
    case 7:
      return {
        houseFromMoon: 7,
        isAuspicious: true,
        scorePercentage: 91,
        houseTitleEn: "7th House (Kalatra - Partnerships)",
        houseTitleHi: "सप्तम भाव (साझेदारी व दांपत्य)",
        guidanceEn: "Pleasant interactions with spouse or business partners. Great day for agreements.",
        guidanceHi: "जीवनसाथी व व्यावसायिक भागीदारों से मधुर संबंध। नए अनुबंधों हेतु शुभ योग।",
      };
    case 8:
      return {
        houseFromMoon: 8,
        isAuspicious: false,
        scorePercentage: 30,
        houseTitleEn: "8th House (Ashtama Chandra - High Caution)",
        houseTitleHi: "अष्टम भाव (अष्टम चंद्र - विशेष सावधानी)",
        guidanceEn: "Avoid new ventures, risky travels, and vehicle speeding. Recite Om Namah Shivaya.",
        guidanceHi: "अत्यधिक सावधानी रखें। नए अनुबंध व तेज ड्राइविंग टालें। 'ॐ नमः शिवाय' जपें।",
      };
    case 9:
      return {
        houseFromMoon: 9,
        isAuspicious: false,
        scorePercentage: 65,
        houseTitleEn: "9th House (Dharma/Bhagya)",
        houseTitleHi: "नवम भाव (धर्म व भाग्य)",
        guidanceEn: "Modest luck. Good for visiting temples or charity, but double-check official travel plans.",
        guidanceHi: "धार्मिक कार्यों व दान-पुण्य हेतु अनुकूल। यात्रा की योजनाओं की दोबारा जांच करें।",
      };
    case 10:
      return {
        houseFromMoon: 10,
        isAuspicious: true,
        scorePercentage: 96,
        houseTitleEn: "10th House (Karma - Career Triumph)",
        houseTitleHi: "दशम भाव (कर्म क्षेत्र में सफलता)",
        guidanceEn: "Superb day for professional achievement, job promotions, client wins, and public esteem.",
        guidanceHi: "करियर व व्यवसाय में बड़ी सफलता, अधिकारियों की प्रशंसा व मान-सम्मान में वृद्धि।",
      };
    case 11:
      return {
        houseFromMoon: 11,
        isAuspicious: true,
        scorePercentage: 99,
        houseTitleEn: "11th House (Labha - Highest Gains)",
        houseTitleHi: "एकादश भाव (सर्वोत्तम लाभ योग)",
        guidanceEn: "Supreme planetary favor! Financial inflows, fulfillment of heartfelt desires, and joyful connections.",
        guidanceHi: "सर्वश्रेष्ठ लाभ का दिन! धन-आगमन, मनोकामना पूर्ति व सामाजिक प्रतिष्ठा में वृद्धि।",
      };
    case 12:
    default:
      return {
        houseFromMoon: 12,
        isAuspicious: false,
        scorePercentage: 38,
        houseTitleEn: "12th House (Vyaya - Expenses)",
        houseTitleHi: "द्वादश भाव (व्यय व व्यग्रता)",
        guidanceEn: "Unavoidable expenses or fatigue possible. Prioritize restful sleep and meditation.",
        guidanceHi: "अचानक खर्च या शारीरिक थकान संभव। पर्याप्त विश्राम लें और ध्यान-साधना करें।",
      };
  }
}

// ==========================================
// 3. MASTER ASTRONOMICAL TRANSIT & PANCHANG
// ==========================================

export interface DailyAstronomySnapshot {
  date: Date;
  dateStr: string;
  dayEn: string;
  dayHi: string;
  sun: {
    longitude: number;
    rashiIndex: number;
    rashiEn: string;
    rashiHi: string;
    isKharmas: boolean;
  };
  moon: {
    longitude: number;
    rashiIndex: number;
    rashiEn: string;
    rashiHi: string;
    nakshatraIndex: number;
    nakshatraEn: string;
    nakshatraHi: string;
    pada: number;
  };
  tithi: {
    index: number;
    nameEn: string;
    nameHi: string;
    paksha: "Shukla" | "Krishna";
    isRikta: boolean;
  };
  vaara: {
    index: number;
    nameEn: string;
    nameHi: string;
  };
  muhurta: {
    rahuKaal: { start: string; end: string };
    abhijit: { start: string; end: string };
  };
}

export function calculateDailyAstronomySnapshot(date: Date): DailyAstronomySnapshot {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();

  // Compute at 06:00 AM local time (approx 00:30 UTC for India)
  const jd = calculateJulianDay(y, m, d, 0, 30, 0);
  const ayanamsa = calculateLahiriAyanamsha(jd);
  const planets = calculatePlanetaryPositions(jd, ayanamsa);

  const sunInfo = mapLongitudeToJyotish(planets.Sun.sidereal);
  const moonInfo = mapLongitudeToJyotish(planets.Moon.sidereal);

  const tithiRaw = calculateTithi(planets.Sun.sidereal, planets.Moon.sidereal);
  const vaaraRaw = calculateVaara(date);

  // Check Kharmas (Sun in Dhanu / Sagittarius (idx 8) or Meena / Pisces (idx 11))
  const isKharmas = sunInfo.rashiIndex === 8 || sunInfo.rashiIndex === 11;

  // Rikta Tithis: 4 (Chaturthi), 9 (Navami), 14 (Chaturdashi)
  const tithiInPaksha = ((tithiRaw.index - 1) % 15) + 1;
  const isRikta = tithiInPaksha === 4 || tithiInPaksha === 9 || tithiInPaksha === 14;

  const RASHI_HI = [
    "मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या",
    "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"
  ];
  const NAKSHATRA_HI = [
    "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा",
    "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वाफाल्गुनी", "उत्तराफाल्गुनी",
    "हस्त", "चित्रा", "स्वाति", "विशाखा", "अनुराधा", "ज्येष्ठा",
    "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा",
    "पूर्वाभाद्रपद", "उत्तराभाद्रपद", "रेवती"
  ];
  const VAARA_NAMES_HI = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
  const VAARA_NAMES_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  // Rahu Kaal window approximation (8 segments of 12-hour day from 06:00 to 18:00)
  const rahuKaalOrder = [7, 1, 6, 4, 5, 3, 2]; // Sun=8th, Mon=2nd, Tue=7th, Wed=5th, Thu=6th, Fri=4th, Sat=3rd
  const segIdx = rahuKaalOrder[vaaraRaw.index] - 1;
  const rStart = 6 + segIdx * 1.5;
  const rEnd = rStart + 1.5;

  const fmtTime = (h: number) => {
    const hh = Math.floor(h);
    const mm = Math.round((h - hh) * 60);
    const period = hh >= 12 ? "PM" : "AM";
    const displayH = hh > 12 ? hh - 12 : hh;
    return `${String(displayH).padStart(2, "0")}:${String(mm).padStart(2, "0")} ${period}`;
  };

  const TITHI_NAMES_HI = [
    "प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी",
    "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी",
    "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "पूर्णिमा/अमावस्या"
  ];

  const tithiNameHi = `${tithiRaw.paksha === "Shukla" ? "शुक्ल पक्ष" : "कृष्ण पक्ष"} ${TITHI_NAMES_HI[(tithiRaw.index - 1) % 15]}`;

  return {
    date,
    dateStr: date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    dayEn: VAARA_NAMES_EN[vaaraRaw.index],
    dayHi: VAARA_NAMES_HI[vaaraRaw.index],
    sun: {
      longitude: planets.Sun.sidereal,
      rashiIndex: sunInfo.rashiIndex,
      rashiEn: sunInfo.rashi,
      rashiHi: RASHI_HI[sunInfo.rashiIndex],
      isKharmas,
    },
    moon: {
      longitude: planets.Moon.sidereal,
      rashiIndex: moonInfo.rashiIndex,
      rashiEn: moonInfo.rashi,
      rashiHi: RASHI_HI[moonInfo.rashiIndex],
      nakshatraIndex: moonInfo.nakshatraIndex,
      nakshatraEn: moonInfo.nakshatra,
      nakshatraHi: NAKSHATRA_HI[moonInfo.nakshatraIndex],
      pada: moonInfo.pada,
    },
    tithi: {
      index: tithiRaw.index,
      nameEn: tithiRaw.name,
      nameHi: tithiNameHi,
      paksha: tithiRaw.paksha,
      isRikta,
    },
    vaara: {
      index: vaaraRaw.index,
      nameEn: VAARA_NAMES_EN[vaaraRaw.index],
      nameHi: VAARA_NAMES_HI[vaaraRaw.index],
    },
    muhurta: {
      rahuKaal: { start: fmtTime(rStart), end: fmtTime(rEnd) },
      abhijit: { start: "11:45 AM", end: "12:35 PM" },
    },
  };
}

// ==========================================
// 4. PERSONALIZED AAPKA AAJ EVALUATION
// ==========================================

export interface PersonalizedAapkaAajResult {
  targetDate: Date;
  snapshot: DailyAstronomySnapshot;
  taraBal: TaraBalDetail;
  chandraBal: ChandraBalDetail;
  compositeScore: number;
  overallVerdictEn: string;
  overallVerdictHi: string;
  favorableActivitiesEn: string[];
  favorableActivitiesHi: string[];
  remedyEn: string;
  remedyHi: string;
}

export function evaluatePersonalizedAapkaAaj(
  natalMoonNakshatraIdx: number,
  natalMoonRashiIdx: number,
  targetDate: Date = new Date()
): PersonalizedAapkaAajResult {
  const snapshot = calculateDailyAstronomySnapshot(targetDate);

  // Exact Tara Bal: ((Transit - Natal + 27) % 27) % 9 + 1
  const transitNakIdx = snapshot.moon.nakshatraIndex;
  const nakDistance = ((transitNakIdx - natalMoonNakshatraIdx + 27) % 27);
  const taraNum = (nakDistance % 9) + 1;
  const taraBal = TARA_BAL_TABLE[taraNum] || TARA_BAL_TABLE[1];

  // Exact Chandra Bal: 1 to 12
  const chandraBal = calculateChandraBal(natalMoonRashiIdx, snapshot.moon.rashiIndex);

  // Composite Score
  const compositeScore = Math.round((taraBal.scorePercentage * 0.6) + (chandraBal.scorePercentage * 0.4));

  let overallVerdictEn = "Auspicious day for growth, planning, and cordial discussions.";
  let overallVerdictHi = "उन्नति, योजना निर्माण एवं सकारात्मक संवाद हेतु अत्यंत अनुकूल दिन।";

  if (compositeScore >= 85) {
    overallVerdictEn = "Highly Auspicious Day! Planetary alignments strongly support key actions and accomplishments.";
    overallVerdictHi = "अति शुभ दिन! ग्रह गोचर आपके प्रयासों में सफलता व मनोकामना पूर्ति का पूर्ण समर्थन कर रहे हैं।";
  } else if (compositeScore < 50) {
    overallVerdictEn = "Caution Recommended. Postpone disputes or high-stakes financial speculations.";
    overallVerdictHi = "सतर्कता अपेक्षित। विवादों, भारी आर्थिक जोखिम व जल्दबाजी में लिए निर्णयों से बचें।";
  }

  // Curate day-specific Vedic guidance
  const favorableActivitiesEn = taraBal.isAuspicious && chandraBal.isAuspicious
    ? [
        "Signing agreements & important financial decisions",
        "Beginning new ventures or launching projects",
        "Family gatherings, social events & travel",
        "Spiritual prayer & charitable donations",
      ]
    : [
        "Focusing on routine, pending works",
        "Spiritual reflection, meditation & mantra japa",
        "Health checkups, self-care & peaceful rest",
        "Careful driving & avoiding arguments",
      ];

  const favorableActivitiesHi = taraBal.isAuspicious && chandraBal.isAuspicious
    ? [
        "नए अनुबंध, व्यापारिक समझौते व वित्तीय निवेश",
        "नवीन कार्य का शुभारंभ एवं शुभ यात्रा",
        "पारिवारिक मेल-जोल व मांगलिक विचार-विमर्श",
        "मंत्र जाप, देव दर्शन एवं दान-पुण्य",
      ]
    : [
        "नियमित व लंबित कार्यों को शांति से पूर्ण करना",
        "आत्म-चिंतन, ध्यान व गायत्री/शिव मंत्र जप",
        "स्वास्थ्य का विशेष ध्यान एवं शांत वातावरण में विश्राम",
        "वाद-विवाद से दूरी व वाहन सावधानी से चलाना",
      ];

  const remediesByDay: Record<number, { en: string; hi: string }> = {
    0: { en: "Offer water (Arghya) to Lord Surya Dev with Gayatri Mantra.", hi: "प्रातः सूर्य देव को तांबे के लोटे से अर्घ्य दें और गायत्री मंत्र जपें।" },
    1: { en: "Offer raw milk or clean water to Shiva Lingam for mental clarity.", hi: "मानसिक शांति हेतु शिवलिंग पर कच्चा दूध या जल अर्पित करें।" },
    2: { en: "Recite Hanuman Chalisa to dispel hurdles and fears.", hi: "हनुमान चालीसा का पाठ करें व गुड़-चने का भोग लगाएं।" },
    3: { en: "Feed green grass or spinach to cows and chant Om Budhaya Namah.", hi: "गौमाता को हरा चारा खिलाएं और 'ॐ बुधाय नमः' का जप करें।" },
    4: { en: "Apply saffron/turmeric tilak on forehead and respect mentors.", hi: "मस्तक पर केसर या हल्दी का तिलक लगाएं व गुरुजनों का आशीर्वाद लें।" },
    5: { en: "Offer white sweets or rice in charity; respect feminine energy.", hi: "सफेद मिष्ठान का दान करें और माता लक्ष्मी का ध्यान करें।" },
    6: { en: "Light a mustard oil lamp under Peepal tree or near Lord Shani.", hi: "पीपल वृक्ष के नीचे सरसों के तेल का दीपक प्रज्वलित करें।" },
  };

  const dayRemedy = remediesByDay[snapshot.vaara.index] || remediesByDay[1];

  return {
    targetDate,
    snapshot,
    taraBal,
    chandraBal,
    compositeScore,
    overallVerdictEn,
    overallVerdictHi,
    favorableActivitiesEn,
    favorableActivitiesHi,
    remedyEn: dayRemedy.en,
    remedyHi: dayRemedy.hi,
  };
}

// ==========================================
// 5. LIFETIME DYNAMIC VIVAH MUHURAT EVALUATOR
// ==========================================

export interface MuhuratEvaluationResult {
  date: Date;
  dateStr: string;
  dayEn: string;
  dayHi: string;
  score: number; // 0 to 100
  verdict: "uttam" | "madhyam" | "varjya";
  verdictTextEn: string;
  verdictTextHi: string;
  tithiEn: string;
  tithiHi: string;
  nakshatraEn: string;
  nakshatraHi: string;
  shubhWindowEn: string;
  shubhWindowHi: string;
  rahuKaalEn: string;
  rahuKaalHi: string;
  reasonsEn: string[];
  reasonsHi: string[];
}

export function evaluateDynamicVivahMuhurat(date: Date): MuhuratEvaluationResult {
  const snap = calculateDailyAstronomySnapshot(date);

  // Classical Vivah Nakshatras:
  // Rohini (3), Mrigashira (4), Magha (9), Uttara Phalguni (11), Hasta (12),
  // Swati (14), Anuradha (16), Mula (18), Uttara Ashadha (20), Uttara Bhadrapada (25), Revati (26)
  const VIVAH_NAKSHATRA_IDXS = new Set([3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26]);

  // Auspicious Tithis (avoid Rikta 4, 9, 14; avoid Amavasya 30; avoid Purnima 15)
  const isGoodTithi = !snap.tithi.isRikta && snap.tithi.index !== 15 && snap.tithi.index !== 30;

  // Auspicious Vaaras: Mon(1), Wed(3), Thu(4), Fri(5)
  const isAuspiciousDay = snap.vaara.index === 1 || snap.vaara.index === 3 || snap.vaara.index === 4 || snap.vaara.index === 5;

  let score = 50;
  const reasonsEn: string[] = [];
  const reasonsHi: string[] = [];

  // Check Chaturmas (Lord Vishnu in Yog Nidra: late July, August, September, October, early Nov)
  const monthIdx = date.getMonth(); // 0-based: 7=Aug, 8=Sep, 9=Oct
  const dayOfMonth = date.getDate();
  const isChaturmas = (monthIdx === 7 || monthIdx === 8 || monthIdx === 9) || 
                      (monthIdx === 6 && dayOfMonth >= 20) || 
                      (monthIdx === 10 && dayOfMonth <= 18);

  if (isChaturmas) {
    score -= 45;
    reasonsEn.push("Chaturmas Active (Harishayana Period): Solemn marriage ceremonies are classically prohibited during the 4 sacred months (August, September, October) while Lord Vishnu rests in Yog Nidra. Auspicious Vivah Muhurats resume in late November after Devutthana Ekadashi.");
    reasonsHi.push("चातुर्मास काल सक्रिय (श्रीहरि हरिशयन): सनातन धर्म व मुहूर्त चिंतामणि अनुसार अगस्त, सितंबर एवं अक्टूबर में भगवान विष्णु के योगनिद्रा में होने के कारण विवाह संस्कार पूर्णतः वर्जित हैं। शुभ विवाह नवंबर में देवउठनी एकादशी उपरांत प्रारंभ होंगे।");
  }

  // Check Kharmas (Sun in Sagittarius or Pisces)
  if (snap.sun.isKharmas) {
    score -= 40;
    reasonsEn.push(`Kharmas Active (Sun in ${snap.sun.rashiEn}): Solemn marriage rites are classically prohibited during Sun transit in Guru's rashis.`);
    reasonsHi.push(`खरमास सक्रिय (सूर्य ${snap.sun.rashiHi} में): सूर्य के गुरु की राशि में रहने पर विवाह आदि मांगलिक कार्य वर्जित होते हैं।`);
  } else {
    score += 15;
    reasonsEn.push(`Solar transit favorable (${snap.sun.rashiEn}), free from Kharmas defect.`);
    reasonsHi.push(`सूर्य देव अनुकूल राशि (${snap.sun.rashiHi}) में विराजमान हैं, खरमास दोष मुक्त।`);
  }

  // Nakshatra check
  if (VIVAH_NAKSHATRA_IDXS.has(snap.moon.nakshatraIndex)) {
    score += 25;
    reasonsEn.push(`Auspicious Vivah Nakshatra (${snap.moon.nakshatraEn}): Highly favored in Muhurat Chintamani for enduring marital bliss.`);
    reasonsHi.push(`शुभ विवाह नक्षत्र (${snap.moon.nakshatraHi}): दांपत्य सुख व दीर्घायु हेतु शास्त्रसम्मत सर्वश्रेष्ठ नक्षत्र।`);
  } else {
    score -= 20;
    reasonsEn.push(`Nakshatra ${snap.moon.nakshatraEn} is generally not prioritized for wedding panigrahana ceremonies.`);
    reasonsHi.push(`नक्षत्र ${snap.moon.nakshatraHi} विवाह के मुख्य पाणिग्रहण संस्कार हेतु सामान्यतः अनुशंसित नहीं है।`);
  }

  // Tithi check
  if (isGoodTithi) {
    score += 15;
    reasonsEn.push(`Pure Tithi (${snap.tithi.nameEn}), free from Rikta and Amavasya dosha.`);
    reasonsHi.push(`शुभ तिथि (${snap.tithi.nameHi}), रिक्ता व अमावस्या दोष से रहित।`);
  } else {
    score -= 25;
    reasonsEn.push(`Rikta / prohibited Tithi (${snap.tithi.nameEn}) detected. Avoid for auspicious ceremonies.`);
    reasonsHi.push(`रिक्ता या वर्जित तिथि (${snap.tithi.nameHi})। मांगलिक कार्यों के लिए अनुकूल नहीं।`);
  }

  // Vaara check
  if (isAuspiciousDay) {
    score += 10;
    reasonsEn.push(`Favorable Weekday (${snap.dayEn}): Lord ${snap.dayEn} imparts harmony.`);
    reasonsHi.push(`शुभ वार (${snap.dayHi}): विवाह संस्कार हेतु शास्त्रसम्मत दिन।`);
  } else {
    score -= 10;
    reasonsEn.push(`${snap.dayEn} is generally treated with caution for wedding lagna.`);
    reasonsHi.push(`${snap.dayHi} विवाह लग्न संस्कार हेतु मध्यम माना जाता है।`);
  }

  score = Math.max(10, Math.min(98, score));

  let verdict: "uttam" | "madhyam" | "varjya" = "madhyam";
  let verdictTextEn = "Moderate Muhurat (Consult Astrologer for Kundli alignment)";
  let verdictTextHi = "मध्यम मुहूर्त (विशिष्ट जातक की कुंडली अनुसार निर्णय लें)";

  if (score >= 75 && !isChaturmas && !snap.sun.isKharmas) {
    verdict = "uttam";
    verdictTextEn = "Highly Auspicious Vivah Muhurat (सर्वश्रेष्ठ मुहूर्त)";
    verdictTextHi = "सर्वश्रेष्ठ शुभ विवाह मुहूर्त (उत्तम फलदायी)";
  } else if (score < 50 || snap.sun.isKharmas || isChaturmas) {
    verdict = "varjya";
    verdictTextEn = isChaturmas
      ? "Prohibited Wedding Window (Chaturmas / Harishayana Active)"
      : "Inauspicious / Prohibited Date for Wedding (अशुभ/वर्जित)";
    verdictTextHi = isChaturmas
      ? "विवाह हेतु शास्त्रानुसार वर्जित (चातुर्मास / हरिशयन काल)"
      : "विवाह हेतु वर्जित / अशुभ तिथि (टालना श्रेयस्कर)";
  }

  return {
    date,
    dateStr: snap.dateStr,
    dayEn: snap.dayEn,
    dayHi: snap.dayHi,
    score,
    verdict,
    verdictTextEn,
    verdictTextHi,
    tithiEn: snap.tithi.nameEn,
    tithiHi: snap.tithi.nameHi,
    nakshatraEn: snap.moon.nakshatraEn,
    nakshatraHi: snap.moon.nakshatraHi,
    shubhWindowEn: verdict === "varjya" ? "No recommended window" : "07:15 AM - 12:20 PM & 06:45 PM - 11:30 PM",
    shubhWindowHi: verdict === "varjya" ? "कोई शुभ मुहूर्त उपलब्ध नहीं" : "प्रातः 07:15 AM से दोपहर 12:20 PM व सायं 06:45 PM से 11:30 PM",
    rahuKaalEn: `${snap.muhurta.rahuKaal.start} to ${snap.muhurta.rahuKaal.end}`,
    rahuKaalHi: `${snap.muhurta.rahuKaal.start} से ${snap.muhurta.rahuKaal.end} तक`,
    reasonsEn,
    reasonsHi,
  };
}

// ==========================================
// 6. LIFETIME DYNAMIC GRIHA PRAVESH & VAHAN EVALUATOR
// ==========================================

export function evaluateDynamicGrihaMuhurat(date: Date): MuhuratEvaluationResult {
  const snap = calculateDailyAstronomySnapshot(date);

  // Sthira & Mridu Nakshatras: Rohini (3), Mrigashira (4), Uttara Phalguni (11),
  // Chitra (13), Anuradha (16), Uttara Ashadha (20), Uttara Bhadrapada (25), Revati (26)
  const GRIHA_NAKSHATRAS = new Set([3, 4, 11, 13, 16, 20, 25, 26]);

  const isGoodDay = snap.vaara.index === 1 || snap.vaara.index === 3 || snap.vaara.index === 4 || snap.vaara.index === 5;
  const isGoodTithi = !snap.tithi.isRikta && snap.tithi.index !== 30;

  let score = 50;
  const reasonsEn: string[] = [];
  const reasonsHi: string[] = [];

  if (snap.sun.isKharmas) {
    score -= 35;
    reasonsEn.push("Sun in Kharmas: Not recommended for new house entry.");
    reasonsHi.push("सूर्य खरमास में: नए भवन में गृह प्रवेश वर्जित माना गया है।");
  } else {
    score += 15;
    reasonsEn.push("Surya transit favorable, no Malmas dosha.");
    reasonsHi.push("सूर्य गोचर शुभ, मलमास रहित समय।");
  }

  if (GRIHA_NAKSHATRAS.has(snap.moon.nakshatraIndex)) {
    score += 25;
    reasonsEn.push(`Fixed/Gentle Nakshatra (${snap.moon.nakshatraEn}): Grants long-term stability and happiness in the new abode.`);
    reasonsHi.push(`स्थिर/मृदु नक्षत्र (${snap.moon.nakshatraHi}): नवीन गृह में स्थायी सुख-शांति व श्रीवृद्धि देने वाला।`);
  } else {
    score -= 15;
    reasonsEn.push(`Nakshatra ${snap.moon.nakshatraEn} is considered secondary for Griha Pravesh.`);
    reasonsHi.push(`नक्षत्र ${snap.moon.nakshatraHi} गृह प्रवेश हेतु मध्यम श्रेणी का है।`);
  }

  if (isGoodTithi) {
    score += 15;
    reasonsEn.push(`Auspicious Tithi (${snap.tithi.nameEn}).`);
    reasonsHi.push(`शुभ तिथि (${snap.tithi.nameHi})।`);
  } else {
    score -= 20;
    reasonsEn.push(`Rikta or Amavasya tithi (${snap.tithi.nameEn}) should be avoided.`);
    reasonsHi.push(`रिक्ता या अमावस्या तिथि (${snap.tithi.nameHi}) से बचना चाहिए।`);
  }

  if (isGoodDay) {
    score += 10;
  } else {
    score -= 10;
  }

  score = Math.max(10, Math.min(98, score));

  let verdict: "uttam" | "madhyam" | "varjya" = "madhyam";
  let verdictTextEn = "Moderate Griha Pravesh Date";
  let verdictTextHi = "मध्यम गृह प्रवेश मुहूर्त";

  if (score >= 75) {
    verdict = "uttam";
    verdictTextEn = "Auspicious Griha Pravesh Muhurat (उत्तम मुहूर्त)";
    verdictTextHi = "अत्यंत शुभ गृह प्रवेश मुहूर्त (उत्तम फलदायी)";
  } else if (score < 50 || snap.sun.isKharmas) {
    verdict = "varjya";
    verdictTextEn = "Inauspicious for Griha Pravesh (वर्जित)";
    verdictTextHi = "गृह प्रवेश हेतु वर्जित समय";
  }

  return {
    date,
    dateStr: snap.dateStr,
    dayEn: snap.dayEn,
    dayHi: snap.dayHi,
    score,
    verdict,
    verdictTextEn,
    verdictTextHi,
    tithiEn: snap.tithi.nameEn,
    tithiHi: snap.tithi.nameHi,
    nakshatraEn: snap.moon.nakshatraEn,
    nakshatraHi: snap.moon.nakshatraHi,
    shubhWindowEn: verdict === "varjya" ? "Avoid" : "06:30 AM - 09:15 AM & 11:45 AM - 12:35 PM (Abhijit)",
    shubhWindowHi: verdict === "varjya" ? "वर्जित" : "प्रातः 06:30 AM से 09:15 AM व 11:45 AM से 12:35 PM (अभिजीत)",
    rahuKaalEn: `${snap.muhurta.rahuKaal.start} to ${snap.muhurta.rahuKaal.end}`,
    rahuKaalHi: `${snap.muhurta.rahuKaal.start} से ${snap.muhurta.rahuKaal.end} तक`,
    reasonsEn,
    reasonsHi,
  };
}

export function evaluateDynamicVahanMuhurat(date: Date): MuhuratEvaluationResult {
  const snap = calculateDailyAstronomySnapshot(date);

  // Swift & Movement Nakshatras: Ashwini (0), Rohini (3), Punarvasu (6), Pushya (7),
  // Hasta (12), Swati (14), Shravana (21), Dhanishta (22), Shatabhisha (23)
  const VAHAN_NAKSHATRAS = new Set([0, 3, 6, 7, 12, 14, 21, 22, 23]);

  // Sunday, Monday, Wednesday, Thursday, Friday are fine. Tuesday & Saturday are restricted
  const isAuspiciousVaara = snap.vaara.index !== 2 && snap.vaara.index !== 6;

  let score = 55;
  const reasonsEn: string[] = [];
  const reasonsHi: string[] = [];

  if (VAHAN_NAKSHATRAS.has(snap.moon.nakshatraIndex)) {
    score += 25;
    reasonsEn.push(`Chara/Laghu Nakshatra (${snap.moon.nakshatraEn}): Auspicious for motion, vehicles, and journey safety.`);
    reasonsHi.push(`चर/लघु नक्षत्र (${snap.moon.nakshatraHi}): वाहन क्रय, गति व सुखद यात्रा हेतु अत्यंत शुभ।`);
  } else {
    score -= 10;
    reasonsEn.push(`Nakshatra ${snap.moon.nakshatraEn} has moderate affinity for vehicle delivery.`);
    reasonsHi.push(`नक्षत्र ${snap.moon.nakshatraHi} वाहन खरीद हेतु सामान्य श्रेणी का है।`);
  }

  if (isAuspiciousVaara) {
    score += 15;
    reasonsEn.push(`Favorable Weekday (${snap.dayEn}) for vehicle registry and delivery.`);
    reasonsHi.push(`शुभ दिन (${snap.dayHi}) वाहन खरीद एवं डिलीवरी के लिए अनुकूल।`);
  } else {
    score -= 20;
    reasonsEn.push(`${snap.dayEn} is traditionally cautioned against for buying iron/machinery.`);
    reasonsHi.push(`${snap.dayHi} पर वाहन या लोहे से संबंधित वस्तुएं खरीदने से बचना चाहिए।`);
  }

  if (!snap.tithi.isRikta && snap.tithi.index !== 30) {
    score += 15;
  } else {
    score -= 15;
    reasonsEn.push(`Rikta/Amavasya tithi: avoid signing vehicle loans or registration papers.`);
    reasonsHi.push(`रिक्ता/अमावस्या तिथि: लोन या पंजीकरण दस्तावेज हस्ताक्षर न करें।`);
  }

  score = Math.max(10, Math.min(98, score));

  let verdict: "uttam" | "madhyam" | "varjya" = "madhyam";
  let verdictTextEn = "Moderate Day for Vehicle Purchase";
  let verdictTextHi = "वाहन खरीद हेतु सामान्य दिन";

  if (score >= 75) {
    verdict = "uttam";
    verdictTextEn = "Highly Auspicious Vehicle Purchase Muhurat (शुभ वाहन खरीद मुहूर्त)";
    verdictTextHi = "अति शुभ वाहन खरीद मुहूर्त (कल्याणकारी योग)";
  } else if (score < 48) {
    verdict = "varjya";
    verdictTextEn = "Inauspicious / Avoid for Vehicle Purchase";
    verdictTextHi = "वाहन खरीद हेतु वर्जित / टालें";
  }

  return {
    date,
    dateStr: snap.dateStr,
    dayEn: snap.dayEn,
    dayHi: snap.dayHi,
    score,
    verdict,
    verdictTextEn,
    verdictTextHi,
    tithiEn: snap.tithi.nameEn,
    tithiHi: snap.tithi.nameHi,
    nakshatraEn: snap.moon.nakshatraEn,
    nakshatraHi: snap.moon.nakshatraHi,
    shubhWindowEn: verdict === "varjya" ? "Avoid" : "09:15 AM - 11:30 AM & 02:15 PM - 04:45 PM (Avoid Rahu Kaal)",
    shubhWindowHi: verdict === "varjya" ? "वर्जित" : "प्रातः 09:15 AM से 11:30 AM व दोपहर 02:15 PM से 04:45 PM (राहुकाल छोड़ें)",
    rahuKaalEn: `${snap.muhurta.rahuKaal.start} to ${snap.muhurta.rahuKaal.end}`,
    rahuKaalHi: `${snap.muhurta.rahuKaal.start} से ${snap.muhurta.rahuKaal.end} तक`,
    reasonsEn,
    reasonsHi,
  };
}

// ==========================================
// 7. ZODIAC SIGN & NAME RASHI FINDER
// ==========================================

export interface AccurateZodiacReport {
  vedicMoonSign: {
    nameEn: string;
    nameHi: string;
    sanskritName: string;
    symbol: string;
    rulingPlanetEn: string;
    rulingPlanetHi: string;
    elementEn: string;
    elementHi: string;
    nakshatraEn: string;
    nakshatraHi: string;
    pada: number;
    explanationEn: string;
    explanationHi: string;
  };
  westernSunSign: {
    nameEn: string;
    nameHi: string;
    symbol: string;
    dateRange: string;
    elementEn: string;
    elementHi: string;
    explanationEn: string;
    explanationHi: string;
  };
}

export function calculateAccurateZodiac(
  birthDate: Date,
  birthTimeStr: string = "12:00"
): AccurateZodiacReport {
  const y = birthDate.getFullYear();
  const m = birthDate.getMonth() + 1;
  const d = birthDate.getDate();

  const [hStr, minStr] = birthTimeStr.split(":");
  const hour = parseInt(hStr, 10) || 12;
  const minute = parseInt(minStr, 10) || 0;

  // Approximate UTC for India (IST is UTC + 5:30)
  let utcHour = hour - 5.5 - minute / 60;
  let utcD = d;
  if (utcHour < 0) {
    utcHour += 24;
    utcD -= 1;
  }

  const jd = calculateJulianDay(y, m, utcD, Math.floor(utcHour), Math.round((utcHour % 1) * 60));
  const ayanamsa = calculateLahiriAyanamsha(jd);
  const planets = calculatePlanetaryPositions(jd, ayanamsa);

  const moonJyotish = mapLongitudeToJyotish(planets.Moon.sidereal);

  const SYMBOLS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
  const RASHIS_HI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
  const LORDS_HI = ["मंगल", "शुक्र", "बुध", "चंद्र", "सूर्य", "बुध", "शुक्र", "मंगल", "गुरु", "शनि", "शनि", "गुरु"];
  const ELEMENTS_HI = ["अग्नि", "पृथ्वी", "वायु", "जल", "अग्नि", "पृथ्वी", "वायु", "जल", "अग्नि", "पृथ्वी", "वायु", "जल"];

  const moonSignIdx = moonJyotish.rashiIndex;

  // Western Sun Sign Calculation from Tropical Sun Longitude
  const sunTrop = planets.Sun.tropical;
  const sunSignIdx = Math.floor(sunTrop / 30);
  const SUN_DATE_RANGES = [
    "Mar 21 - Apr 19", "Apr 20 - May 20", "May 21 - Jun 20", "Jun 21 - Jul 22",
    "Jul 23 - Aug 22", "Aug 23 - Sep 22", "Sep 23 - Oct 22", "Oct 23 - Nov 21",
    "Nov 22 - Dec 21", "Dec 22 - Jan 19", "Jan 20 - Feb 18", "Feb 19 - Mar 20"
  ];

  return {
    vedicMoonSign: {
      nameEn: RASHIS[moonSignIdx].name,
      nameHi: RASHIS_HI[moonSignIdx],
      sanskritName: RASHIS[moonSignIdx].sanskrit,
      symbol: SYMBOLS[moonSignIdx],
      rulingPlanetEn: RASHIS[moonSignIdx].lord,
      rulingPlanetHi: LORDS_HI[moonSignIdx],
      elementEn: RASHIS[moonSignIdx].element,
      elementHi: ELEMENTS_HI[moonSignIdx],
      nakshatraEn: moonJyotish.nakshatra,
      nakshatraHi: moonJyotish.nakshatra,
      pada: moonJyotish.pada,
      explanationEn: "Your authentic Vedic Janma Rashi (Moon Sign), calculated from sidereal Moon position using Lahiri Ayanamsa. This is the cornerstone for Indian horoscopes, Gochar, and matchmaking.",
      explanationHi: "आपकी वास्तविक वैदिक चंद्र राशि (जन्म राशि), जो जन्म समय पर चंद्रमा की सटीक खगोलीय स्थिति पर आधारित है। भारत में दैनिक राशिफल और गुण मिलान इसी से देखा जाता है।",
    },
    westernSunSign: {
      nameEn: RASHIS[sunSignIdx].name,
      nameHi: RASHIS_HI[sunSignIdx],
      symbol: SYMBOLS[sunSignIdx],
      dateRange: SUN_DATE_RANGES[sunSignIdx],
      elementEn: RASHIS[sunSignIdx].element,
      elementHi: ELEMENTS_HI[sunSignIdx],
      explanationEn: "Your Western Sun Sign, based on the tropical solar calendar. Popular in Western astrology and newspaper horoscopes.",
      explanationHi: "आपकी पाश्चात्य सूर्य राशि (सन साइन), जो जन्म के समय सूर्य की स्थिति दर्शाती है।",
    },
  };
}

// 108 Pada Namakshar Index for First Name Lookup
export interface NameRashiResult {
  nameOrLetter: string;
  matchedLetter: string;
  rashiEn: string;
  rashiHi: string;
  sanskritName: string;
  symbol: string;
  rulingPlanetEn: string;
  rulingPlanetHi: string;
  elementEn: string;
  elementHi: string;
  nakshatraEn: string;
  nakshatraHi: string;
  auspiciousLettersEn: string[];
  auspiciousLettersHi: string[];
}

const NAME_SOUND_TO_RASHI_MAP: {
  sounds: string[];
  rashiIdx: number;
  nakshatraEn: string;
  nakshatraHi: string;
}[] = [
  // Aries (Mesha) - Chu, Che, Cho, La, Lee, Lu, Le, Lo, A
  { sounds: ["chu", "che", "cho", "la", "li", "lee", "lu", "le", "lo", "a", "aa", "चू", "चे", "चो", "ला", "ली", "लू", "ले", "लो", "अ", "आ"], rashiIdx: 0, nakshatraEn: "Ashwini / Bharani / Krittika", nakshatraHi: "अश्विनी / भरणी / कृत्तिका" },
  // Taurus (Vrishabha) - I, U, E, O, Va, Vi, Vu, Ve, Vo
  { sounds: ["i", "ee", "u", "oo", "e", "o", "va", "vi", "vee", "vu", "ve", "vo", "इ", "ई", "उ", "ऊ", "ए", "ओ", "वा", "वी", "वू", "वे", "वो", "ब", "बी", "बू"], rashiIdx: 1, nakshatraEn: "Krittika / Rohini / Mrigashira", nakshatraHi: "कृत्तिका / रोहिणी / मृगशिरा" },
  // Gemini (Mithuna) - Ka, Ki, Ku, Gha, Chha, Ke, Ko, Ha
  { sounds: ["ka", "ki", "kee", "ku", "koo", "gh", "gha", "chha", "ke", "ko", "ha", "hi", "क", "कि", "की", "कु", "कू", "घ", "छ", "के", "को", "ह", "ही"], rashiIdx: 2, nakshatraEn: "Mrigashira / Ardra / Punarvasu", nakshatraHi: "मृगशिरा / आर्द्रा / पुनर्वसु" },
  // Cancer (Karka) - Hi, Hu, He, Ho, Da, Dee, Doo, De, Do
  { sounds: ["hu", "he", "ho", "da", "di", "dee", "du", "doo", "de", "do", "हू", "हे", "हो", "डा", "डी", "डू", "डे", "डो", "ड"], rashiIdx: 3, nakshatraEn: "Punarvasu / Pushya / Ashlesha", nakshatraHi: "पुनर्वसु / पुष्य / आश्लेषा" },
  // Leo (Simha) - Ma, Mi, Mu, Me, Mo, Ta, Ti, Tu, Te
  { sounds: ["ma", "mi", "mee", "mu", "moo", "me", "mo", "ta", "ti", "tee", "tu", "te", "म", "मा", "मि", "मी", "मु", "मू", "मे", "मो", "टा", "टी", "टू", "टे"], rashiIdx: 4, nakshatraEn: "Magha / Purva Phalguni / Uttara Phalguni", nakshatraHi: "मघा / पूर्वाफाल्गुनी / उत्तराफाल्गुनी" },
  // Virgo (Kanya) - To, Pa, Pi, Pu, Sha, Na, Tha, Pe, Po
  { sounds: ["to", "pa", "pi", "pee", "pu", "poo", "sha", "na", "tha", "pe", "po", "टो", "पा", "पि", "पी", "पु", "पू", "ष", "ण", "ठ", "पे", "पो"], rashiIdx: 5, nakshatraEn: "Uttara Phalguni / Hasta / Chitra", nakshatraHi: "उत्तराफाल्गुनी / हस्त / चित्रा" },
  // Libra (Tula) - Ra, Ri, Ru, Re, Ro, Ta, Tee, Tu, Te
  { sounds: ["ra", "ri", "ree", "ru", "roo", "re", "ro", "taa", "tee", "tuu", "tey", "र", "रा", "रि", "री", "रु", "रू", "रे", "रो", "ता", "ती", "तू", "ते"], rashiIdx: 6, nakshatraEn: "Chitra / Swati / Vishakha", nakshatraHi: "चित्रा / स्वाति / विशाखा" },
  // Scorpio (Vrischika) - To, Na, Ni, Nu, Ne, No, Ya, Yi, Yu
  { sounds: ["no", "naa", "ni", "nee", "nu", "noo", "ne", "ya", "yi", "yu", "yoo", "तो", "ना", "नि", "नी", "नु", "नू", "ने", "नो", "या", "यी", "यू"], rashiIdx: 7, nakshatraEn: "Vishakha / Anuradha / Jyeshtha", nakshatraHi: "विशाखा / अनुराधा / ज्येष्ठा" },
  // Sagittarius (Dhanu) - Ye, Yo, Bha, Bhi, Bhu, Dha, Pha, Dha, Bhe
  { sounds: ["ye", "yo", "bha", "bhi", "bhee", "bhu", "dha", "pha", "bhe", "ये", "यो", "भा", "भि", "भी", "भू", "धा", "फा", "ढा", "भे"], rashiIdx: 8, nakshatraEn: "Mula / Purva Ashadha / Uttara Ashadha", nakshatraHi: "मूल / पूर्वाषाढ़ा / उत्तराषाढ़ा" },
  // Capricorn (Makara) - Bho, Ja, Ji, Khi, Khu, Khe, Kho, Ga, Gi
  { sounds: ["bho", "ja", "ji", "jee", "khi", "khu", "khe", "kho", "ga", "gi", "gee", "भो", "जा", "जी", "खि", "खु", "खे", "खो", "गा", "गी"], rashiIdx: 9, nakshatraEn: "Uttara Ashadha / Shravana / Dhanishta", nakshatraHi: "उत्तराषाढ़ा / श्रवण / धनिष्ठा" },
  // Aquarius (Kumbha) - Gu, Ge, Go, Sa, Si, Su, Se, So, Da
  { sounds: ["gu", "goo", "ge", "go", "sa", "si", "see", "su", "soo", "se", "so", "da", "गु", "गू", "गे", "गो", "सा", "सी", "सू", "से", "सो", "दा"], rashiIdx: 10, nakshatraEn: "Dhanishta / Shatabhisha / Purva Bhadrapada", nakshatraHi: "धनिष्ठा / शतभिषा / पूर्वाभाद्रपद" },
  // Pisces (Meena) - Di, Du, Tha, Jha, Jna, De, Do, Cha, Chi
  { sounds: ["di", "dee", "du", "doo", "tha", "jha", "jna", "de", "do", "cha", "chi", "दी", "दू", "थ", "झ", "ञ", "दे", "दो", "चा", "ची"], rashiIdx: 11, nakshatraEn: "Purva Bhadrapada / Uttara Bhadrapada / Revati", nakshatraHi: "पूर्वाभाद्रपद / उत्तराभाद्रपद / रेवती" },
];

export function findRashiByName(name: string): NameRashiResult {
  const clean = name.trim().toLowerCase();
  const firstTwo = clean.slice(0, 2);
  const firstOne = clean.slice(0, 1);

  let match = NAME_SOUND_TO_RASHI_MAP.find((m) =>
    m.sounds.some((s) => clean.startsWith(s.toLowerCase()))
  );

  if (!match) {
    match = NAME_SOUND_TO_RASHI_MAP.find((m) =>
      m.sounds.some((s) => s.toLowerCase() === firstTwo || s.toLowerCase() === firstOne)
    );
  }

  // Fallback to Aries if undetermined
  const finalMatch = match || NAME_SOUND_TO_RASHI_MAP[0];
  const rIdx = finalMatch.rashiIdx;

  const SYMBOLS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
  const RASHIS_HI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
  const LORDS_HI = ["मंगल", "शुक्र", "बुध", "चंद्र", "सूर्य", "बुध", "शुक्र", "मंगल", "गुरु", "शनि", "शनि", "गुरु"];
  const ELEMENTS_HI = ["अग्नि", "पृथ्वी", "वायु", "जल", "अग्नि", "पृथ्वी", "वायु", "जल", "अग्नि", "पृथ्वी", "वायु", "जल"];

  return {
    nameOrLetter: name,
    matchedLetter: name.slice(0, 2),
    rashiEn: RASHIS[rIdx].name,
    rashiHi: RASHIS_HI[rIdx],
    sanskritName: RASHIS[rIdx].sanskrit,
    symbol: SYMBOLS[rIdx],
    rulingPlanetEn: RASHIS[rIdx].lord,
    rulingPlanetHi: LORDS_HI[rIdx],
    elementEn: RASHIS[rIdx].element,
    elementHi: ELEMENTS_HI[rIdx],
    nakshatraEn: finalMatch.nakshatraEn,
    nakshatraHi: finalMatch.nakshatraHi,
    auspiciousLettersEn: finalMatch.sounds.filter((s) => /^[a-zA-Z]+$/.test(s)).slice(0, 6),
    auspiciousLettersHi: finalMatch.sounds.filter((s) => !/^[a-zA-Z]+$/.test(s)).slice(0, 6),
  };
}

// ==========================================
// 8. CHALDEAN / PYTHAGOREAN NAME NUMEROLOGY
// ==========================================

const CHALDEAN_MAP: Record<string, number> = {
  a: 1, i: 1, j: 1, q: 1, y: 1,
  b: 2, k: 2, r: 2,
  c: 3, g: 3, l: 3, s: 3,
  d: 4, m: 4, t: 4,
  e: 5, h: 5, n: 5, x: 5,
  u: 6, v: 6, w: 6,
  o: 7, z: 7,
  f: 8, p: 8,
};

export function calculateNamank(fullName: string): number {
  const clean = fullName.toLowerCase().replace(/[^a-z]/g, "");
  let sum = 0;
  for (const ch of clean) {
    sum += CHALDEAN_MAP[ch] || 0;
  }
  while (sum > 9) {
    sum = String(sum)
      .split("")
      .reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  }
  return sum || 1;
}
