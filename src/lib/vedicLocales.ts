/**
 * Vedic Astrology Localization Helpers (English & Hindi)
 * Complete canonical translations for Grahas, Rashis, Nakshatras, Bhavas, Gunas & Doshas.
 */

export type Lang = "en" | "hi";

export interface PlanetLocale {
  en: string;
  hi: string;
  sanskrit: string;
  lordOf?: string;
}

export const PLANETS_LOCALE: Record<string, PlanetLocale> = {
  Sun: { en: "Sun", hi: "सूर्य", sanskrit: "Surya" },
  Moon: { en: "Moon", hi: "चन्द्र", sanskrit: "Chandra" },
  Mars: { en: "Mars", hi: "मंगल", sanskrit: "Mangal" },
  Mercury: { en: "Mercury", hi: "बुध", sanskrit: "Budha" },
  Jupiter: { en: "Jupiter", hi: "गुरु (बृहस्पति)", sanskrit: "Brihaspati" },
  Venus: { en: "Venus", hi: "शुक्र", sanskrit: "Shukra" },
  Saturn: { en: "Saturn", hi: "शनि", sanskrit: "Shani" },
  Rahu: { en: "Rahu", hi: "राहु", sanskrit: "Rahu" },
  Ketu: { en: "Ketu", hi: "केतु", sanskrit: "Ketu" },
  Ascendant: { en: "Ascendant (Lagna)", hi: "लग्न", sanskrit: "Lagna" },
  Lagna: { en: "Ascendant (Lagna)", hi: "लग्न", sanskrit: "Lagna" },
  Uranus: { en: "Uranus", hi: "अरुण", sanskrit: "Arun" },
  Neptune: { en: "Neptune", hi: "वरुण", sanskrit: "Varun" },
  Pluto: { en: "Pluto", hi: "यम", sanskrit: "Yama" },
};

export interface RashiLocale {
  en: string;
  hi: string;
  sanskrit: string;
  lord: { en: string; hi: string };
  symbol: string;
  element: { en: string; hi: string };
}

export const RASHIS_LOCALE: Record<string, RashiLocale> = {
  Aries: {
    en: "Aries",
    hi: "मेष",
    sanskrit: "Mesha",
    lord: { en: "Mars", hi: "मंगल" },
    symbol: "♈",
    element: { en: "Fire", hi: "अग्नि" },
  },
  Taurus: {
    en: "Taurus",
    hi: "वृषभ",
    sanskrit: "Vrishabha",
    lord: { en: "Venus", hi: "शुक्र" },
    symbol: "♉",
    element: { en: "Earth", hi: "पृथ्वी" },
  },
  Gemini: {
    en: "Gemini",
    hi: "मिथुन",
    sanskrit: "Mithuna",
    lord: { en: "Mercury", hi: "बुध" },
    symbol: "♊",
    element: { en: "Air", hi: "वायु" },
  },
  Cancer: {
    en: "Cancer",
    hi: "कर्क",
    sanskrit: "Karka",
    lord: { en: "Moon", hi: "चन्द्र" },
    symbol: "♋",
    element: { en: "Water", hi: "जल" },
  },
  Leo: {
    en: "Leo",
    hi: "सिंह",
    sanskrit: "Simha",
    lord: { en: "Sun", hi: "सूर्य" },
    symbol: "♌",
    element: { en: "Fire", hi: "अग्नि" },
  },
  Virgo: {
    en: "Virgo",
    hi: "कन्या",
    sanskrit: "Kanya",
    lord: { en: "Mercury", hi: "बुध" },
    symbol: "♍",
    element: { en: "Earth", hi: "पृथ्वी" },
  },
  Libra: {
    en: "Libra",
    hi: "तुला",
    sanskrit: "Tula",
    lord: { en: "Venus", hi: "शुक्र" },
    symbol: "♎",
    element: { en: "Air", hi: "वायु" },
  },
  Scorpio: {
    en: "Scorpio",
    hi: "वृश्चिक",
    sanskrit: "Vrishchika",
    lord: { en: "Mars", hi: "मंगल" },
    symbol: "♏",
    element: { en: "Water", hi: "जल" },
  },
  Sagittarius: {
    en: "Sagittarius",
    hi: "धनु",
    sanskrit: "Dhanu",
    lord: { en: "Jupiter", hi: "गुरु" },
    symbol: "♐",
    element: { en: "Fire", hi: "अग्नि" },
  },
  Capricorn: {
    en: "Capricorn",
    hi: "मकर",
    sanskrit: "Makara",
    lord: { en: "Saturn", hi: "शनि" },
    symbol: "♑",
    element: { en: "Earth", hi: "पृथ्वी" },
  },
  Aquarius: {
    en: "Aquarius",
    hi: "कुंभ",
    sanskrit: "Kumbha",
    lord: { en: "Saturn", hi: "शनि" },
    symbol: "♒",
    element: { en: "Air", hi: "वायु" },
  },
  Pisces: {
    en: "Pisces",
    hi: "मीन",
    sanskrit: "Meena",
    lord: { en: "Jupiter", hi: "गुरु" },
    symbol: "♓",
    element: { en: "Water", hi: "जल" },
  },
};

