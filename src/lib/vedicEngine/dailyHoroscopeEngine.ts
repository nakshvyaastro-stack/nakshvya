/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Vedic Daily Horoscope (Dainik Rashifal) Gochara Engine
 * Implements classical Chandra Gochara (Moon Transit) according to
 * Phaladeepika (Ch. 26), Brihat Parashara Hora Shastra, and Surya Siddhanta.
 * 
 * Pure deterministic mathematical calculation — 100% free, zero external API cost.
 */

import {
  calculateJulianDay,
  calculateLahiriAyanamsha,
  calculatePlanetaryPositions,
  mapLongitudeToJyotish,
  RASHIS,
} from "./calculationEngine";
import { calculateVaara } from "./panchangaEngine";

export interface SignForecast {
  sign: string;           // English (e.g. "Aries")
  hindi: string;          // Hindi short (e.g. "Mesh")
  sanskrit: string;       // Sanskrit (e.g. "Mesha")
  symbol: string;         // Unicode symbol (e.g. "♈")
  dates: string;          // Standard date span
  element: "Fire" | "Earth" | "Air" | "Water";
  rashiLord: string;      // Ruling planet
  transitHouse: number;   // 1 to 12 (Moon's house from this sign)
  transitHouseName: string; // Vedic Bhava name (e.g. "Karma Bhava")
  transitHouseNameHi: string;
  transitSummary: string; // Brief one-line transit status
  transitSummaryHi: string;
  overview: string;
  overviewHi: string;
  career: string;
  careerHi: string;
  love: string;
  loveHi: string;
  health: string;
  healthHi: string;
  finance: string;
  financeHi: string;
  luckyNumber: number;
  luckyColor: string;
  luckyColorHi: string;
  luckyHours: string;
  scores: {
    career: number;
    love: number;
    finance: number;
    health: number;
  };
}

export interface DailyHoroscopeResult {
  date: string;
  isoDate: string;
  vaara: string;
  vaaraLord: string;
  transitingMoon: {
    rashi: string;
    rashiEnglish: string;
    nakshatra: string;
    nakshatraLord: string;
    pada: number;
    degree: string;
  };
  transitingSun: {
    rashi: string;
    rashiEnglish: string;
  };
  transitingJupiter: {
    rashi: string;
    rashiEnglish: string;
  };
  predictions: Record<string, SignForecast>;
}

// Canonical Sign metadata
export const SIGN_METADATA = [
  { name: "Aries", hindi: "Mesh", sanskrit: "Mesha", dates: "Mar 21 - Apr 19", element: "Fire", symbol: "♈", lord: "Mars" },
  { name: "Taurus", hindi: "Vrishabh", sanskrit: "Vrishabha", dates: "Apr 20 - May 20", element: "Earth", symbol: "♉", lord: "Venus" },
  { name: "Gemini", hindi: "Mithun", sanskrit: "Mithuna", dates: "May 21 - Jun 20", element: "Air", symbol: "♊", lord: "Mercury" },
  { name: "Cancer", hindi: "Kark", sanskrit: "Karka", dates: "Jun 21 - Jul 22", element: "Water", symbol: "♋", lord: "Moon" },
  { name: "Leo", hindi: "Singh", sanskrit: "Simha", dates: "Jul 23 - Aug 22", element: "Fire", symbol: "♌", lord: "Sun" },
  { name: "Virgo", hindi: "Kanya", sanskrit: "Kanya", dates: "Aug 23 - Sep 22", element: "Earth", symbol: "♍", lord: "Mercury" },
  { name: "Libra", hindi: "Tula", sanskrit: "Tula", dates: "Sep 23 - Oct 22", element: "Air", symbol: "♎", lord: "Venus" },
  { name: "Scorpio", hindi: "Vrischika", sanskrit: "Vrischika", dates: "Oct 23 - Nov 21", element: "Water", symbol: "♏", lord: "Mars" },
  { name: "Sagittarius", hindi: "Dhanu", sanskrit: "Dhanu", dates: "Nov 22 - Dec 21", element: "Fire", symbol: "♐", lord: "Jupiter" },
  { name: "Capricorn", hindi: "Makar", sanskrit: "Makara", dates: "Dec 22 - Jan 19", element: "Earth", symbol: "♑", lord: "Saturn" },
  { name: "Aquarius", hindi: "Kumbh", sanskrit: "Kumbha", dates: "Jan 20 - Feb 18", element: "Air", symbol: "♒", lord: "Saturn" },
  { name: "Pisces", hindi: "Meen", sanskrit: "Meena", dates: "Feb 19 - Mar 20", element: "Water", symbol: "♓", lord: "Jupiter" },
] as const;

