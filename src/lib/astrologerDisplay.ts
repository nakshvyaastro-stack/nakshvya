/**
 * Bidirectional EN <-> HI display helpers for dynamic Astrologer fields
 * (specialties, languages, hometown) so onboarded astrologers adapt cleanly
 * when the user switches platform language.
 */

const SPECIALTY_PAIRS: Array<[string, string]> = [
  ["love & marriage", "प्रेम और विवाह"],
  ["love and marriage", "प्रेम और विवाह"],
  ["love problem", "प्रेम समस्या"],
  ["love", "प्रेम"],
  ["marriage", "विवाह"],
  ["kundli milan", "कुंडली मिलान"],
  ["kundli matching", "कुंडली मिलान"],
  ["kundli dosh", "कुंडली दोष"],
  ["kundli reading", "कुंडली विश्लेषण"],
  ["kundli", "कुंडली"],
  ["vedic astrology", "वैदिक ज्योतिष"],
  ["vedic jyotish", "वैदिक ज्योतिष"],
  ["jyotish", "ज्योतिष"],
  ["career", "करियर"],
  ["career & job", "करियर और नौकरी"],
  ["job", "नौकरी"],
  ["business", "व्यापार"],
  ["finance", "वित्त"],
  ["wealth", "धन और समृद्धि"],
  ["health", "स्वास्थ्य"],
  ["education", "शिक्षा"],
  ["tarot", "टैरो"],
  ["tarot reading", "टैरो रीडिंग"],
  ["numerology", "अंक ज्योतिष"],
  ["vastu", "वास्तु शास्त्र"],
  ["palmistry", "हस्तरेखा"],
  ["prashna", "प्रश्न शास्त्र"],
  ["gemology", "रत्न विज्ञान"],
  ["remedies", "उपाय"],
  ["muhurat", "मुहूर्त"],
  ["relationship", "रिश्ते"],
  ["family", "परिवार"],
  ["childbirth", "संतान सुख"],
  ["mangal dosha", "मंगल दोष"],
  ["sade sati", "साढ़ेसाती"],
  ["lal kitab", "लाल किताब"],
  ["kp astrology", "केपी ज्योतिष"],
];

const LANGUAGE_PAIRS: Array<[string, string]> = [
  ["hindi", "हिन्दी"],
  ["english", "अंग्रेज़ी"],
  ["sanskrit", "संस्कृत"],
  ["marathi", "मराठी"],
  ["gujarati", "गुजराती"],
  ["punjabi", "पंजाबी"],
  ["bengali", "बंगाली"],
  ["tamil", "तमिल"],
  ["telugu", "तेलुगु"],
  ["kannada", "कन्नड़"],
  ["malayalam", "मलयालम"],
  ["odia", "ओड़िया"],
  ["bhojpuri", "भोजपुरी"],
  ["rajasthani", "राजस्थानी"],
  ["hinglish", "हिंग्लिश"],
];

function translateTerm(
  raw: string,
  pairs: Array<[string, string]>,
  isHi: boolean
): string {
  const trimmed = raw.trim();
  if (!trimmed) return trimmed;
  const lower = trimmed.toLowerCase();

  for (const [en, hi] of pairs) {
    if (isHi && lower === en) return hi;
    if (!isHi && (trimmed === hi || lower === hi.toLowerCase())) {
      return en.replace(/\b\w/g, (ch) => ch.toUpperCase());
    }
  }
  return trimmed;
}

export function localizeSpecialty(raw: string, isHi: boolean): string {
  return translateTerm(raw, SPECIALTY_PAIRS, isHi);
}

export function localizeLanguage(raw: string, isHi: boolean): string {
  return translateTerm(raw, LANGUAGE_PAIRS, isHi);
}

export function localizeList(
  items: string[] | undefined,
  fn: (s: string, isHi: boolean) => string,
  isHi: boolean
): string[] {
  if (!Array.isArray(items)) return [];
  return items.map((item) => fn(item, isHi));
}