export const NAKSHATRAS_LOCALE: Record<string, { en: string; hi: string }> = {
  Ashwini: { en: "Ashwini", hi: "अश्विनी" },
  Bharani: { en: "Bharani", hi: "भरणी" },
  Krittika: { en: "Krittika", hi: "कृत्तिका" },
  Rohini: { en: "Rohini", hi: "रोहिणी" },
  Mrigashira: { en: "Mrigashira", hi: "मृगशिरा" },
  Ardra: { en: "Ardra", hi: "आर्द्रा" },
  Punarvasu: { en: "Punarvasu", hi: "पुनर्वसु" },
  Pushya: { en: "Pushya", hi: "पुष्य" },
  Ashlesha: { en: "Ashlesha", hi: "आश्लेषा" },
  Magha: { en: "Magha", hi: "मघा" },
  PurvaPhalguni: { en: "Purva Phalguni", hi: "पूर्वाफाल्गुनी" },
  "Purva Phalguni": { en: "Purva Phalguni", hi: "पूर्वाफाल्गुनी" },
  UttaraPhalguni: { en: "Uttara Phalguni", hi: "उत्तराफाल्गुनी" },
  "Uttara Phalguni": { en: "Uttara Phalguni", hi: "उत्तराफाल्गुनी" },
  Hasta: { en: "Hasta", hi: "हस्त" },
  Chitra: { en: "Chitra", hi: "चित्रा" },
  Swati: { en: "Swati", hi: "स्वाति" },
  Vishakha: { en: "Vishakha", hi: "विशाखा" },
  Anuradha: { en: "Anuradha", hi: "अनुराधा" },
  Jyeshtha: { en: "Jyeshtha", hi: "ज्येष्ठा" },
  Mula: { en: "Mula", hi: "मूल" },
  PurvaAshadha: { en: "Purva Ashadha", hi: "पूर्वाषाढ़ा" },
  "Purva Ashadha": { en: "Purva Ashadha", hi: "पूर्वाषाढ़ा" },
  UttaraAshadha: { en: "Uttara Ashadha", hi: "उत्तराषाढ़ा" },
  "Uttara Ashadha": { en: "Uttara Ashadha", hi: "उत्तराषाढ़ा" },
  Shravana: { en: "Shravana", hi: "श्रवण" },
  Dhanishta: { en: "Dhanishta", hi: "धनिष्ठा" },
  Shatabhisha: { en: "Shatabhisha", hi: "शतभिषा" },
  PurvaBhadrapada: { en: "Purva Bhadrapada", hi: "पूर्वाभाद्रपद" },
  "Purva Bhadrapada": { en: "Purva Bhadrapada", hi: "पूर्वाभाद्रपद" },
  UttaraBhadrapada: { en: "Uttara Bhadrapada", hi: "उत्तराभाद्रपद" },
  "Uttara Bhadrapada": { en: "Uttara Bhadrapada", hi: "उत्तराभाद्रपद" },
  Revati: { en: "Revati", hi: "रेवती" },
};