// Classical Bhava definitions & Phala templates (Phaladeepika Ch. 26)
interface HousePhala {
  nameEn: string;
  nameHi: string;
  themeEn: string;
  themeHi: string;
  baseScores: { career: number; love: number; finance: number; health: number };
  careerText: { en: string; hi: string };
  loveText: { en: string; hi: string };
  financeText: { en: string; hi: string };
  healthText: { en: string; hi: string };
  luckyHour: string;
}

const HOUSE_TRANSIT_PROFILES: Record<number, HousePhala> = {
  1: {
    nameEn: "1st House (Tanu / Janma Bhava)",
    nameHi: "प्रथम भाव (तनु / जन्म भाव)",
    themeEn: "Self-expression, vitality, and renewed initiative.",
    themeHi: "आत्म-अभिव्यक्ति, जीवन ऊर्जा एवं नई शुरुआत।",
    baseScores: { career: 4.2, love: 4.0, finance: 3.9, health: 4.3 },
    careerText: {
      en: "Favorable time to set personal goals and lead key discussions. Colleagues respect your proactive approach.",
      hi: "व्यक्तिगत लक्ष्य निर्धारित करने और बातचीत का नेतृत्व करने के लिए उत्तम समय है। कार्यक्षेत्र में आपकी पहल की सराहना होगी।",
    },
    loveText: {
      en: "Emotional clarity helps you express heartfelt desires. Be receptive to your partner's viewpoint.",
      hi: "मन की स्पष्टता से रिश्ते में मधुरता बढ़ेगी। साथी के विचारों को भी धैर्यपूर्वक सुनें।",
    },
    financeText: {
      en: "Stable flow. Good day for self-improvement investments, education, or essential personal upgrades.",
      hi: "आर्थिक स्थिति संतुलित रहेगी। स्वयं के कौशल विकास या जरूरी व्यक्तिगत कार्यों पर व्यय शुभ रहेगा।",
    },
    healthText: {
      en: "High mental vitality. Keep hydrated and engage in morning stretching or yoga for balance.",
      hi: "मानसिक स्फूर्ति बनी रहेगी। पर्याप्त पानी पिएं और प्राणायाम या योग से ऊर्जा को संतुलित रखें।",
    },
    luckyHour: "09:00 AM - 10:30 AM",
  },
  2: {
    nameEn: "2nd House (Dhana & Kutumba Bhava)",
    nameHi: "द्वितीय भाव (धन एवं कुटुंब भाव)",
    themeEn: "Wealth accumulation, sweet speech, and family harmony.",
    themeHi: "धन संचय, मधुर वाणी एवं पारिवारिक सौहार्द।",
    baseScores: { career: 4.1, love: 4.4, finance: 4.7, health: 4.1 },
    careerText: {
      en: "Negotiations and client interactions bring positive traction. Persuasive communication secures pending approvals.",
      hi: "व्यापारिक बातचीत और क्लाइंट मीटिंग्स में सफलता मिलेगी। आपकी वाणी और सौम्य व्यवहार से काम बनेंगे।",
    },
    loveText: {
      en: "Warm moments with family and loved ones. A shared meal or celebratory conversation strengthens bonds.",
      hi: "परिवार और प्रियजनों के साथ सुखद समय बीतेगा। किसी पारिवारिक विषय पर आपसी समझ और प्रेम बढ़ेगा।",
    },
    financeText: {
      en: "Strong monetary indications. Potential recovery of old receivables or auspicious review of savings.",
      hi: "धन आगमन के शुभ योग हैं। पूर्व में किए गए निवेश या रुके हुए धन की प्राप्ति की संभावना है।",
    },
    healthText: {
      en: "Pay attention to vocal cords and throat. Consume warm herbal drinks and light home-cooked food.",
      hi: "गले और खान-पान का ध्यान रखें। ताजा व सुपाच्य भोजन लें और ठंडी चीजों से परहेज करें।",
    },
    luckyHour: "02:15 PM - 03:45 PM",
  },
  3: {
    nameEn: "3rd House (Sahaja & Parakrama Bhava - Upachaya)",
    nameHi: "तृतीय भाव (पराक्रम एवं सहज भाव - उपचय)",
    themeEn: "Bold courage, sibling support, and triumphant progress.",
    themeHi: "अदम्य साहस, बंधु-बांधवों का सहयोग एवं सफलता।",
    baseScores: { career: 4.7, love: 4.1, finance: 4.3, health: 4.6 },
    careerText: {
      en: "High courage and decisive action turn hurdles into triumphs. Excellent day for pitches, media, and short travels.",
      hi: "अदम्य पराक्रम और त्वरित निर्णय लेने से कार्यों में विजय मिलेगी। प्रेजेंटेशन, मार्केटिंग या छोटी यात्राओं के लिए श्रेष्ठ दिन है।",
    },
    loveText: {
      en: "Lighthearted banter and joyful sharing. Siblings or close friends bring uplifting news.",
      hi: "हल्के-फुल्के संवाद से माहौल खुशनुमा रहेगा। मित्रों या भाई-बहनों से कोई प्रेरणादायक सहयोग मिल सकता है।",
    },
    financeText: {
      en: "Gains through commerce, digital ventures, and short-term enterprise. Keep track of travel-related expenses.",
      hi: "संचार, व्यापार और तकनीकी कार्यों से लाभ होगा। व्यावसायिक यात्राओं के खर्चों का संतुलन बनाए रखें।",
    },
    healthText: {
      en: "Shoulder and upper respiratory stamina is strong. Great day for active workouts or brisk walks.",
      hi: "ऊर्जा और शारीरिक क्षमता उत्कृष्ट रहेगी। नियमित व्यायाम और टहलने से दिनभर तरोताजा महसूस करेंगे।",
    },
    luckyHour: "08:30 AM - 10:00 AM",
  },
  4: {
    nameEn: "4th House (Sukha & Matru Bhava)",
    nameHi: "चतुर्थ भाव (सुख एवं मातृ भाव)",
    themeEn: "Domestic bliss, vehicle/property matters, and inner peace.",
    themeHi: "गृह सुख, भूमि-वाहन के मामले एवं आत्मिक शांति।",
    baseScores: { career: 3.7, love: 4.3, finance: 3.9, health: 3.8 },
    careerText: {
      en: "Focus on organizing workspace and foundational paperwork. Avoid getting entangled in office politics.",
      hi: "कार्यस्थल पर व्यवस्था सुधारने और दस्तावेजी कार्यों को निपटाने पर ध्यान दें। अनावश्यक चर्चाओं से बचें।",
    },
    loveText: {
      en: "Comfort at home brings peace. A nurturing conversation with a maternal figure or spouse relieves tension.",
      hi: "घर-परिवार में आत्मीयता बढ़ेगी। माता या जीवनसाथी के साथ समय बिताना मानसिक शांति प्रदान करेगा।",
    },
    financeText: {
      en: "Expenditure on home comfort, maintenance, or vehicle servicing. Budget carefully before large purchases.",
      hi: "घर की सुख-सुविधाओं या वाहन रखरखाव पर खर्च संभव है। कोई भी बड़ा सौदा करने से पहले नियम जरूर जांचें।",
    },
    healthText: {
      en: "Chest and heart tranquility requires rest. Avoid late-night screen time; practice deep breathing.",
      hi: "मानसिक शांति और पर्याप्त विश्राम आवश्यक है। देर रात तक स्क्रीन देखने से बचें और ध्यान करें।",
    },
    luckyHour: "04:30 PM - 06:00 PM",
  },
  5: {
    nameEn: "5th House (Putra & Buddhi Bhava)",
    nameHi: "पंचम भाव (बुद्धि एवं प्रेम भाव)",
    themeEn: "Creative brilliance, romantic warmth, and sharp intellect.",
    themeHi: "रचनात्मक प्रतिभा, प्रेम संबंध एवं प्रखर बुद्धि।",
    baseScores: { career: 4.4, love: 4.8, finance: 4.4, health: 4.2 },
    careerText: {
      en: "Your intellect and innovative ideas outshine standard solutions. Ideal day for design, writing, and strategy.",
      hi: "आपकी तीक्ष्ण बुद्धि और रचनात्मक सोच जटिल समस्याओं को हल करेगी। रणनीतिक योजनाएं बनाने के लिए उत्तम दिन है।",
    },
    loveText: {
      en: "Romantic resonance is at its peak. Expressing feelings openly fosters deep understanding and mutual joy.",
      hi: "प्रेम संबंधों में प्रगाढ़ता आएगी। दिल की बात कहने और साथी के साथ सुखद पल साझा करने का उत्तम अवसर है।",
    },
    financeText: {
      en: "Informed analytical decisions pay off. Good day for educational investments and creative monetization.",
      hi: "सोच-समझकर लिए गए वित्तीय निर्णय लाभदायक सिद्ध होंगे। ज्ञान व रचनात्मक कार्यों से धन लाभ के योग हैं।",
    },
    healthText: {
      en: "Digestive fire requires mindful eating. Enjoy fresh fruits, herbs, and moderate portion sizes.",
      hi: "पेट और पाचन का ख्याल रखें। सात्विक और हल्का आहार लें, अत्यधिक मिर्च-मसाले से परहेज करें।",
    },
    luckyHour: "11:00 AM - 12:30 PM",
  },
  6: {
    nameEn: "6th House (Shatru Jaya & Seva Bhava - Upachaya)",
    nameHi: "षष्ठ भाव (शत्रु जय एवं सेवा भाव - उपचय)",
    themeEn: "Triumph over challenges, resolving debts, and structured work.",
    themeHi: "बाधाओं पर विजय, ऋण निवारण एवं अनुशासित कार्यशैली।",
    baseScores: { career: 4.8, love: 3.8, finance: 4.5, health: 4.7 },
    careerText: {
      en: "Outstanding day to crush competitors, clear backlogs, and win difficult client audits. Diligence brings respect.",
      hi: "प्रतिस्पर्धियों पर बढ़त बनाने और लंबित कार्यों को पूर्ण करने के लिए अत्यंत फलदायी दिन है। मेहनत रंग लाएगी।",
    },
    loveText: {
      en: "Patience and understanding bridge small misunderstandings. Keep ego out of mutual problem solving.",
      hi: "पारस्परिक बातचीत में धैर्य रखें। छोटी-मोटी नोकझोंक को समझदारी से सुलझाएं और अहंकार से बचें।",
    },
    financeText: {
      en: "Favorable conditions for debt settlement, loan restructuring, or clearing overdue obligations.",
      hi: "रुके हुए भुगतानों के समाधान और ऋण निपटारे के लिए अनुकूल समय है। वित्तीय अनुशासन बना रहेगा।",
    },
    healthText: {
      en: "Physical immunity and recovery power are fortified. Ideal time to restart an active wellness regimen.",
      hi: "रोग-प्रतिरोधक क्षमता और ऊर्जा का स्तर मजबूत रहेगा। स्वास्थ्य सुधार की योजनाएं सफल होंगी।",
    },
    luckyHour: "07:30 AM - 09:00 AM",
  },
  7: {
    nameEn: "7th House (Kalatra & Jaya Bhava)",
    nameHi: "सप्तम भाव (साझेदारी एवं दांपत्य भाव)",
    themeEn: "Partnership growth, marital joy, and public charisma.",
    themeHi: "व्यापारिक साझेदारी, दांपत्य सुख एवं सामाजिक प्रभाव।",
    baseScores: { career: 4.3, love: 4.9, finance: 4.2, health: 4.1 },
    careerText: {
      en: "Collaborative joint ventures and client contracts advance smoothly. Public relations bring valuable allies.",
      hi: "साझेदारी के कार्यों और समझौतों में प्रगति होगी। जनसंपर्क और नए साझेदारों से भविष्य में लाभ मिलेगा।",
    },
    loveText: {
      en: "Exceptional harmony with your spouse or significant other. Shared aspirations bring reassuring closeness.",
      hi: "जीवनसाथी अथवा प्रेमी के साथ सामंजस्य चरम पर रहेगा। आपसी विश्वास और स्नेह में वृद्धि होगी।",
    },
    financeText: {
      en: "Joint financial ventures and commercial contracts look promising. Maintain transparency in records.",
      hi: "साझा व्यापार और वाणिज्यिक अनुबंधों से लाभ के योग हैं। लेन-देन में पारदर्शिता बनाए रखें।",
    },
    healthText: {
      en: "Lower back and kidney vitality benefits from regular hydration and avoiding prolonged sitting.",
      hi: "शरीर में जल की पर्याप्त मात्रा बनाए रखें। लंबे समय तक लगातार बैठने से बचें और चहलकदमी करें।",
    },
    luckyHour: "05:00 PM - 06:30 PM",
  },
  8: {
    nameEn: "8th House (Randhra & Ayur Bhava - Sensitive)",
    nameHi: "अष्टम भाव (अनुसंधान एवं गूढ़ भाव - संवेदनशील)",
    themeEn: "Deep introspection, research breakthrough, and cautious steps.",
    themeHi: "गहन चिंतन, शोध कार्य एवं सतर्कता की आवश्यकता।",
    baseScores: { career: 3.5, love: 3.6, finance: 3.3, health: 3.6 },
    careerText: {
      en: "Favorable for deep research, data auditing, and secretive planning. Postpone contentious confrontations.",
      hi: "गहन अध्ययन, ऑडिटिंग और आंतरिक योजनाओं के लिए उत्तम दिन है। कार्यक्षेत्र में वाद-विवाद से दूरी रखें।",
    },
    loveText: {
      en: "Guard against sudden mood swings or overthinking. Quiet support and giving space works wonders.",
      hi: "भावनात्मक आवेग या अत्यधिक शंका से बचें। एक-दूसरे को समय और सहयोग देना रिश्ते को संभालेगा।",
    },
    financeText: {
      en: "Avoid speculative risks or lending money today. Focus on insurance, tax planning, and safe custody.",
      hi: "जोखिम भरे निवेश या किसी को उधार देने से बचें। बीमा, टैक्स और जरूरी खर्चों पर ही ध्यान दें।",
    },
    healthText: {
      en: "Nervous calm is essential. Meditation, soothing chants, and avoiding fatigue restore balance.",
      hi: "मानसिक शांति सर्वोपरि है। योग, ध्यान और संतुलित दिनचर्या अपनाएं ताकि तनाव दूर रहे।",
    },
    luckyHour: "01:30 PM - 03:00 PM",
  },
  9: {
    nameEn: "9th House (Bhagya & Dharma Bhava)",
    nameHi: "नवम भाव (भाग्य एवं धर्म भाव)",
    themeEn: "Divine fortune, mentor blessings, and philosophical expansion.",
    themeHi: "ईश्वरीय कृपा, गुरुजनों का आशीर्वाद एवं भाग्योदय।",
    baseScores: { career: 4.6, love: 4.4, finance: 4.7, health: 4.5 },
    careerText: {
      en: "Luck favors your endeavors. Advice from mentors, senior advisors, or teachers provides a golden breakthrough.",
      hi: "भाग्य का पूरा साथ मिलेगा। वरिष्ठ अधिकारियों अथवा गुरुजनों के मार्गदर्शन से जटिल काम भी आसान होंगे।",
    },
    loveText: {
      en: "Mutual values, spiritual conversations, and shared cultural interests elevate romantic bonding.",
      hi: "आध्यात्मिक और वैचारिक समरसता बढ़ेगी। एक-दूसरे के आदर्शों का सम्मान करने से रिश्ता मजबूत होगा।",
    },
    financeText: {
      en: "Fortunate day for long-term investments, higher education allocations, and charitable contributions.",
      hi: "दीर्घकालिक निवेश और धार्मिक कार्यों के लिए शुभ दिन है। रुके हुए कार्यों में भाग्यवश गति आएगी।",
    },
    healthText: {
      en: "Hip and thigh flexibility is boosted. Brisk walking or outdoor nature trips energize the spirit.",
      hi: "स्वास्थ्य उत्तम रहेगा। खुली हवा में टहलना और सकारात्मक विचार मन और तन को प्रफुल्लित रखेंगे।",
    },
    luckyHour: "10:15 AM - 11:45 AM",
  },
  10: {
    nameEn: "10th House (Karma & Pratishtha Bhava - Upachaya)",
    nameHi: "दशम भाव (कर्म एवं प्रतिष्ठा भाव - उपचय)",
    themeEn: "Career authority, social prestige, and executive execution.",
    themeHi: "कार्यक्षेत्र में वर्चस्व, सामाजिक मान-प्रतिष्ठा एवं सफलता।",
    baseScores: { career: 4.9, love: 3.9, finance: 4.6, health: 4.4 },
    careerText: {
      en: "Professional prestige is highlighted. Key presentations, client wins, or promotions receive strong momentum.",
      hi: "कार्यक्षेत्र में आपके अधिकार और सम्मान में वृद्धि होगी। उच्चाधिकारी आपके कार्य से संतुष्ट रहेंगे।",
    },
    loveText: {
      en: "Balance demanding career duties with domestic warmth. Keep commitments to your partner intact.",
      hi: "काम की व्यस्तता के बीच साथी के लिए भी समय निकालें। एक छोटा सा आत्मीय संदेश भी रिश्ते को महकाएगा।",
    },
    financeText: {
      en: "Solid inflow tied to professional reputation, executive bonus, or enterprise profitability.",
      hi: "व्यावसायिक प्रतिष्ठा और कर्मठता से धन लाभ होगा। नए प्रोजेक्ट्स से आय के स्रोत खुलेंगे।",
    },
    healthText: {
      en: "Good stamina, but manage posture during long work hours. Knee and joint care is beneficial.",
      hi: "शारीरिक ऊर्जा भरपूर रहेगी। लंबे समय तक बैठते समय मुद्रा (पोस्चर) का विशेष ध्यान रखें।",
    },
    luckyHour: "11:30 AM - 01:00 PM",
  },
  11: {
    nameEn: "11th House (Labha & Sarva Siddhi Bhava - Upachaya)",
    nameHi: "एकादश भाव (लाभ एवं सर्वसिद्धि भाव - उपचय)",
    themeEn: "Fulfillment of desires, wealth gains, and supportive networks.",
    themeHi: "मनोकामना पूर्ति, धन लाभ एवं मित्रों का भरपूर सहयोग।",
    baseScores: { career: 4.8, love: 4.6, finance: 4.9, health: 4.6 },
    careerText: {
      en: "All efforts yield compounding results. High-profile network allies offer profitable collaborations.",
      hi: "मेहनत का दोगुना फल मिलेगा। मित्रों और व्यावसायिक नेटवर्क से बड़ा लाभ मिलने के स्पष्ट संकेत हैं।",
    },
    loveText: {
      en: "Joyful celebrations and warm social interactions. Friends actively support your romantic journey.",
      hi: "मित्रों और प्रियजनों के साथ उत्सव का माहौल रहेगा। आपसी समझ और आत्मीयता में वृद्धि होगी।",
    },
    financeText: {
      en: "Peak wealth day. Multiple revenue streams, overdue payments, or surprise financial rewards appear.",
      hi: "आर्थिक दृष्टि से अत्यंत शुभ दिन है। आय के नए साधन बनेंगे और आकस्मिक लाभ के योग हैं।",
    },
    healthText: {
      en: "Vibrant spirits, robust circulation, and enthusiastic disposition throughout the day.",
      hi: "मन प्रसन्न और शरीर ऊर्जावान रहेगा। सकारात्मक दृष्टिकोण से सभी कार्य सरलता से संपन्न होंगे।",
    },
    luckyHour: "03:30 PM - 05:00 PM",
  },
  12: {
    nameEn: "12th House (Vyaya & Moksha Bhava)",
    nameHi: "द्वादश भाव (व्यय एवं मोक्ष भाव)",
    themeEn: "Spiritual reflection, foreign connections, and rest.",
    themeHi: "आध्यात्मिक चिंतन, विदेश संपर्क एवं विश्राम की महत्ता।",
    baseScores: { career: 3.6, love: 4.0, finance: 3.4, health: 3.7 },
    careerText: {
      en: "Excellent for cross-border projects, remote tasks, and research. Keep offline documentation secure.",
      hi: "दूरस्थ कार्यों, विदेश से जुड़े प्रोजेक्ट्स या एकांत में शोध के लिए दिन अच्छा है। गोपनीय बातों को गुप्त रखें।",
    },
    loveText: {
      en: "Soulful, unhurried companionship. Peaceful private talks heal misunderstandings from the past.",
      hi: "शांतिपूर्ण और आत्मीय संवाद से मन हल्का होगा। साथी के साथ एकांत में समय बिताना लाभकारी रहेगा।",
    },
    financeText: {
      en: "Expenditure on charity, wellness, or long-distance travel. Avoid impulsive online shopping.",
      hi: "दान, स्वास्थ्य या आवश्यक यात्रा पर धन व्यय हो सकता है। अनावश्यक खर्चों पर नियंत्रण रखें।",
    },
    healthText: {
      en: "Foot care, proper eye rest, and deep sleep are paramount. Disconnect from digital screens early.",
      hi: "आंखों और पैरों को आराम दें। रात में समय पर सोएं ताकि सुबह ऊर्जावान महसूस कर सकें।",
    },
    luckyHour: "06:00 PM - 07:30 PM",
  },
};