export const BHAVAS_LOCALE: Record<number, { en: string; hi: string; meaning: { en: string; hi: string } }> = {
  1: { en: "1st House (Lagna / Tanu Bhava)", hi: "प्रथम भाव (तनु / लग्न भाव)", meaning: { en: "Self, Personality, Physical Body, Vitality", hi: "स्वयं, व्यक्तित्व, शारीरिक गठन, आरोग्य" } },
  2: { en: "2nd House (Dhana Bhava)", hi: "द्वितीय भाव (धन / कुटुंब भाव)", meaning: { en: "Wealth, Family, Speech, Assets, Food", hi: "धन, कुटुंब, वाणी, संचित संपत्ति, प्राथमिक विद्या" } },
  3: { en: "3rd House (Sahaja / Bhratri Bhava)", hi: "तृतीय भाव (सहज / पराक्रम भाव)", meaning: { en: "Courage, Siblings, Communication, Short Travel", hi: "पराक्रम, छोटे भाई-बहन, संवाद, लघु यात्राएं" } },
  4: { en: "4th House (Sukha / Matri Bhava)", hi: "चतुर्थ भाव (सुख / मातृ भाव)", meaning: { en: "Mother, Home, Happiness, Vehicles, Land", hi: "माता, गृह, सुख, वाहन, भूमि, मानसिक शांति" } },
  5: { en: "5th House (Putra / Buddhi Bhava)", hi: "पंचम भाव (पुत्र / बुद्धि भाव)", meaning: { en: "Intelligence, Children, Past Karma, Creativity, Romance", hi: "संतान, बुद्धि, पूर्वपुण्य, रचनात्मकता, उच्च शिक्षा" } },
  6: { en: "6th House (Ripu / Roga Bhava)", hi: "षष्ठ भाव (रिपु / रोग भाव)", meaning: { en: "Health, Debts, Enemies, Service, Daily Work", hi: "शत्रु, रोग, ऋण, सेवा, प्रतियोगिता, संघर्ष" } },
  7: { en: "7th House (Kalatra / Jaya Bhava)", hi: "सप्तम भाव (कलत्र / जाया भाव)", meaning: { en: "Spouse, Marriage, Business Partnerships, Public Life", hi: "जीवनसाथी, विवाह, व्यापारिक साझेदारी, जनसंपर्क" } },
  8: { en: "8th House (Ayur / Randhra Bhava)", hi: "अष्टम भाव (आयु / रंध्र भाव)", meaning: { en: "Longevity, Transformation, Occult, Sudden Events", hi: "दीर्घायु, परिवर्तन, गूढ़ रहस्य, वसीयत, आकस्मिक घटनाएं" } },
  9: { en: "9th House (Dharma / Bhagya Bhava)", hi: "नवम भाव (धर्म / भाग्य भाव)", meaning: { en: "Luck, Higher Wisdom, Father, Long Pilgrimages, Dharma", hi: "भाग्य, धर्म, गुरु, पिता, उच्च ज्ञान, तीर्थयात्रा" } },
  10: { en: "10th House (Karma Bhava)", hi: "दशम भाव (कर्म भाव)", meaning: { en: "Career, Status, Fame, Leadership, Father's Honour", hi: "आजीविका, पद-प्रतिष्ठा, कीर्ति, कर्मक्षेत्र, नेतृत्व" } },
  11: { en: "11th House (Labha Bhava)", hi: "एकादश भाव (लाभ भाव)", meaning: { en: "Gains, Desires, Elder Siblings, Professional Network", hi: "आमदनी, लाभ, बड़े भाई-बहन, मित्र-मंडली, मनोकामना सिद्धि" } },
  12: { en: "12th House (Vyaya Bhava)", hi: "द्वादश भाव (व्यय / मोक्ष भाव)", meaning: { en: "Expenditure, Foreign Travel, Spiritual Liberation, Sleep", hi: "व्यय, विदेश प्रवास, मोक्ष, अस्पताल, शयन सुख" } },
};

export const ASHTAKOOTA_LOCALE: Record<string, { en: string; hi: string; max: number; aspect: { en: string; hi: string } }> = {
  varna: {
    en: "Varna",
    hi: "वर्ण",
    max: 1,
    aspect: { en: "Spiritual / Work Temperament", hi: "कार्य प्रवृत्ति एवं आध्यात्मिक अनुकूलता" },
  },
  vashya: {
    en: "Vashya",
    hi: "वश्य",
    max: 2,
    aspect: { en: "Mutual Dominance & Magnetism", hi: "पारस्परिक प्रभाव व आकर्षण" },
  },
  tara: {
    en: "Tara",
    hi: "तारा",
    max: 3,
    aspect: { en: "Destiny, Health & Longevity", hi: "भाग्य, स्वास्थ्य एवं दीर्घायु" },
  },
  yoni: {
    en: "Yoni",
    hi: "योनि",
    max: 4,
    aspect: { en: "Biological & Intimacy Compatibility", hi: "शारीरिक आकर्षण एवं वैवाहिक अनुकूलता" },
  },
  grahaMaitri: {
    en: "Graha Maitri",
    hi: "ग्रह मैत्री",
    max: 5,
    aspect: { en: "Psychological Rapport & Mental Friendship", hi: "मानसिक सामंजस्य व बौद्धिक मित्रता" },
  },
  gana: {
    en: "Gana",
    hi: "गण",
    max: 6,
    aspect: { en: "Temperament & Nature (Deva, Manushya, Rakshasa)", hi: "स्वभाव व जीवन शैली (देव, मनुष्य, राक्षस)" },
  },
  bhakoot: {
    en: "Bhakoot",
    hi: "भकूट",
    max: 7,
    aspect: { en: "Family Welfare, Emotional Bond & Prosperity", hi: "पारिवारिक समृद्धि व भावनात्मक एकात्मकता" },
  },
  nadi: {
    en: "Nadi",
    hi: "नाड़ी",
    max: 8,
    aspect: { en: "Genetic Compatibility, Health & Progeny", hi: "आनुवंशिकी, स्वास्थ्य व संतान सुख" },
  },
};