// Planetary number affinities
const PLANET_NUMBERS: Record<string, number> = {
  Sun: 1,
  Moon: 2,
  Jupiter: 3,
  Rahu: 4,
  Mercury: 5,
  Venus: 6,
  Ketu: 7,
  Saturn: 8,
  Mars: 9,
};

// Elemental dynamic color palettes (English & Hindi)
const ELEMENT_COLORS: Record<string, Array<{ en: string; hi: string }>> = {
  Fire: [
    { en: "Saffron Red & Gold", hi: "केसरिया लाल एवं सुनहरा" },
    { en: "Burnt Coral & Orange", hi: "मूंगा लाल एवं नारंगी" },
    { en: "Golden Amber", hi: "स्वर्णिम अंबर" },
    { en: "Deep Ruby Crimson", hi: "माणिक्य लाल" },
  ],
  Earth: [
    { en: "Emerald & Mint Green", hi: "पन्ना हरा एवं पुदीना" },
    { en: "Warm Sandalwood & Ochre", hi: "चंदन पीला एवं गेरुआ" },
    { en: "Forest Olive Green", hi: "गहरा जैतूनी हरा" },
    { en: "Terracotta Bronze", hi: "ताम्र कांस्य" },
  ],
  Air: [
    { en: "Sky Blue & Silver", hi: "आसमानी नीला एवं रूपहला" },
    { en: "Electric Turquoise", hi: "चमकदार फिरोजी" },
    { en: "Pastel Lavender", hi: "हल्का लैवेंडर" },
    { en: "Pearl Dove Grey", hi: "मोती जैसा धूसर" },
  ],
  Water: [
    { en: "Pearl White & Sea Green", hi: "मोती श्वेत एवं समुद्री हरा" },
    { en: "Deep Ocean Cyan", hi: "गहरा समुद्री नीला" },
    { en: "Rose Gold & Cream", hi: "गुलाबी स्वर्णिम एवं मखमली श्वेत" },
    { en: "Moonlit Silver", hi: "चंद्र रूपहला" },
  ],
};