export const PLANET_STATES_LOCALE: Record<string, { en: string; hi: string }> = {
  Retrograde: { en: "Retrograde (R)", hi: "वक्री" },
  Direct: { en: "Direct", hi: "मार्गी" },
  Combust: { en: "Combust", hi: "अस्त" },
  Exalted: { en: "Exalted", hi: "उच्च" },
  Debilitated: { en: "Debilitated", hi: "नीच" },
  OwnSign: { en: "Own Sign", hi: "स्वराशि" },
  Friendly: { en: "Friendly", hi: "मित्र राशि" },
  Neutral: { en: "Neutral", hi: "सम राशि" },
  Enemy: { en: "Enemy", hi: "शत्रु राशि" },
};

export const DOSHAS_LOCALE: Record<string, { en: string; hi: string; desc: { en: string; hi: string } }> = {
  manglik: {
    en: "Manglik Dosha (Kuja Dosha)",
    hi: "मांगलिक दोष (भौम दोष)",
    desc: {
      en: "Placement of Mars in houses 1, 2, 4, 7, 8, or 12 influencing marital harmony.",
      hi: "लग्न, द्वितीय, चतुर्थ, सप्तम, अष्टम या द्वादश भाव में मंगल की स्थिति जो वैवाहिक सुख को प्रभावित करती है।",
    },
  },
  sadeSati: {
    en: "Shani Sade Sati",
    hi: "शनि साढ़े साती",
    desc: {
      en: "Saturn transiting 12th, 1st and 2nd houses from natal Moon (7.5-year developmental cycle).",
      hi: "जन्म चंद्र से 12वें, लग्न व द्वितीय भाव में शनि का 7.5 वर्षों का गोचर।",
    },
  },
  kaalSarp: {
    en: "Kaal Sarp Dosha",
    hi: "कालसर्प दोष",
    desc: {
      en: "All seven primary planets hemmed between Rahu and Ketu axis.",
      hi: "राहु और केतु की धुरी के बीच सभी सातों ग्रहों का स्थित होना।",
    },
  },
  pitra: {
    en: "Pitra Dosha",
    hi: "पितृ दोष",
    desc: {
      en: "Ancestral karmic debt indicated by affliction to Sun, 9th house or Jupiter.",
      hi: "सूर्य, नवम भाव अथवा गुरु की युति से परिलक्षित पूर्वजों का कर्मिक ऋण।",
    },
  },
};

/** Utility helpers */
export function getPlanetName(name: string, lang: Lang = "en"): string {
  const norm = name.trim();
  const match = PLANETS_LOCALE[norm];
  if (match) return lang === "hi" ? match.hi : match.en;
  return norm;
}

export function getRashiName(rashi: string, lang: Lang = "en"): string {
  const norm = rashi.trim();
  const match = RASHIS_LOCALE[norm];
  if (match) return lang === "hi" ? match.hi : match.en;
  return norm;
}

export function getNakshatraName(nak: string, lang: Lang = "en"): string {
  const norm = nak.trim();
  const match = NAKSHATRAS_LOCALE[norm];
  if (match) return lang === "hi" ? match.hi : match.en;
  return norm;
}

export function getHouseName(houseNum: number, lang: Lang = "en"): string {
  const match = BHAVAS_LOCALE[houseNum];
  if (match) return lang === "hi" ? match.hi : match.en;
  return `House ${houseNum}`;
}

export function getGunaName(koota: string, lang: Lang = "en"): string {
  const match = ASHTAKOOTA_LOCALE[koota];
  if (match) return lang === "hi" ? match.hi : match.en;
  return koota;
}