/**
 * Computes deterministic daily horoscope for all 12 rashis for any target date.
 */
export function calculateDailyHoroscope(targetDate: Date = new Date()): DailyHoroscopeResult {
  const year = targetDate.getUTCFullYear();
  const month = targetDate.getUTCMonth() + 1;
  const day = targetDate.getUTCDate();
  const hours = targetDate.getUTCHours();
  const minutes = targetDate.getUTCMinutes();

  // 1. Julian Day & Lahiri Ayanamsha
  const jd = calculateJulianDay(year, month, day, hours, minutes);
  const ayanamsha = calculateLahiriAyanamsha(jd);

  // 2. Real Sidereal Planetary Coordinates
  const planets = calculatePlanetaryPositions(jd, ayanamsha);

  // 3. Transiting Moon & Sun
  const moonJyotish = mapLongitudeToJyotish(planets.Moon.sidereal);
  const sunJyotish = mapLongitudeToJyotish(planets.Sun.sidereal);
  const jupiterJyotish = mapLongitudeToJyotish(planets.Jupiter.sidereal);

  // 4. Vaara (Weekday & planetary ruler)
  const vaara = calculateVaara(targetDate);
  const vaaraLordNum = PLANET_NUMBERS[vaara.solarLord] || 1;

  // 5. Generate Gochara Predictions for all 12 signs
  const predictions: Record<string, SignForecast> = {};

  SIGN_METADATA.forEach((meta, rashiIndex) => {
    // Chandra Gochara Bhava: Moon's house from the current rashi (1 to 12)
    const moonHouse = ((moonJyotish.rashiIndex - rashiIndex + 12) % 12) + 1;

    // Sun & Jupiter transits relative to current rashi
    const sunHouse = ((sunJyotish.rashiIndex - rashiIndex + 12) % 12) + 1;
    const jupiterHouse = ((jupiterJyotish.rashiIndex - rashiIndex + 12) % 12) + 1;

    const profile = HOUSE_TRANSIT_PROFILES[moonHouse] || HOUSE_TRANSIT_PROFILES[1];

    // Modulate scores with classical planetary dignities
    let careerScore = profile.baseScores.career;
    let loveScore = profile.baseScores.love;
    let financeScore = profile.baseScores.finance;
    let healthScore = profile.baseScores.health;

    // Jupiter benefic transit in 2, 5, 7, 9, 11 (Gurukrupa)
    if ([2, 5, 7, 9, 11].includes(jupiterHouse)) {
      financeScore += 0.2;
      careerScore += 0.1;
    }

    // Sun in Upachaya 3, 6, 10, 11 (Shaurya & Pratishtha)
    if ([3, 6, 10, 11].includes(sunHouse)) {
      careerScore += 0.1;
      healthScore += 0.1;
    }

    // Vaara Lord alignment bonus if today is ruled by Rashi's own lord
    if (vaara.solarLord === meta.lord) {
      careerScore += 0.1;
      loveScore += 0.1;
      financeScore += 0.1;
      healthScore += 0.1;
    }

    // Clamp cleanly between 3.0 and 5.0 with 1 decimal
    const clampScore = (s: number) => Math.min(5.0, Math.max(3.0, Math.round(s * 10) / 10));

    // Dynamic Lucky Number (1-9) derived from Rashi Lord + Vaara + Moon's House
    const rashiLordNum = PLANET_NUMBERS[meta.lord] || 1;
    const luckyNumber = ((rashiLordNum * 2 + vaaraLordNum + moonHouse + moonJyotish.pada) % 9) || 9;

    // Dynamic Lucky Color
    const palette = ELEMENT_COLORS[meta.element] || ELEMENT_COLORS.Fire;
    const colorIdx = (vaara.index + moonHouse + moonJyotish.pada) % palette.length;
    const luckyColorObj = palette[colorIdx];

    // Day-lord (Vaara) and Nakshatra Pada nuances for complete, day-specific accuracy
    const vaaraGuidance: Record<string, { en: string; hi: string }> = {
      Sun: {
        en: "Surya's solar vitality favors leadership, clarity, and morning Surya Arghya.",
        hi: "सूर्य देव के प्रभाव से आत्मविश्वास, नेतृत्व क्षमता और स्पष्टता में वृद्धि होगी।",
      },
      Moon: {
        en: "Chandra's influence heightens intuition, emotional balance, and family harmony.",
        hi: "चंद्रमा के प्रभाव से अंतर्ज्ञान, मानसिक शांति और पारिवारिक सामंजस्य बढ़ेगा।",
      },
      Mars: {
        en: "Mangal's energy supports decisive action, courage, and completing pending tasks.",
        hi: "मंगल के प्रभाव से साहस, ऊर्जा और रुके हुए कार्यों को पूरा करने की शक्ति मिलेगी।",
      },
      Mercury: {
        en: "Budha's transit sharpens intellect, communication, and financial calculations.",
        hi: "बुध के प्रभाव से बुद्धि, संवाद कौशल और व्यापारिक निर्णयों में निखार आएगा।",
      },
      Jupiter: {
        en: "Brihaspati's grace supports wisdom, mentors, learning, and auspicious undertakings.",
        hi: "बृहस्पति के प्रभाव से ज्ञान, गुरुजनों का आशीर्वाद और शुभ कार्यों में सफलता मिलेगी।",
      },
      Venus: {
        en: "Shukra's alignment enhances relationships, creativity, and material comfort.",
        hi: "शुक्र के प्रभाव से प्रेम संबंधों में मधुरता, रचनात्मकता और सुख-सुविधाओं में वृद्धि होगी।",
      },
      Saturn: {
        en: "Shani's discipline rewards patience, structured effort, and charitable deeds.",
        hi: "शनि के प्रभाव से धैर्य, अनुशासन और निरंतर परिश्रम का स्थायी फल प्राप्त होगा।",
      },
    };
    const dayNote = vaaraGuidance[vaara.solarLord] || vaaraGuidance.Sun;

    // Rich synthesis of overview
    const overviewEn = `With the Moon transiting your ${profile.nameEn} in ${moonJyotish.rashiEnglish} (${moonJyotish.nakshatra} Nakshatra, Pada ${moonJyotish.pada}) while Sun transits ${sunJyotish.rashiEnglish}, today brings ${profile.themeEn.toLowerCase()} ${dayNote.en}`;
    const overviewHi = `आज चंद्रमा आपकी राशि से ${profile.nameHi} में ${moonJyotish.rashi} (${moonJyotish.nakshatra} नक्षत्र, चरण ${moonJyotish.pada}) तथा सूर्य ${sunJyotish.rashi} में गोचर कर रहे हैं, जिससे दिन ${profile.themeHi} ${dayNote.hi}`;

    const transitSummaryEn = `Moon in ${moonHouse}${getOrdinalSuffix(moonHouse)} House (${moonJyotish.rashiEnglish} • ${moonJyotish.nakshatra})`;
    const transitSummaryHi = `चंद्रमा ${moonHouse}वें भाव में (${moonJyotish.rashi} • ${moonJyotish.nakshatra})`;

    const careerExtraEn = ` Jupiter in ${jupiterJyotish.rashiEnglish} advises steady focus during ${profile.luckyHour}.`;
    const careerExtraHi = ` ${jupiterJyotish.rashi} में गुरु गोचर के कारण ${profile.luckyHour} के बीच महत्वपूर्ण कार्य करें।`;

    predictions[meta.name] = {
      sign: meta.name,
      hindi: meta.hindi,
      sanskrit: meta.sanskrit,
      symbol: meta.symbol,
      dates: meta.dates,
      element: meta.element as "Fire" | "Earth" | "Air" | "Water",
      rashiLord: meta.lord,
      transitHouse: moonHouse,
      transitHouseName: profile.nameEn,
      transitHouseNameHi: profile.nameHi,
      transitSummary: transitSummaryEn,
      transitSummaryHi: transitSummaryHi,
      overview: overviewEn,
      overviewHi: overviewHi,
      career: `${profile.careerText.en}${careerExtraEn}`,
      careerHi: `${profile.careerText.hi}${careerExtraHi}`,
      love: profile.loveText.en,
      loveHi: profile.loveText.hi,
      health: profile.healthText.en,
      healthHi: profile.healthText.hi,
      finance: profile.financeText.en,
      financeHi: profile.financeText.hi,
      luckyNumber,
      luckyColor: luckyColorObj.en,
      luckyColorHi: luckyColorObj.hi,
      luckyHours: profile.luckyHour,
      scores: {
        career: clampScore(careerScore),
        love: clampScore(loveScore),
        finance: clampScore(financeScore),
        health: clampScore(healthScore),
      },
    };
  });

  return {
    date: targetDate.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    isoDate: targetDate.toISOString().split("T")[0],
    vaara: vaara.name,
    vaaraLord: vaara.solarLord,
    transitingMoon: {
      rashi: moonJyotish.rashi,
      rashiEnglish: moonJyotish.rashiEnglish,
      nakshatra: moonJyotish.nakshatra,
      nakshatraLord: moonJyotish.nakshatraLord,
      pada: moonJyotish.pada,
      degree: `${moonJyotish.degInRashi.toFixed(2)}°`,
    },
    transitingSun: {
      rashi: sunJyotish.rashi,
      rashiEnglish: sunJyotish.rashiEnglish,
    },
    transitingJupiter: {
      rashi: jupiterJyotish.rashi,
      rashiEnglish: jupiterJyotish.rashiEnglish,
    },
    predictions,
  };
}

function getOrdinalSuffix(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}
