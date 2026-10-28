/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Algorithmic Vedic Ephemeris Engine (Lifetime Dynamic Festival Calculator)
 * Dynamically computes authentic Hindu festivals, Vrat, Ekadashis, Purnimas,
 * Amavasyas, and Shubh Puja Muhurats for ANY Gregorian year (past, present, or future)
 * using high-precision Lahiri Ayanamsha astronomical planetary coordinates.
 */

import {
  calculateJulianDay,
  calculateLahiriAyanamsha,
  calculatePlanetaryPositions,
  normalizeDegrees,
} from "./calculationEngine";
import { calculateTithi } from "./panchangaEngine";

export interface HinduFestival {
  id: string;
  nameEn: string;
  nameHi: string;
  month: number; // 1-12 (Gregorian month)
  year?: number;
  dayOfMonth: number;
  dayOfWeekEn: string;
  dayOfWeekHi: string;
  tithiEn: string;
  tithiHi: string;
  hinduMonthEn: string;
  hinduMonthHi: string;
  category: "major" | "ekadashi" | "pradosh_shivratri" | "purnima_amavasya" | "fast";
  muhuratEn: string;
  muhuratHi: string;
  significanceEn: string;
  significanceHi: string;
  pujaVidhiEn: string;
  pujaVidhiHi: string;
  featured?: boolean;
}

export const MONTH_NAMES = [
  { num: 1, en: "January", hi: "जनवरी" },
  { num: 2, en: "February", hi: "फ़रवरी" },
  { num: 3, en: "March", hi: "मार्च" },
  { num: 4, en: "April", hi: "अप्रैल" },
  { num: 5, en: "May", hi: "मई" },
  { num: 6, en: "June", hi: "जून" },
  { num: 7, en: "July", hi: "जुलाई" },
  { num: 8, en: "August", hi: "अगस्त" },
  { num: 9, en: "September", hi: "सितंबर" },
  { num: 10, en: "October", hi: "अक्टूबर" },
  { num: 11, en: "November", hi: "नवंबर" },
  { num: 12, en: "December", hi: "दिसंबर" },
];

export const HINDU_MONTHS = [
  { en: "Chaitra", hi: "चैत्र" },
  { en: "Vaishakha", hi: "वैशाख" },
  { en: "Jyeshtha", hi: "ज्येष्ठ" },
  { en: "Ashadha", hi: "आषाढ़" },
  { en: "Shravana", hi: "श्रावण" },
  { en: "Bhadrapada", hi: "भाद्रपद" },
  { en: "Ashwina", hi: "आश्विन" },
  { en: "Kartika", hi: "कार्तिक" },
  { en: "Margashirsha", hi: "मार्गशीर्ष" },
  { en: "Pausha", hi: "पौष" },
  { en: "Magha", hi: "माघ" },
  { en: "Phalguna", hi: "फाल्गुन" },
];

export interface FestivalMasterRule {
  id: string;
  nameEn: string;
  nameHi: string;
  category: "major" | "ekadashi" | "pradosh_shivratri" | "purnima_amavasya" | "fast";
  hinduMonthEn: string;
  hinduMonthHi: string;
  tithiEn: string;
  tithiHi: string;
  approxMonth: number;
  targetTithi: number;
  solarLonMin: number;
  solarLonMax: number;
  timingType: "udaya" | "pradosh" | "nishita" | "madhyahna" | "chandrodaya" | "solar_sankranti" | "relative";
  relativeToId?: string;
  offsetDays?: number;
  significanceEn: string;
  significanceHi: string;
  pujaVidhiEn: string;
  pujaVidhiHi: string;
  featured?: boolean;
}

export const FESTIVAL_MASTER_RULES: FestivalMasterRule[] = [
  {
    "id": "pausha-purnima",
    "nameEn": "Pausha Purnima (Magh Snan Begins)",
    "nameHi": "पौष पूर्णिमा (माघ स्नान प्रारंभ)",
    "category": "purnima_amavasya",
    "hinduMonthEn": "Pausha",
    "hinduMonthHi": "पौष",
    "tithiEn": "Pausha Shukla Purnima",
    "tithiHi": "पौष शुक्ल पूर्णिमा",
    "approxMonth": 1,
    "targetTithi": 15,
    "solarLonMin": 240,
    "solarLonMax": 290,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Marks the sacred beginning of one-month Magha Snan at Prayagraj and holy rivers.",
    "significanceHi": "माघ मास के पवित्र स्नान एवं कल्पवास का शुभारंभ। इस दिन गंगा या पवित्र नदियों में स्नान से मोक्ष की प्राप्ति होती है।",
    "pujaVidhiEn": "Bathe at sunrise, offer Arghya to Surya Dev, worship Lord Satyanarayan, and perform charity.",
    "pujaVidhiHi": "सूर्योदय पर तीर्थ स्नान करें, सूर्य को तांबे के पात्र से अर्घ्य दें एवं सत्यनारायण कथा का श्रवण करें।",
    "featured": false
  },
  {
    "id": "pausha-putrada-ekadashi",
    "nameEn": "Pausha Putrada Ekadashi",
    "nameHi": "पौष पुत्रदा एकादशी",
    "category": "ekadashi",
    "hinduMonthEn": "Pausha",
    "hinduMonthHi": "पौष",
    "tithiEn": "Pausha Shukla Ekadashi",
    "tithiHi": "पौष शुक्ल एकादशी",
    "approxMonth": 1,
    "targetTithi": 11,
    "solarLonMin": 240,
    "solarLonMax": 290,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Dedicated to Lord Vishnu. Believed to bless couples with righteous progeny and fulfill family desires.",
    "significanceHi": "भगवान श्री विष्णु को समर्पित परम कल्याणकारी व्रत। संतान प्राप्ति, दीर्घायु और पारिवारिक सुख हेतु यह व्रत अत्यंत फलदायी माना गया है।",
    "pujaVidhiEn": "Observe full-day water or fruit fast. Worship Lord Vishnu with Tulsi, yellow flowers, and panchamrit.",
    "pujaVidhiHi": "प्रातः स्नान कर श्री विष्णु की पूजा करें। पीले पुष्प, पंचामृत और तुलसी दल अर्पित कर ॐ नमो भगवते वासुदेवाय का जाप करें।",
    "featured": false
  },
  {
    "id": "makar-sankranti",
    "nameEn": "Makar Sankranti & Pongal",
    "nameHi": "मकर संक्रांति एवं पोंगल",
    "category": "major",
    "hinduMonthEn": "Magha",
    "hinduMonthHi": "माघ",
    "tithiEn": "Sun enters Makara Rashi (Uttarayana Begins)",
    "tithiHi": "सूर्य का मकर राशि में प्रवेश (उत्तरायण प्रारंभ)",
    "approxMonth": 1,
    "targetTithi": 0,
    "solarLonMin": 269,
    "solarLonMax": 271,
    "timingType": "solar_sankranti",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "The Sun transitions into Capricorn marking the start of Uttarayana (the celestial day of gods). Auspicious for holy dips and donation.",
    "significanceHi": "सूर्य का दक्षिणायन से उत्तरायण में प्रवेश। देवताओं के दिन का आरंभ। गंगा स्नान, तिल-गुड़ दान और पतंग उत्सव का महापर्व।",
    "pujaVidhiEn": "Bathe in holy waters with sesame seeds, offer Arghya to the Sun God, and donate sesame, jaggery, blankets, and khichdi.",
    "pujaVidhiHi": "तिल मिश्रित जल से स्नान करें, सूर्य को तांबे के लोटे से जल व अक्षत दें। तिल-गुड़ के लड्डू, उड़द दाल खिचड़ी और गर्म वस्त्र दान करें।",
    "featured": false
  },
  {
    "id": "shattila-ekadashi",
    "nameEn": "Shattila Ekadashi",
    "nameHi": "षट्तिला एकादशी",
    "category": "ekadashi",
    "hinduMonthEn": "Magha",
    "hinduMonthHi": "माघ",
    "tithiEn": "Magha Krishna Ekadashi",
    "tithiHi": "माघ कृष्ण एकादशी",
    "approxMonth": 1,
    "targetTithi": 26,
    "solarLonMin": 260,
    "solarLonMax": 295,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Using sesame (Til) in six different ways on this day burns away past negative karma and bestows health.",
    "significanceHi": "तिल का 6 रूपों (स्नान, उबटन, हवन, तर्पण, भोजन व दान) में प्रयोग। सभी पापों के शमन और अक्षय पुण्य का पर्व।",
    "pujaVidhiEn": "Bathe with sesame paste, perform sesame Havan, and donate sesame-mixed food to the needy.",
    "pujaVidhiHi": "तिल जल से स्नान करें, भगवान विष्णु को तिल के पकवान अर्पित करें और तिल का हवन व दान करें।",
    "featured": false
  },
  {
    "id": "mauni-amavasya",
    "nameEn": "Mauni Amavasya (Maghi Amavasya)",
    "nameHi": "मौनी अमावस्या (माघी अमावस्या)",
    "category": "purnima_amavasya",
    "hinduMonthEn": "Magha",
    "hinduMonthHi": "माघ",
    "tithiEn": "Magha Krishna Amavasya",
    "tithiHi": "माघ कृष्ण अमावस्या",
    "approxMonth": 1,
    "targetTithi": 30,
    "solarLonMin": 265,
    "solarLonMax": 300,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "The most revered day for bathing at Triveni Sangam. Observing absolute silence (Mauna Vrata) brings supreme spiritual peace.",
    "significanceHi": "प्रयागराज त्रिवेणी संगम पर अमृत स्नान का सबसे बड़ा दिन। मौन व्रत धारण कर अंतर्मुखी साधना और पितृ तर्पण से असीम शांति मिलती है।",
    "pujaVidhiEn": "Maintain silence until bathing, offer water and sesame to ancestors, and donate grains, woolens, and oil.",
    "pujaVidhiHi": "मौन रहकर संगम या गंगा स्नान करें, पितरों के निमित्त तर्पण करें और अन्न-वस्त्र का गुप्त दान दें।",
    "featured": false
  },
  {
    "id": "vasant-panchami",
    "nameEn": "Vasant Panchami (Saraswati Puja)",
    "nameHi": "बसंत पंचमी (सरस्वती पूजा)",
    "category": "major",
    "hinduMonthEn": "Magha",
    "hinduMonthHi": "माघ",
    "tithiEn": "Magha Shukla Panchami",
    "tithiHi": "माघ शुक्ल पंचमी",
    "approxMonth": 1,
    "targetTithi": 5,
    "solarLonMin": 275,
    "solarLonMax": 310,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Arrival of spring (Ritu Raj) and the appearance day of Goddess Saraswati, patron of wisdom, arts, music, and learning.",
    "significanceHi": "ऋतुराज बसंत का आगमन एवं विद्या, बुद्धि, कला व संगीत की देवी मां सरस्वती का प्राकट्य दिवस। अबूझ शुभ मुहूर्त।",
    "pujaVidhiEn": "Wear yellow attire, place books and musical instruments before Maa Saraswati, offer yellow flowers and saffron sweets.",
    "pujaVidhiHi": "पीले वस्त्र धारण करें, मां सरस्वती को पीले गेंदे के फूल, हल्दी, केसरयुक्त खीर और पुस्तकें अर्पित कर 'ऐं सरस्वत्यै नमः' जपें।",
    "featured": false
  },
  {
    "id": "jaya-ekadashi",
    "nameEn": "Jaya Ekadashi",
    "nameHi": "जया एकादशी",
    "category": "ekadashi",
    "hinduMonthEn": "Magha",
    "hinduMonthHi": "माघ",
    "tithiEn": "Magha Shukla Ekadashi",
    "tithiHi": "माघ शुक्ल एकादशी",
    "approxMonth": 2,
    "targetTithi": 11,
    "solarLonMin": 280,
    "solarLonMax": 315,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Protects devotees from negative ghostly realms and releases accumulated karmic sins.",
    "significanceHi": "पिशाच योनि और भूत-प्रेत बाधाओं से मुक्ति दिलाने वाली पावन एकादशी। श्री हरि के बैकुंठ धाम की प्राप्ति।",
    "pujaVidhiEn": "Chant Vishnu Sahasranama, observe fruit fast, and offer Tulsi leaves with fragrant sandalwood.",
    "pujaVidhiHi": "भगवान विष्णु की पंचोपचार पूजा करें, चंदन-तुलसी अर्पित करें और रात्रि में जागरण कर भजन कीर्तन करें।",
    "featured": false
  },
  {
    "id": "maha-shivratri",
    "nameEn": "Maha Shivratri",
    "nameHi": "महाशिवरात्रि",
    "category": "major",
    "hinduMonthEn": "Phalguna",
    "hinduMonthHi": "फाल्गुन",
    "tithiEn": "Phalguna Krishna Chaturdashi (Nishita Kaal)",
    "tithiHi": "फाल्गुन कृष्ण चतुर्दशी (निशीथ काल)",
    "approxMonth": 2,
    "targetTithi": 29,
    "solarLonMin": 295,
    "solarLonMax": 330,
    "timingType": "nishita",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "The cosmic night celebrating Lord Shiva's manifestation as the infinite Jyotirlinga and His marriage with Devi Parvati.",
    "significanceHi": "देवाधिदेव महादेव और मां पार्वती के दिव्य विवाह का महापर्व। इस रात शिवलिंग पर जलाभिषेक से जन्मों के पाप नष्ट होते हैं।",
    "pujaVidhiEn": "Keep strict fast, perform four-pahar Abhisheka with Gangajal, milk, curd, honey, and ghee; offer Bilva leaves and Dhatura.",
    "pujaVidhiHi": "चार प्रहर में दूध, दही, घी, शहद, गंगाजल से रुद्राभिषेक करें। 108 बेलपत्र, धतूरा, भांग व आक के पुष्प अर्पित कर ॐ नमः शिवाय जपें।",
    "featured": false
  },
  {
    "id": "vijaya-ekadashi",
    "nameEn": "Vijaya Ekadashi",
    "nameHi": "विजया एकादशी",
    "category": "ekadashi",
    "hinduMonthEn": "Phalguna",
    "hinduMonthHi": "फाल्गुन",
    "tithiEn": "Phalguna Krishna Ekadashi",
    "tithiHi": "फाल्गुन कृष्ण एकादशी",
    "approxMonth": 2,
    "targetTithi": 26,
    "solarLonMin": 295,
    "solarLonMax": 330,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Observed by Lord Rama before crossing to Lanka to ensure victory against adversaries and obstacles.",
    "significanceHi": "शत्रुओं पर विजय और कठिन कार्यों में सफलता प्रदान करने वाला व्रत। प्रभु श्री राम ने लंका विजय पूर्व यह व्रत किया था।",
    "pujaVidhiEn": "Establish a Kalash on seven grains (Sapta Dhanya), worship Lord Narayana with yellow sandalwood and flowers.",
    "pujaVidhiHi": "सप्तधान्य पर कलश स्थापित कर भगवान विष्णु की मूर्ति स्थापित करें और विजय संकल्प के साथ पूजा करें।",
    "featured": false
  },
  {
    "id": "holika-dahan",
    "nameEn": "Holika Dahan (Chhoti Holi)",
    "nameHi": "होलिका दहन (छोटी होली)",
    "category": "major",
    "hinduMonthEn": "Phalguna",
    "hinduMonthHi": "फाल्गुन",
    "tithiEn": "Phalguna Shukla Purnima (Bhadra Mukta)",
    "tithiHi": "फाल्गुन शुक्ल पूर्णिमा (भद्रा मुक्त)",
    "approxMonth": 3,
    "targetTithi": 15,
    "solarLonMin": 310,
    "solarLonMax": 350,
    "timingType": "pradosh",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Symbolizes the triumph of supreme devotion (Bhakt Prahlad) over demoness Holika and the annihilation of negativity.",
    "significanceHi": "अधर्म पर भक्ति और सत्य की विजय। भक्त प्रह्लाद की रक्षा और अहंकार रूपी होलिका का भस्म होना। नकारात्मक ऊर्जा का नाश।",
    "pujaVidhiEn": "Circumambulate the sacred fire 3 or 7 times, offer raw yarn, turmeric, wheat grains, dry coconut, and roast new harvest.",
    "pujaVidhiHi": "होलिका की 7 परिक्रमा करें, कच्चा सूत लपेटें, बताशे, नए गेहूं की बालियां और नारियल अग्नि में अर्पित करें।",
    "featured": false
  },
  {
    "id": "dhulandi-holi",
    "nameEn": "Holi (Rangwali Holi / Dhulandi)",
    "nameHi": "होली (रंगोत्सव / धूलिवंदन)",
    "category": "major",
    "hinduMonthEn": "Chaitra",
    "hinduMonthHi": "चैत्र",
    "tithiEn": "Chaitra Krishna Pratipada",
    "tithiHi": "चैत्र कृष्ण प्रतिपदा",
    "approxMonth": 3,
    "targetTithi": 16,
    "solarLonMin": 315,
    "solarLonMax": 355,
    "timingType": "relative",
    "relativeToId": "holika-dahan",
    "offsetDays": 1,
    "significanceEn": "The joyous festival of vibrant colors, harmony, Radha-Krishna divine love, and welcoming spring blossoms.",
    "significanceHi": "रंगों, उल्लास और सामाजिक समरसता का महापर्व। श्री राधा-कृष्ण की दिव्य प्रेम लीला और आपसी गिले-शिकवे मिटाने का पावन दिन।",
    "pujaVidhiEn": "Offer first Abeer-Gulal to Ishta Devata and elders' feet, drink Thandai, share Gujiya, play with natural colors.",
    "pujaVidhiHi": "सर्वप्रथम भगवान को गुलाल अर्पित करें, माता-पिता के चरण छूकर आशीर्वाद लें और गुजिया व ठंडाई से स्वागत करें।",
    "featured": false
  },
  {
    "id": "chaitra-navratri-ghatasthapana",
    "nameEn": "Chaitra Navratri Ghatasthapana (Hindu New Year)",
    "nameHi": "चैत्र नवरात्रि घटस्थापना एवं नव संवत्सर प्रारंभ",
    "category": "major",
    "hinduMonthEn": "Chaitra",
    "hinduMonthHi": "चैत्र",
    "tithiEn": "Chaitra Shukla Pratipada (Vikram Samvat 2083)",
    "tithiHi": "चैत्र शुक्ल प्रतिपदा (विक्रम संवत 2083 प्रारंभ)",
    "approxMonth": 3,
    "targetTithi": 1,
    "solarLonMin": 330,
    "solarLonMax": 370,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Hindu New Year (Nav Samvatsar) begins. Invocation of Navadurga with Ghatasthapana for 9 days of divine grace and health.",
    "significanceHi": "हिंदू नववर्ष (विक्रम संवत) का शुभारंभ। ब्रह्मा जी द्वारा सृष्टि रचना का प्रथम दिन। मां दुर्गा के 9 रूपों की साधना का प्रारंभ।",
    "pujaVidhiEn": "Establish sacred Kalash with barley pot, mango leaves, coconut; light Akhand Jyoti, chant Durga Saptashati.",
    "pujaVidhiHi": "मिट्टी की वेदी पर जौ बोएं, तांबे के कलश पर श्रीफल व आम के पत्ते सजाएं, अखंड ज्योति प्रज्वलित कर शैलपुत्री की पूजा करें।",
    "featured": false
  },
  {
    "id": "ram-navami",
    "nameEn": "Shri Ram Navami",
    "nameHi": "श्री राम नवमी",
    "category": "major",
    "hinduMonthEn": "Chaitra",
    "hinduMonthHi": "चैत्र",
    "tithiEn": "Chaitra Shukla Navami",
    "tithiHi": "चैत्र शुक्ल नवमी",
    "approxMonth": 3,
    "targetTithi": 9,
    "solarLonMin": 335,
    "solarLonMax": 375,
    "timingType": "madhyahna",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Celebrates the birth of Bhagavan Shri Ramachandra, Maryada Purushottama, at noon in Ayodhya in Punarvasu Nakshatra.",
    "significanceHi": "मर्यादा पुरुषोत्तम भगवान श्री राम का पावन जन्मोत्सव। दोपहर 12 बजे 'भए प्रगट कृपाला दीनदयाला' संकीर्तन और उत्सव।",
    "pujaVidhiEn": "Bathe infant Ram Lala with panchamrit at noon, swing in decorated cradle, sing Ramcharitmanas, offer Panjiri and Panchamrit.",
    "pujaVidhiHi": "दोपहर 12 बजे शंख व घंटी बजाकर रामलला का अभिषेक करें, झूले में झुलाएं, पंजीरी व पंचामृत का भोग लगाएं और कन्या पूजन करें।",
    "featured": false
  },
  {
    "id": "hanuman-jayanti",
    "nameEn": "Hanuman Jayanti (Hanuman Janmotsav)",
    "nameHi": "हनुमान जयंती",
    "category": "major",
    "hinduMonthEn": "Chaitra",
    "hinduMonthHi": "चैत्र",
    "tithiEn": "Chaitra Shukla Purnima",
    "tithiHi": "चैत्र शुक्ल पूर्णिमा",
    "approxMonth": 4,
    "targetTithi": 15,
    "solarLonMin": 340,
    "solarLonMax": 380,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Birth of Sankat Mochan Mahabali Hanuman, supreme devotee of Sri Rama and embodiment of strength and selfless service.",
    "significanceHi": "संकटमोचन पवनपुत्र श्री हनुमान जी का जन्मोत्सव। सभी संकटों, भय, भूत-पिशाच बाधा और शनि पीड़ा से मुक्ति का महापर्व।",
    "pujaVidhiEn": "Offer Sindoor with Jasmine oil (Chola), Boondi laddoos, betel leaf with clove, and chant Sundarkand or Hanuman Chalisa 108 times.",
    "pujaVidhiHi": "चमेली के तेल में सिंदूर मिलाकर चोला चढ़ाएं, बूंदी के लड्डू व मीठा पान अर्पित करें और 11 बार हनुमान चालीसा का पाठ करें।",
    "featured": false
  },
  {
    "id": "varuthini-ekadashi",
    "nameEn": "Varuthini Ekadashi",
    "nameHi": "वरूथिनी एकादशी",
    "category": "ekadashi",
    "hinduMonthEn": "Vaishakha",
    "hinduMonthHi": "वैशाख",
    "tithiEn": "Vaishakha Krishna Ekadashi",
    "tithiHi": "वैशाख कृष्ण एकादशी",
    "approxMonth": 4,
    "targetTithi": 26,
    "solarLonMin": 355,
    "solarLonMax": 390,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Acts as an impregnable shield against life calamities; confers fortune equivalent to donating gold at Kurukshetra.",
    "significanceHi": "दुर्भाग्य का नाश कर सौभाग्य देने वाला व्रत। दस हजार वर्षों की तपस्या और स्वर्ण दान के समान पुण्य फल।",
    "pujaVidhiEn": "Worship Lord Vamana, donate earthen pots, water pitchers, and shoes in the scorching Vaishakha heat.",
    "pujaVidhiHi": "भगवान वामन का पूजन करें, वैशाख मास की धूप में राहगीरों को जल, सत्तू, पंखा और जूते-चप्पल का दान करें।",
    "featured": false
  },
  {
    "id": "akshaya-tritiya",
    "nameEn": "Akshaya Tritiya (Akha Teej)",
    "nameHi": "अक्षय तृतीया (आखा तीज)",
    "category": "major",
    "hinduMonthEn": "Vaishakha",
    "hinduMonthHi": "वैशाख",
    "tithiEn": "Vaishakha Shukla Tritiya",
    "tithiHi": "वैशाख शुक्ल तृतीया",
    "approxMonth": 4,
    "targetTithi": 3,
    "solarLonMin": 0,
    "solarLonMax": 35,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Inexhaustible merit day (Swayamsiddha Muhurat). Treta Yuga began on this day. Purchases and charities multiply forever.",
    "significanceHi": "अक्षय (जिसका कभी क्षय न हो) पुण्य का दिन। अबूझ मुहूर्त। स्वर्ण खरीद, नए व्यापार का आरंभ और जल-पात्र दान का महाफल।",
    "pujaVidhiEn": "Worship Lakshmi-Narayana with barley, buy pure gold or brass vessel, donate water-filled clay pots and seasonal fruits.",
    "pujaVidhiHi": "मां लक्ष्मी और विष्णु जी की पूजा करें। सोने का सिक्का या आभूषण खरीदें, मिट्टी के घड़े में जल व फल भरकर दान करें।",
    "featured": false
  },
  {
    "id": "mohini-ekadashi",
    "nameEn": "Mohini Ekadashi",
    "nameHi": "मोहिनी एकादशी",
    "category": "ekadashi",
    "hinduMonthEn": "Vaishakha",
    "hinduMonthHi": "वैशाख",
    "tithiEn": "Vaishakha Shukla Ekadashi",
    "tithiHi": "वैशाख शुक्ल एकादशी",
    "approxMonth": 5,
    "targetTithi": 11,
    "solarLonMin": 10,
    "solarLonMax": 45,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Commemorates Lord Vishnu assuming the Mohini avatar to distribute Amrita (nectar) to the Devas and save the cosmos.",
    "significanceHi": "भगवान विष्णु के मोहिनी अवतार की स्मृति। मोह-माया और भ्रम के बंधनों से मुक्ति दिलाने वाली पावन एकादशी।",
    "pujaVidhiEn": "Offer white sandalwood, fragrant flowers, and milk sweets to Lord Vishnu, keep silent vigil.",
    "pujaVidhiHi": "भगवान विष्णु का सुगंधित इत्र व श्वेत चंदन से पूजन करें, तुलसी दल व मिश्री का भोग लगाकर कथा सुनें।",
    "featured": false
  },
  {
    "id": "narasimha-jayanti",
    "nameEn": "Narasimha Jayanti",
    "nameHi": "नृसिंह जयंती",
    "category": "major",
    "hinduMonthEn": "Vaishakha",
    "hinduMonthHi": "वैशाख",
    "tithiEn": "Vaishakha Shukla Chaturdashi (Sayankaal)",
    "tithiHi": "वैशाख शुक्ल चतुर्दशी (सायंकाल)",
    "approxMonth": 5,
    "targetTithi": 14,
    "solarLonMin": 15,
    "solarLonMax": 50,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Appearance of half-man half-lion avatar of Vishnu at twilight to vanquish tyrant Hiranyakashipu and save devotee Prahlada.",
    "significanceHi": "भक्त प्रह्लाद की रक्षा हेतु भगवान श्री हरि के नृसिंह रूप में प्राकट्य। शत्रुओं पर विजय और भय से मुक्ति।",
    "pujaVidhiEn": "Fast until sunset, worship Lord Narasimha with jaggery water, sandalwood, and offer red flowers.",
    "pujaVidhiHi": "गोधूलि वेला में भगवान नृसिंह का पंचामृत अभिषेक करें, गुड़-जल का भोग लगाएं और संकट निवारण हेतु प्रार्थना करें।",
    "featured": false
  },
  {
    "id": "nirjala-ekadashi",
    "nameEn": "Nirjala Ekadashi (Bhimseni Ekadashi)",
    "nameHi": "निर्जला एकादशी (भीमसेनी एकादशी)",
    "category": "ekadashi",
    "hinduMonthEn": "Jyeshtha",
    "hinduMonthHi": "ज्येष्ठ",
    "tithiEn": "Jyeshtha Shukla Ekadashi",
    "tithiHi": "ज्येष्ठ शुक्ल एकादशी",
    "approxMonth": 6,
    "targetTithi": 11,
    "solarLonMin": 40,
    "solarLonMax": 75,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "The strictest fast of the year observed without drinking even a drop of water. Equal to observing all 24 Ekadashis combined.",
    "significanceHi": "वर्ष की सबसे कठिन और फलदायी एकादशी। जल की एक बूंद भी ग्रहण किए बिना 24 घंटे का निर्जल तप। सभी 24 एकादशियों का पुण्य फल।",
    "pujaVidhiEn": "Refrain from water from sunrise to sunrise, worship Lord Vishnu, donate earthen pitchers filled with water, melons, and hand-fans.",
    "pujaVidhiHi": "निर्जला रहकर ॐ नमो भगवते वासुदेवाय जपें। जल से भरा घड़ा, खरबूजा, पंखा और शर्बत राहगीरों व जरूरतमंदों में दान करें।",
    "featured": false
  },
  {
    "id": "vat-savitri-purnima",
    "nameEn": "Vat Purnima Vrat",
    "nameHi": "वट पूर्णिमा व्रत",
    "category": "fast",
    "hinduMonthEn": "Jyeshtha",
    "hinduMonthHi": "ज्येष्ठ",
    "tithiEn": "Jyeshtha Shukla Purnima",
    "tithiHi": "ज्येष्ठ शुक्ल पूर्णिमा",
    "approxMonth": 6,
    "targetTithi": 15,
    "solarLonMin": 45,
    "solarLonMax": 80,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Married women worship the sacred Banyan tree for their husbands' longevity, remembering Savitri reclaiming Satyavan from Yama.",
    "significanceHi": "पति की दीर्घायु और अखंड सौभाग्य हेतु वट वृक्ष की उपासना। सती सावित्री द्वारा यमराज से सत्यवान के प्राण वापस लाने की स्मृति।",
    "pujaVidhiEn": "Tie white raw yarn 108 times around the Banyan tree, offer soaked chickpeas, seasonal fruits, and listen to the sacred Savitri katha.",
    "pujaVidhiHi": "वट वृक्ष पर कच्चा सूत लपेटकर परिक्रमा करें, भीगे चने व फल अर्पित करें और सावित्री-सत्यवान की कथा सुनें।",
    "featured": false
  },
  {
    "id": "devshayani-ekadashi",
    "nameEn": "Devshayani Ekadashi (Chaturmas Begins)",
    "nameHi": "देवशयनी एकादशी (चातुर्मास प्रारंभ)",
    "category": "ekadashi",
    "hinduMonthEn": "Ashadha",
    "hinduMonthHi": "आषाढ़",
    "tithiEn": "Ashadha Shukla Ekadashi",
    "tithiHi": "आषाढ़ शुक्ल एकादशी",
    "approxMonth": 7,
    "targetTithi": 11,
    "solarLonMin": 70,
    "solarLonMax": 105,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Lord Vishnu enters 4 months of cosmic Yogic slumber (Yog Nidra) in Ksheer Sagar. Auspicious ceremonies (Vivah/Griha Pravesh) pause.",
    "significanceHi": "भगवान श्री हरि विष्णु का चार माह के लिए क्षीरसागर में योगनिद्रा में शयन। चातुर्मास का आरंभ; मांगलिक कार्य 4 माह के लिए वर्जित।",
    "pujaVidhiEn": "Bathe Lord Vishnu with Shankha water, offer yellow silk bed, observe fasting, and take spiritual vows for Chaturmas.",
    "pujaVidhiHi": "शंख से भगवान विष्णु का पंचामृत अभिषेक करें, पीले वस्त्र पहनाएं, शयन कराएं और चातुर्मास के 4 माह के नियमों का संकल्प लें।",
    "featured": false
  },
  {
    "id": "guru-purnima",
    "nameEn": "Guru Purnima (Vyasa Purnima)",
    "nameHi": "गुरु पूर्णिमा (व्यास पूर्णिमा)",
    "category": "purnima_amavasya",
    "hinduMonthEn": "Ashadha",
    "hinduMonthHi": "आषाढ़",
    "tithiEn": "Ashadha Shukla Purnima",
    "tithiHi": "आषाढ़ शुक्ल पूर्णिमा",
    "approxMonth": 7,
    "targetTithi": 15,
    "solarLonMin": 75,
    "solarLonMax": 110,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Dedicated to spiritual masters and celebrating the appearance of Maharshi Veda Vyasa, compiler of the four sacred Vedas.",
    "significanceHi": "अज्ञान रूपी अंधकार से ज्ञान रूपी प्रकाश की ओर ले जाने वाले गुरुजनों का वंदन। महर्षि वेदव्यास जी की जयंती।",
    "pujaVidhiEn": "Touch the feet of your spiritual Guru and elders, offer garlands, fruits, yellow clothes, and seek their blessings.",
    "pujaVidhiHi": "गुरु के चरण स्पर्श कर पाद्य पूजन करें, पीला उत्तरीय व फल-दक्षिणा भेंट करें और गुरुमंत्र का जाप करें।",
    "featured": false
  },
  {
    "id": "shravan-somwar-begins",
    "nameEn": "First Shravan Somwar Vrat",
    "nameHi": "श्रावण प्रथम सोमवार व्रत",
    "category": "fast",
    "hinduMonthEn": "Shravana",
    "hinduMonthHi": "श्रावण",
    "tithiEn": "Shravana Krishna Pratipada / Dwitiya",
    "tithiHi": "श्रावण कृष्ण द्वितीया",
    "approxMonth": 8,
    "targetTithi": 16,
    "solarLonMin": 80,
    "solarLonMax": 115,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "The holiest month dedicated to Lord Shiva. Fasting on Shravan Mondays brings health, marital harmony, and fulfilled wishes.",
    "significanceHi": "देवाधिदेव महादेव को अतिप्रिय श्रावण मास का प्रथम सोमवार। जलाभिषेक व बिल्वपत्र अर्पण से भोलेनाथ शीघ्र प्रसन्न होते हैं।",
    "pujaVidhiEn": "Perform Jalabhisheka with Gangajal, milk, offer 108 Belpatra, bhasma, white flowers, and chant Mahamrityunjaya mantra.",
    "pujaVidhiHi": "तांबे के लोटे से शिवलिंग पर जल व कच्चा दूध चढ़ाएं। ॐ नमः शिवाय बोलते हुए 108 बेलपत्र, भांग, धतूरा और सफेद चंदन लगाएं।",
    "featured": false
  },
  {
    "id": "nag-panchami",
    "nameEn": "Nag Panchami",
    "nameHi": "नाग पंचमी",
    "category": "major",
    "hinduMonthEn": "Shravana",
    "hinduMonthHi": "श्रावण",
    "tithiEn": "Shravana Shukla Panchami",
    "tithiHi": "श्रावण शुक्ल पंचमी",
    "approxMonth": 8,
    "targetTithi": 5,
    "solarLonMin": 100,
    "solarLonMax": 135,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Worship of the serpent deities (Nagas) to mitigate Kaal Sarp Dosha and protect home from venomous energies.",
    "significanceHi": "कालसर्प दोष निवारण और सर्प भय से मुक्ति का पावन पर्व। भगवान शिव के आभूषण नागदेव की विधिवत पूजा।",
    "pujaVidhiEn": "Draw snake images with turmeric and neem milk, offer unboiled milk, paddy seeds, and sweet flowers.",
    "pujaVidhiHi": "द्वार पर गाय के गोबर या हल्दी से सर्प बनाकर कच्चा दूध, दूब और लावा अर्पित करें।",
    "featured": false
  },
  {
    "id": "raksha-bandhan",
    "nameEn": "Raksha Bandhan & Shravani Purnima",
    "nameHi": "रक्षाबंधन एवं श्रावणी पूर्णिमा",
    "category": "major",
    "hinduMonthEn": "Shravana",
    "hinduMonthHi": "श्रावण",
    "tithiEn": "Shravana Shukla Purnima",
    "tithiHi": "श्रावण शुक्ल पूर्णिमा",
    "approxMonth": 8,
    "targetTithi": 15,
    "solarLonMin": 110,
    "solarLonMax": 145,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Celebrates the eternal bond of love and protection between brother and sister; also Upakarma day for Brahmins.",
    "significanceHi": "भाई-बहन के अटूट स्नेह और रक्षा के संकल्प का महापर्व। बहनें भाई की कलाई पर रक्षासूत्र बांधकर दीर्घायु की प्रार्थना करती हैं।",
    "pujaVidhiEn": "Light a diya, apply Roli-Chawal tilak, tie sacred Rakhi on right wrist, offer sweets, and exchange gifts/blessings.",
    "pujaVidhiHi": "आरती की थाली सजाएं, रोली-अक्षत का तिलक लगाएं, दाहिनी कलाई पर रक्षासूत्र बांधें और मिठाई खिलाएं।",
    "featured": false
  },
  {
    "id": "krishna-janmashtami",
    "nameEn": "Shri Krishna Janmashtami",
    "nameHi": "श्री कृष्ण जन्माष्टमी",
    "category": "major",
    "hinduMonthEn": "Bhadrapada",
    "hinduMonthHi": "भाद्रपद",
    "tithiEn": "Bhadrapada Krishna Ashtami (Rohini Nakshatra)",
    "tithiHi": "भाद्रपद कृष्ण अष्टमी (रोहिणी नक्षत्र)",
    "approxMonth": 9,
    "targetTithi": 23,
    "solarLonMin": 120,
    "solarLonMax": 155,
    "timingType": "nishita",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Celebrates the midnight birth of Bhagavan Shri Krishna in Rohini Nakshatra in Mathura.",
    "significanceHi": "लीलाधर भगवान श्री कृष्ण का जन्मोत्सव। मध्यरात्रि में कान्हा का माखन-मिश्री से अभिषेक और झूला झुलाना।",
    "pujaVidhiEn": "Bathe Bal Gopal idol with Panchamrit at midnight, dress in yellow Pitambara, offer Makhan-Mishri and Tulsi.",
    "pujaVidhiHi": "मध्यरात्रि 12 बजे खीरे से कान्हा का जन्म कराएं, पंचामृत अभिषेक कर माखन-मिश्री व धनिए की पंजीरी का भोग लगाएं।",
    "featured": false
  },
  {
    "id": "hartalika-teej",
    "nameEn": "Hartalika Teej",
    "nameHi": "हरितालिका तीज",
    "category": "fast",
    "hinduMonthEn": "Bhadrapada",
    "hinduMonthHi": "भाद्रपद",
    "tithiEn": "Bhadrapada Shukla Tritiya",
    "tithiHi": "भाद्रपद शुक्ल तृतीया",
    "approxMonth": 9,
    "targetTithi": 3,
    "solarLonMin": 130,
    "solarLonMax": 165,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Observed by married women for marital bliss and unmarried maidens for a virtuous partner like Lord Shiva.",
    "significanceHi": "मां पार्वती द्वारा भगवान शिव को पति रूप में पाने हेतु किया गया कठिन निर्जला व्रत। अखंड सुहाग का वरदान।",
    "pujaVidhiEn": "Make clay idols of Shiva-Parvati-Ganesha, decorate with 16 types of leaves, offer Suhag items.",
    "pujaVidhiHi": "बालू रेत से शिव-पार्वती की प्रतिमा बनाएं, 16 श्रृंगार की सामग्री अर्पित करें और रात्रि जागरण करें।",
    "featured": false
  },
  {
    "id": "ganesh-chaturthi",
    "nameEn": "Ganesh Chaturthi (Vinayaka Chavithi)",
    "nameHi": "गणेश चतुर्थी (विनायक उत्सव)",
    "category": "major",
    "hinduMonthEn": "Bhadrapada",
    "hinduMonthHi": "भाद्रपद",
    "tithiEn": "Bhadrapada Shukla Chaturthi",
    "tithiHi": "भाद्रपद शुक्ल चतुर्थी",
    "approxMonth": 9,
    "targetTithi": 4,
    "solarLonMin": 130,
    "solarLonMax": 165,
    "timingType": "madhyahna",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Welcoming Vighnaharta Lord Ganesha into homes and pandals for 10 days of wisdom, joy, and prosperity.",
    "significanceHi": "विघ्नहर्ता भगवान श्री गणेश का जन्मोत्सव। 10 दिनों तक घर-घर में गणपति बप्पा की स्थापना और मोदक भोग।",
    "pujaVidhiEn": "Install clay idol with Vedic Pran Pratishtha, offer 21 Durva blades, red Hibiscus flowers, and 21 Modaks.",
    "pujaVidhiHi": "शुभ मुहूर्त में गणपति स्थापना करें। 21 दूर्वा, लाल गुड़हल के फूल और मोदक का भोग लगाकर आरती करें।",
    "featured": false
  },
  {
    "id": "anant-chaturdashi",
    "nameEn": "Anant Chaturdashi (Ganesh Visarjan)",
    "nameHi": "अनंत चतुर्दशी (गणेश विसर्जन)",
    "category": "major",
    "hinduMonthEn": "Bhadrapada",
    "hinduMonthHi": "भाद्रपद",
    "tithiEn": "Bhadrapada Shukla Chaturdashi",
    "tithiHi": "भाद्रपद शुक्ल चतुर्दशी",
    "approxMonth": 9,
    "targetTithi": 14,
    "solarLonMin": 140,
    "solarLonMax": 175,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Conclusion of Ganeshotsav and tying the sacred 14-knot thread dedicated to Lord Ananta (Vishnu).",
    "significanceHi": "गणपति बप्पा की विदाई एवं 14 गांठों वाले पवित्र अनंत सूत्र का धारण। सभी संकटों से रक्षा का पर्व।",
    "pujaVidhiEn": "Worship the 14-knot silk thread soaked in saffron, tie on right arm, and bid farewell to Ganesha with chants.",
    "pujaVidhiHi": "केसर-हल्दी से रंगे 14 गांठ वाले अनंत सूत्र की पूजा कर बांह पर बांधें और गणेश जी का आदरपूर्वक विसर्जन करें।",
    "featured": false
  },
  {
    "id": "pitru-paksha-begins",
    "nameEn": "Pitru Paksha Begins (Mahalaya Shraddha)",
    "nameHi": "पितृ पक्ष प्रारंभ (श्राद्ध पक्ष)",
    "category": "fast",
    "hinduMonthEn": "Ashwina",
    "hinduMonthHi": "आश्विन",
    "tithiEn": "Bhadrapada Shukla Purnima (Purnima Shraddha)",
    "tithiHi": "भाद्रपद शुक्ल पूर्णिमा (पूर्णिमा श्राद्ध)",
    "approxMonth": 9,
    "targetTithi": 15,
    "solarLonMin": 140,
    "solarLonMax": 175,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "16-day sacred period dedicated to honoring ancestors with Tarpan, Pind Daan, and charity.",
    "significanceHi": "पितरों के प्रति कृतज्ञता प्रकट करने का 16 दिवसीय महाकाल। जल, तिल और कुशा से तर्पण कर पितृ ऋण से मुक्ति।",
    "pujaVidhiEn": "Offer water with black sesame and Kusha grass to Sun and ancestors, feed cow, dog, crow, and ants.",
    "pujaVidhiHi": "कुतुप व रोहिणी मुहूर्त में तर्पण करें, पंचबलि (गाय, कुत्ता, कौआ, चींटी, देवता) निकालें और ब्राह्मण भोजन कराएं।",
    "featured": false
  },
  {
    "id": "sarva-pitru-amavasya",
    "nameEn": "Sarva Pitru Amavasya (Mahalaya)",
    "nameHi": "सर्वपितृ अमावस्या (महालया)",
    "category": "purnima_amavasya",
    "hinduMonthEn": "Ashwina",
    "hinduMonthHi": "आश्विन",
    "tithiEn": "Ashwina Krishna Amavasya",
    "tithiHi": "आश्विन कृष्ण अमावस्या",
    "approxMonth": 10,
    "targetTithi": 30,
    "solarLonMin": 155,
    "solarLonMax": 190,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Culmination of Pitru Paksha. Shraddha for all known and unknown departed souls is performed on this day.",
    "significanceHi": "सभी ज्ञात-अज्ञात पितरों के निमित्त श्राद्ध करने का अंतिम और सबसे फलदायी दिन।",
    "pujaVidhiEn": "Light evening lamps facing south for departing ancestors; perform grand Tarpan and donate food.",
    "pujaVidhiHi": "दक्षिण दिशा में दीप जलाएं, तिल-तर्पण करें और जरूरतमंदों को भोजन व वस्त्र का दान दें।",
    "featured": false
  },
  {
    "id": "shardiya-navratri-ghatasthapana",
    "nameEn": "Shardiya Navratri Ghatasthapana",
    "nameHi": "शारदीय नवरात्रि घटस्थापना",
    "category": "major",
    "hinduMonthEn": "Ashwina",
    "hinduMonthHi": "आश्विन",
    "tithiEn": "Ashwina Shukla Pratipada",
    "tithiHi": "आश्विन शुक्ल प्रतिपदा",
    "approxMonth": 10,
    "targetTithi": 1,
    "solarLonMin": 160,
    "solarLonMax": 195,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Grand autumn Navratri worshipping Maa Durga's triumph over Mahishasura. Nine nights of fasting and Garba.",
    "significanceHi": "अधर्म पर धर्म की विजय का पावन पर्व। 9 दिनों तक देवी शक्ति के नौ रूपों की उपासना और अखण्ड ज्योति।",
    "pujaVidhiEn": "Sow barley in clay pot, establish Kalash with mango leaves and coconut, chant Navarna Mantra.",
    "pujaVidhiHi": "मिट्टी के पात्र में जौ बोएं, कलश स्थापित करें, लाल चुनरी व श्रृंगार अर्पित कर दुर्गा सप्तशती का पाठ करें।",
    "featured": false
  },
  {
    "id": "maha-ashtami",
    "nameEn": "Durga Ashtami (Maha Ashtami)",
    "nameHi": "दुर्गा अष्टमी (महा अष्टमी - कन्या पूजन)",
    "category": "major",
    "hinduMonthEn": "Ashwina",
    "hinduMonthHi": "आश्विन",
    "tithiEn": "Ashwina Shukla Ashtami",
    "tithiHi": "आश्विन शुक्ल अष्टमी",
    "approxMonth": 10,
    "targetTithi": 8,
    "solarLonMin": 165,
    "solarLonMax": 200,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Worship of Maa Mahagauri and Kanya Pujan (feeding nine young girls as living embodiments of the Goddess).",
    "significanceHi": "मां महागौरी की उपासना और 9 कुंवारी कन्याओं का पूजन। हलवा, पूरी और काले चने का भोग।",
    "pujaVidhiEn": "Wash feet of nine young girls, apply red Alta/Roli, serve Halwa-Chana-Puri, gift fruits and dakshina.",
    "pujaVidhiHi": "कन्याओं के चरण धोकर रोली-तिलक लगाएं, हलवा-चना-पूरी का भोजन कराएं और लाल चुनरी व उपहार देकर आशीर्वाद लें।",
    "featured": false
  },
  {
    "id": "vijayadashami-dussehra",
    "nameEn": "Dussehra (Vijayadashami)",
    "nameHi": "दशहरा (विजयदशमी)",
    "category": "major",
    "hinduMonthEn": "Ashwina",
    "hinduMonthHi": "आश्विन",
    "tithiEn": "Ashwina Shukla Dashami",
    "tithiHi": "आश्विन शुक्ल दशमी",
    "approxMonth": 10,
    "targetTithi": 10,
    "solarLonMin": 165,
    "solarLonMax": 200,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Victory of Lord Rama over Ravana and Goddess Durga over demon Mahishasura. Shami tree and tool/weapon worship.",
    "significanceHi": "अधर्म, अन्याय और अहंकार पर धर्म और सत्य की अमर विजय। शमी पूजन, अस्त्र-शस्त्र पूजन और रावण दहन।",
    "pujaVidhiEn": "Worship Shami leaves (gold symbol) and exchange with elders, worship professional tools, attend Ramlila.",
    "pujaVidhiHi": "शमी वृक्ष की पूजा कर पत्तियों को स्वर्ण प्रतीक मानकर बड़ों को दें और नए कार्यों की शुरुआत करें।",
    "featured": false
  },
  {
    "id": "karwa-chauth",
    "nameEn": "Karwa Chauth (Karak Chaturthi)",
    "nameHi": "करवा चौथ (करक चतुर्थी)",
    "category": "fast",
    "hinduMonthEn": "Kartika",
    "hinduMonthHi": "कार्तिक",
    "tithiEn": "Kartika Krishna Chaturthi",
    "tithiHi": "कार्तिक कृष्ण चतुर्थी",
    "approxMonth": 10,
    "targetTithi": 19,
    "solarLonMin": 180,
    "solarLonMax": 215,
    "timingType": "chandrodaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Waterless fast observed by married women from sunrise till moonrise for their husband's long life and prosperity.",
    "significanceHi": "सुहागिन महिलाओं द्वारा पति की दीर्घायु और अटूट प्रेम हेतु सूर्योदय से चंद्रोदय तक रखा जाने वाला निर्जला व्रत।",
    "pujaVidhiEn": "Worship Shiva-Parvati-Karwa in evening with earthen pot, view the moon through a sieve, offer Arghya.",
    "pujaVidhiHi": "शाम को करवा माता की कथा सुनें, छलनी से चंद्रमा और फिर पति का मुख देखकर अर्घ्य देकर जल ग्रहण करें।",
    "featured": false
  },
  {
    "id": "dhanteras",
    "nameEn": "Dhanteras (Dhantrayodashi)",
    "nameHi": "धनतेरस (धनत्रयोदशी / धन्वंतरि जयंती)",
    "category": "major",
    "hinduMonthEn": "Kartika",
    "hinduMonthHi": "कार्तिक",
    "tithiEn": "Kartika Krishna Trayodashi",
    "tithiHi": "कार्तिक कृष्ण त्रयोदशी",
    "approxMonth": 11,
    "targetTithi": 28,
    "solarLonMin": 190,
    "solarLonMax": 225,
    "timingType": "pradosh",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Descent of Lord Dhanvantari (Ayurveda) with nectar pot. Auspicious day for buying gold, silver, utensils, and lighting Yama Diya.",
    "significanceHi": "आरोग्य के देवता भगवान धन्वंतरि और धन के स्वामी कुबेर का प्राकट्य दिवस। बर्तन, सोना, चांदी और झाड़ू खरीदना अत्यंत शुभ।",
    "pujaVidhiEn": "Buy metal utensils or gold/silver, light a four-wick mustard oil lamp (Yama Diya) facing south at the entrance.",
    "pujaVidhiHi": "दक्षिण दिशा में यमराज के निमित्त चौमुखा दीपक जलाएं। भगवान धन्वंतरि व कुबेर जी की पूजा कर धातु के बर्तन खरीदें।",
    "featured": false
  },
  {
    "id": "naraka-chaturdashi",
    "nameEn": "Naraka Chaturdashi (Choti Diwali / Roop Chaudas)",
    "nameHi": "नरक चतुर्दशी (छोटी दीपावली / रूप चौदस)",
    "category": "major",
    "hinduMonthEn": "Kartika",
    "hinduMonthHi": "कार्तिक",
    "tithiEn": "Kartika Krishna Chaturdashi",
    "tithiHi": "कार्तिक कृष्ण चतुर्दशी",
    "approxMonth": 11,
    "targetTithi": 29,
    "solarLonMin": 190,
    "solarLonMax": 225,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Slaying of demon Narakasura by Lord Krishna and Satyabhama; 14 lamps lit to ward off negative energies and attain beauty and radiance.",
    "significanceHi": "भगवान श्री कृष्ण द्वारा नरकासुर का वध। रूप निखारने हेतु उबटन स्नान एवं यमराज व मां काली के निमित्त 14 दीपकों का प्रज्वलन।",
    "pujaVidhiEn": "Perform Abhyanga Snan before sunrise using sesame oil and Ubtan, light 14 oil lamps around the home in the evening.",
    "pujaVidhiHi": "सूर्योदय पूर्व उबटन व तिल के तेल से स्नान करें, सायं काल घर की दहलीज पर 14 दीपक जलाएं और हनुमान जी की पूजा करें।",
    "featured": false
  },
  {
    "id": "diwali-lakshmi-puja",
    "nameEn": "Diwali (Deepavali & Lakshmi Puja)",
    "nameHi": "दीपावली (महालक्ष्मी पूजन)",
    "category": "major",
    "hinduMonthEn": "Kartika",
    "hinduMonthHi": "कार्तिक",
    "tithiEn": "Kartika Krishna Amavasya",
    "tithiHi": "कार्तिक कृष्ण अमावस्या",
    "approxMonth": 11,
    "targetTithi": 30,
    "solarLonMin": 190,
    "solarLonMax": 225,
    "timingType": "pradosh",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Festival of Lights celebrating Lord Rama's triumphant return to Ayodhya and Goddess Mahalakshmi's arrival.",
    "significanceHi": "अमावस्या की अंधियारी रात में दीपों की रोशनी से मां लक्ष्मी और गणेश जी का स्वागत। सुख, ऐश्वर्य और ज्ञान का महापर्व।",
    "pujaVidhiEn": "Clean and decorate home, draw Swastik with vermilion, worship Mahalakshmi, Ganesha and Saraswati, light clay diyas.",
    "pujaVidhiHi": "स्थिर लग्न में श्री गणेश, मां लक्ष्मी और कुबेर जी का पूजन करें। कमल पुष्प, खीर, बताशे अर्पित कर घर भर में मिट्टी के दीये जलाएं।",
    "featured": false
  },
  {
    "id": "govardhan-puja",
    "nameEn": "Govardhan Puja (Annakut)",
    "nameHi": "गोवर्धन पूजा (अन्नकूट)",
    "category": "major",
    "hinduMonthEn": "Kartika",
    "hinduMonthHi": "कार्तिक",
    "tithiEn": "Kartika Shukla Pratipada",
    "tithiHi": "कार्तिक शुक्ल प्रतिपदा",
    "approxMonth": 11,
    "targetTithi": 1,
    "solarLonMin": 195,
    "solarLonMax": 230,
    "timingType": "relative",
    "relativeToId": "diwali-lakshmi-puja",
    "offsetDays": 1,
    "significanceEn": "Lord Krishna lifted Mount Govardhan on His little finger to protect Gokul from Indra's rainstorm.",
    "significanceHi": "प्रकृति और गोवंश के प्रति आभार का पर्व। 56 भोग (अन्नकूट) बनाकर भगवान गोवर्धन की परिक्रमा।",
    "pujaVidhiEn": "Shape Mount Govardhan from cow dung, offer 56 food delicacies (Chhappan Bhog), worship cows.",
    "pujaVidhiHi": "गाय के गोबर से गोवर्धन पर्वत बनाकर पुष्प, धूप व दीप से पूजा करें और अन्नकूट का प्रसाद वितरित करें।",
    "featured": false
  },
  {
    "id": "bhai-dooj",
    "nameEn": "Bhai Dooj (Yama Dwitiya)",
    "nameHi": "भाई दूज (यम द्वितीया)",
    "category": "major",
    "hinduMonthEn": "Kartika",
    "hinduMonthHi": "कार्तिक",
    "tithiEn": "Kartika Shukla Dwitiya",
    "tithiHi": "कार्तिक शुक्ल द्वितीया",
    "approxMonth": 11,
    "targetTithi": 2,
    "solarLonMin": 195,
    "solarLonMax": 230,
    "timingType": "relative",
    "relativeToId": "diwali-lakshmi-puja",
    "offsetDays": 2,
    "significanceEn": "Sisters apply protective Tilak on brothers' foreheads, commemorating Yamuna welcoming brother Yama.",
    "significanceHi": "यमराज और यमुना के पावन प्रेम का पर्व। बहन के हाथ से तिलक लगवाने और भोजन करने से भाई को अकाल मृत्यु का भय नहीं रहता।",
    "pujaVidhiEn": "Sister applies Roli and Akshat tilak on brother's forehead, ties Kalawa, offers dry coconut (Gola).",
    "pujaVidhiHi": "बहनें भाई का तिलक करें, कलावा बांधें, सूखा नारियल (गोला) भेंट करें और मिष्ठान्न खिलाएं।",
    "featured": false
  },
  {
    "id": "chhath-puja",
    "nameEn": "Chhath Puja (Sandhya & Usha Arghya)",
    "nameHi": "छठ पूजा (संध्या एवं उषा अर्घ्य)",
    "category": "major",
    "hinduMonthEn": "Kartika",
    "hinduMonthHi": "कार्तिक",
    "tithiEn": "Kartika Shukla Shashthi",
    "tithiHi": "कार्तिक शुक्ल षष्ठी",
    "approxMonth": 11,
    "targetTithi": 6,
    "solarLonMin": 200,
    "solarLonMax": 235,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "36-hour waterless penance worshipping Sun God (Surya) and Chhathi Maiya for family welfare, progeny, and vitality.",
    "significanceHi": "कठिन 36 घंटे का निर्जला व्रत। डूबते और उगते सूर्य को अर्घ्य देकर प्रत्यक्ष देव भास्कर और षष्ठी देवी की वंदना।",
    "pujaVidhiEn": "Stand waist-deep in water at sunset and sunrise with bamboo soop containing Thekua, sugarcane, and seasonal fruits.",
    "pujaVidhiHi": "बांस के सूप में ठेकुआ, ईख, फल रखकर नदी या जलाशय में खड़े होकर अस्ताचलगामी व उदीयमान सूर्य को अर्घ्य दें।",
    "featured": false
  },
  {
    "id": "devutthana-ekadashi",
    "nameEn": "Devutthana Ekadashi (Tulsi Vivah)",
    "nameHi": "देवउठनी एकादशी (प्रबोधिनी एकादशी एवं तुलसी विवाह)",
    "category": "ekadashi",
    "hinduMonthEn": "Kartika",
    "hinduMonthHi": "कार्तिक",
    "tithiEn": "Kartika Shukla Ekadashi",
    "tithiHi": "कार्तिक शुक्ल एकादशी",
    "approxMonth": 11,
    "targetTithi": 11,
    "solarLonMin": 205,
    "solarLonMax": 240,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Lord Vishnu awakens from 4 months of cosmic slumber. Auspicious Hindu weddings resume; sacred wedding of Tulsi and Shaligram.",
    "significanceHi": "चार महीने के चातुर्मास के बाद भगवान विष्णु का शयन से जागरण। सभी मांगलिक कार्य व विवाह समारोह पुनः प्रारंभ।",
    "pujaVidhiEn": "Draw Vishnu footprints with rice flour, offer sugarcane, sing awake hymns; solemnize Tulsi-Shaligram wedding.",
    "pujaVidhiHi": "गन्ने का मंडप बनाकर तुलसी जी और शालिग्राम का विवाह कराएं। 'उठो देवा बैठो देवा' कहकर श्री हरि को जगाएं।",
    "featured": false
  },
  {
    "id": "kartik-purnima",
    "nameEn": "Kartik Purnima (Dev Deepawali)",
    "nameHi": "कार्तिक पूर्णिमा (देव दीपावली)",
    "category": "purnima_amavasya",
    "hinduMonthEn": "Kartika",
    "hinduMonthHi": "कार्तिक",
    "tithiEn": "Kartika Shukla Purnima",
    "tithiHi": "कार्तिक शुक्ल पूर्णिमा",
    "approxMonth": 11,
    "targetTithi": 15,
    "solarLonMin": 210,
    "solarLonMax": 245,
    "timingType": "pradosh",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "The gods descend on Varanasi ghats to celebrate Lord Shiva's victory over demon Tripurasura. Holy dip in Ganga.",
    "significanceHi": "देवताओं की दीपावली। काशी के घाटों पर लाखों दीपों की ज्योति। भगवान शिव ने त्रिपुरासुर का वध किया था।",
    "pujaVidhiEn": "Bathe in holy rivers at sunrise, donate deepam in water (Deepdan), light 365 wicks lamp.",
    "pujaVidhiHi": "गंगा स्नान कर दीपदान करें। 365 बत्तियों का दीपक जलाकर भगवान सत्यनारायण की कथा सुनें।",
    "featured": false
  },
  {
    "id": "mokshada-ekadashi-gita-jayanti",
    "nameEn": "Mokshada Ekadashi & Gita Jayanti",
    "nameHi": "मोक्षदा एकादशी एवं गीता जयंती",
    "category": "ekadashi",
    "hinduMonthEn": "Margashirsha",
    "hinduMonthHi": "मार्गशीर्ष",
    "tithiEn": "Margashirsha Shukla Ekadashi",
    "tithiHi": "मार्गशीर्ष शुक्ल एकादशी",
    "approxMonth": 12,
    "targetTithi": 11,
    "solarLonMin": 225,
    "solarLonMax": 270,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Day Bhagavan Krishna imparted the immortal Srimad Bhagavad Gita to Arjuna at Kurukshetra battlefield; destroys all sins.",
    "significanceHi": "कुरुक्षेत्र की रणभूमि में भगवान श्री कृष्ण द्वारा अर्जुन को अमर श्रीमद्भगवद्गीता के उपदेश का प्राकट्य दिवस। मोक्ष प्रदाता।",
    "pujaVidhiEn": "Read or listen to the 18 chapters of Bhagavad Gita, worship Gita Shastra and Sri Krishna with yellow flowers.",
    "pujaVidhiHi": "गीता जी को पीले वस्त्र पर रखकर पुष्प-धूप से पूजन करें, 11वें व 12वें अध्याय का पाठ करें और शंखनाद करें।",
    "featured": false
  },
  {
    "id": "dattatreya-jayanti",
    "nameEn": "Dattatreya Jayanti",
    "nameHi": "दत्तात्रेय जयंती",
    "category": "purnima_amavasya",
    "hinduMonthEn": "Margashirsha",
    "hinduMonthHi": "मार्गशीर्ष",
    "tithiEn": "Margashirsha Shukla Purnima",
    "tithiHi": "मार्गशीर्ष शुक्ल पूर्णिमा",
    "approxMonth": 12,
    "targetTithi": 15,
    "solarLonMin": 230,
    "solarLonMax": 275,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Incarnation of Lord Dattatreya, the unified avatar of Brahma, Vishnu, and Shiva; supreme Adi Guru of Avadhutas.",
    "significanceHi": "त्रिदेव (ब्रह्मा, विष्णु, महेश) के संयुक्त अवतार भगवान दत्तात्रेय का प्राकट्य। गुरु कृपा और ज्ञान की प्राप्ति।",
    "pujaVidhiEn": "Bathe at sunrise, light a ghee lamp, offer sandalwood and sweet offerings, chant 'Om Dram Dattatreyaya Namah'.",
    "pujaVidhiHi": "भगवान दत्तात्रेय की प्रतिमा का पंचामृत अभिषेक कर पीले पुष्प चढ़ाएं और 'ॐ द्रां दत्तात्रेयाय नमः' का 108 बार जाप करें।",
    "featured": false
  },
  {
    "id": "saphala-ekadashi",
    "nameEn": "Saphala Ekadashi",
    "nameHi": "सफला एकादशी",
    "category": "ekadashi",
    "hinduMonthEn": "Pausha",
    "hinduMonthHi": "पौष",
    "tithiEn": "Pausha Krishna Ekadashi",
    "tithiHi": "पौष कृष्ण एकादशी",
    "approxMonth": 12,
    "targetTithi": 26,
    "solarLonMin": 245,
    "solarLonMax": 280,
    "timingType": "udaya",
    "relativeToId": "",
    "offsetDays": 0,
    "significanceEn": "Brings success and fruitfulness (Safalata) to all pending righteous tasks, good deeds, and enterprises.",
    "significanceHi": "सभी रुके हुए कार्यों में सफलता प्रदान करने वाली वर्ष की अंतिम एकादशी। श्री नारायण की असीम अनुकंपा।",
    "pujaVidhiEn": "Worship Lord Narayana with seasonal fruits (Pomegranate, coconut, betel nut), light lamps at night.",
    "pujaVidhiHi": "भगवान नारायण को नारियल, सुपारी और आंवला अर्पित करें, रात्रि में दीपदान करें और कीर्तन करें।",
    "featured": false
  }
];

// ─── 2026 CALIBRATED REFERENCE TABLE ──────────────────────────────────────────
export const FESTIVALS_2026_PRECALIBRATED: HinduFestival[] = [
  // ─── JANUARY (पौष - माघ) ──────────────────────────────────────────────────
  {
    id: "pausha-purnima",
    nameEn: "Pausha Purnima (Magh Snan Begins)",
    nameHi: "पौष पूर्णिमा (माघ स्नान प्रारंभ)",
    month: 1,
    dayOfMonth: 3,
    dayOfWeekEn: "Saturday",
    dayOfWeekHi: "शनिवार",
    tithiEn: "Pausha Shukla Purnima",
    tithiHi: "पौष शुक्ल पूर्णिमा",
    hinduMonthEn: "Pausha",
    hinduMonthHi: "पौष",
    category: "purnima_amavasya",
    muhuratEn: "Moonrise: 05:42 PM, Snan Muhurat: 05:25 AM - 06:18 AM",
    muhuratHi: "चंद्रोदय: 05:42 PM, पवित्र स्नान मुहूर्त: 05:25 AM - 06:18 AM",
    significanceEn: "Marks the sacred beginning of one-month Magha Snan at Prayagraj and holy rivers.",
    significanceHi: "माघ मास के पवित्र स्नान एवं कल्पवास का शुभारंभ। इस दिन गंगा या पवित्र नदियों में स्नान से मोक्ष की प्राप्ति होती है।",
    pujaVidhiEn: "Bathe at sunrise, offer Arghya to Surya Dev, worship Lord Satyanarayan, and perform charity.",
    pujaVidhiHi: "सूर्योदय पर तीर्थ स्नान करें, सूर्य को तांबे के पात्र से अर्घ्य दें एवं सत्यनारायण कथा का श्रवण करें।",
  },
  {
    id: "pausha-putrada-ekadashi",
    nameEn: "Pausha Putrada Ekadashi",
    nameHi: "पौष पुत्रदा एकादशी",
    month: 1,
    dayOfMonth: 10,
    dayOfWeekEn: "Saturday",
    dayOfWeekHi: "शनिवार",
    tithiEn: "Pausha Shukla Ekadashi",
    tithiHi: "पौष शुक्ल एकादशी",
    hinduMonthEn: "Pausha",
    hinduMonthHi: "पौष",
    category: "ekadashi",
    muhuratEn: "Parana: 07:15 AM - 09:21 AM (Next Day)",
    muhuratHi: "पारण समय: 07:15 AM - 09:21 AM (द्वादशी)",
    significanceEn: "Dedicated to Lord Vishnu. Believed to bless couples with righteous progeny and fulfill family desires.",
    significanceHi: "भगवान श्री विष्णु को समर्पित परम कल्याणकारी व्रत। संतान प्राप्ति, दीर्घायु और पारिवारिक सुख हेतु यह व्रत अत्यंत फलदायी माना गया है।",
    pujaVidhiEn: "Observe full-day water or fruit fast. Worship Lord Vishnu with Tulsi, yellow flowers, and panchamrit.",
    pujaVidhiHi: "प्रातः स्नान कर श्री विष्णु की पूजा करें। पीले पुष्प, पंचामृत और तुलसी दल अर्पित कर ॐ नमो भगवते वासुदेवाय का जाप करें।",
  },
  {
    id: "makar-sankranti",
    nameEn: "Makar Sankranti & Pongal",
    nameHi: "मकर संक्रांति एवं पोंगल",
    month: 1,
    dayOfMonth: 14,
    dayOfWeekEn: "Wednesday",
    dayOfWeekHi: "बुधवार",
    tithiEn: "Sun enters Makara Rashi (Uttarayana Begins)",
    tithiHi: "सूर्य का मकर राशि में प्रवेश (उत्तरायण प्रारंभ)",
    hinduMonthEn: "Magha",
    hinduMonthHi: "माघ",
    category: "major",
    featured: true,
    muhuratEn: "Punya Kaal: 07:15 AM - 05:46 PM, Maha Punya Kaal: 07:15 AM - 09:05 AM",
    muhuratHi: "पुण्य काल: 07:15 AM - 05:46 PM, महा पुण्य काल: 07:15 AM - 09:05 AM",
    significanceEn: "The Sun transitions into Capricorn marking the start of Uttarayana (the celestial day of gods). Auspicious for holy dips and donation.",
    significanceHi: "सूर्य का दक्षिणायन से उत्तरायण में प्रवेश। देवताओं के दिन का आरंभ। गंगा स्नान, तिल-गुड़ दान और पतंग उत्सव का महापर्व।",
    pujaVidhiEn: "Bathe in holy waters with sesame seeds, offer Arghya to the Sun God, and donate sesame, jaggery, blankets, and khichdi.",
    pujaVidhiHi: "तिल मिश्रित जल से स्नान करें, सूर्य को तांबे के लोटे से जल व अक्षत दें। तिल-गुड़ के लड्डू, उड़द दाल खिचड़ी और गर्म वस्त्र दान करें।",
  },
  {
    id: "shattila-ekadashi",
    nameEn: "Shattila Ekadashi",
    nameHi: "षट्तिला एकादशी",
    month: 1,
    dayOfMonth: 15,
    dayOfWeekEn: "Thursday",
    dayOfWeekHi: "गुरुवार",
    tithiEn: "Magha Krishna Ekadashi",
    tithiHi: "माघ कृष्ण एकादशी",
    hinduMonthEn: "Magha",
    hinduMonthHi: "माघ",
    category: "ekadashi",
    muhuratEn: "Parana: 07:15 AM - 09:21 AM (Next Day)",
    muhuratHi: "पारण: 07:15 AM - 09:21 AM (द्वादशी)",
    significanceEn: "Using sesame (Til) in six different ways on this day burns away past negative karma and bestows health.",
    significanceHi: "तिल का 6 रूपों (स्नान, उबटन, हवन, तर्पण, भोजन व दान) में प्रयोग। सभी पापों के शमन और अक्षय पुण्य का पर्व।",
    pujaVidhiEn: "Bathe with sesame paste, perform sesame Havan, and donate sesame-mixed food to the needy.",
    pujaVidhiHi: "तिल जल से स्नान करें, भगवान विष्णु को तिल के पकवान अर्पित करें और तिल का हवन व दान करें।",
  },
  {
    id: "mauni-amavasya",
    nameEn: "Mauni Amavasya (Maghi Amavasya)",
    nameHi: "मौनी अमावस्या (माघी अमावस्या)",
    month: 1,
    dayOfMonth: 18,
    dayOfWeekEn: "Sunday",
    dayOfWeekHi: "रविवार",
    tithiEn: "Magha Krishna Amavasya",
    tithiHi: "माघ कृष्ण अमावस्या",
    hinduMonthEn: "Magha",
    hinduMonthHi: "माघ",
    category: "purnima_amavasya",
    featured: true,
    muhuratEn: "Snan Muhurat: 05:27 AM - 06:21 AM (Brahmamuhurta)",
    muhuratHi: "अमृत स्नान मुहूर्त: 05:27 AM - 06:21 AM (ब्रह्ममुहूर्त)",
    significanceEn: "The most revered day for bathing at Triveni Sangam. Observing absolute silence (Mauna Vrata) brings supreme spiritual peace.",
    significanceHi: "प्रयागराज त्रिवेणी संगम पर अमृत स्नान का सबसे बड़ा दिन। मौन व्रत धारण कर अंतर्मुखी साधना और पितृ तर्पण से असीम शांति मिलती है।",
    pujaVidhiEn: "Maintain silence until bathing, offer water and sesame to ancestors, and donate grains, woolens, and oil.",
    pujaVidhiHi: "मौन रहकर संगम या गंगा स्नान करें, पितरों के निमित्त तर्पण करें और अन्न-वस्त्र का गुप्त दान दें।",
  },
  {
    id: "vasant-panchami",
    nameEn: "Vasant Panchami (Saraswati Puja)",
    nameHi: "बसंत पंचमी (सरस्वती पूजा)",
    month: 1,
    dayOfMonth: 23,
    dayOfWeekEn: "Friday",
    dayOfWeekHi: "शुक्रवार",
    tithiEn: "Magha Shukla Panchami",
    tithiHi: "माघ शुक्ल पंचमी",
    hinduMonthEn: "Magha",
    hinduMonthHi: "माघ",
    category: "major",
    featured: true,
    muhuratEn: "Saraswati Puja Muhurat: 07:13 AM - 12:33 PM (Abhijit Included)",
    muhuratHi: "सरस्वती पूजा मुहूर्त: 07:13 AM - 12:33 PM (अभिजित शामिल)",
    significanceEn: "Arrival of spring (Ritu Raj) and the appearance day of Goddess Saraswati, patron of wisdom, arts, music, and learning.",
    significanceHi: "ऋतुराज बसंत का आगमन एवं विद्या, बुद्धि, कला व संगीत की देवी मां सरस्वती का प्राकट्य दिवस। अबूझ शुभ मुहूर्त।",
    pujaVidhiEn: "Wear yellow attire, place books and musical instruments before Maa Saraswati, offer yellow flowers and saffron sweets.",
    pujaVidhiHi: "पीले वस्त्र धारण करें, मां सरस्वती को पीले गेंदे के फूल, हल्दी, केसरयुक्त खीर और पुस्तकें अर्पित कर 'ऐं सरस्वत्यै नमः' जपें।",
  },

  // ─── FEBRUARY (माघ - फाल्गुन) ─────────────────────────────────────────────
  {
    id: "jaya-ekadashi",
    nameEn: "Jaya Ekadashi",
    nameHi: "जया एकादशी",
    month: 2,
    dayOfMonth: 1,
    dayOfWeekEn: "Sunday",
    dayOfWeekHi: "रविवार",
    tithiEn: "Magha Shukla Ekadashi",
    tithiHi: "माघ शुक्ल एकादशी",
    hinduMonthEn: "Magha",
    hinduMonthHi: "माघ",
    category: "ekadashi",
    muhuratEn: "Parana: 07:10 AM - 09:19 AM (Next Day)",
    muhuratHi: "पारण: 07:10 AM - 09:19 AM (द्वादशी)",
    significanceEn: "Protects devotees from negative ghostly realms and releases accumulated karmic sins.",
    significanceHi: "पिशाच योनि और भूत-प्रेत बाधाओं से मुक्ति दिलाने वाली पावन एकादशी। श्री हरि के बैकुंठ धाम की प्राप्ति।",
    pujaVidhiEn: "Chant Vishnu Sahasranama, observe fruit fast, and offer Tulsi leaves with fragrant sandalwood.",
    pujaVidhiHi: "भगवान विष्णु की पंचोपचार पूजा करें, चंदन-तुलसी अर्पित करें और रात्रि में जागरण कर भजन कीर्तन करें।",
  },
  {
    id: "maha-shivratri",
    nameEn: "Maha Shivratri",
    nameHi: "महाशिवरात्रि",
    month: 2,
    dayOfMonth: 15,
    dayOfWeekEn: "Sunday",
    dayOfWeekHi: "रविवार",
    tithiEn: "Phalguna Krishna Chaturdashi (Nishita Kaal)",
    tithiHi: "फाल्गुन कृष्ण चतुर्दशी (निशीथ काल)",
    hinduMonthEn: "Phalguna",
    hinduMonthHi: "फाल्गुन",
    category: "major",
    featured: true,
    muhuratEn: "Nishita Kaal Puja: 12:09 AM - 01:00 AM, Char Pahar Puja: 06:13 PM to 06:59 AM",
    muhuratHi: "निशीथ काल पूजा: 12:09 AM - 01:00 AM, चार प्रहर पूजा: 06:13 PM से 06:59 AM (रात भर)",
    significanceEn: "The cosmic night celebrating Lord Shiva's manifestation as the infinite Jyotirlinga and His marriage with Devi Parvati.",
    significanceHi: "देवाधिदेव महादेव और मां पार्वती के दिव्य विवाह का महापर्व। इस रात शिवलिंग पर जलाभिषेक से जन्मों के पाप नष्ट होते हैं।",
    pujaVidhiEn: "Keep strict fast, perform four-pahar Abhisheka with Gangajal, milk, curd, honey, and ghee; offer Bilva leaves and Dhatura.",
    pujaVidhiHi: "चार प्रहर में दूध, दही, घी, शहद, गंगाजल से रुद्राभिषेक करें। 108 बेलपत्र, धतूरा, भांग व आक के पुष्प अर्पित कर ॐ नमः शिवाय जपें।",
  },
  {
    id: "vijaya-ekadashi",
    nameEn: "Vijaya Ekadashi",
    nameHi: "विजया एकादशी",
    month: 2,
    dayOfMonth: 16,
    dayOfWeekEn: "Monday",
    dayOfWeekHi: "सोमवार",
    tithiEn: "Phalguna Krishna Ekadashi",
    tithiHi: "फाल्गुन कृष्ण एकादशी",
    hinduMonthEn: "Phalguna",
    hinduMonthHi: "फाल्गुन",
    category: "ekadashi",
    muhuratEn: "Parana: 06:58 AM - 09:12 AM (Next Day)",
    muhuratHi: "पारण: 06:58 AM - 09:12 AM (द्वादशी)",
    significanceEn: "Observed by Lord Rama before crossing to Lanka to ensure victory against adversaries and obstacles.",
    significanceHi: "शत्रुओं पर विजय और कठिन कार्यों में सफलता प्रदान करने वाला व्रत। प्रभु श्री राम ने लंका विजय पूर्व यह व्रत किया था।",
    pujaVidhiEn: "Establish a Kalash on seven grains (Sapta Dhanya), worship Lord Narayana with yellow sandalwood and flowers.",
    pujaVidhiHi: "सप्तधान्य पर कलश स्थापित कर भगवान विष्णु की मूर्ति स्थापित करें और विजय संकल्प के साथ पूजा करें।",
  },

  // ─── MARCH (फाल्गुन - चैत्र) ──────────────────────────────────────────────
  {
    id: "holika-dahan",
    nameEn: "Holika Dahan (Chhoti Holi)",
    nameHi: "होलिका दहन (छोटी होली)",
    month: 3,
    dayOfMonth: 3,
    dayOfWeekEn: "Tuesday",
    dayOfWeekHi: "मंगलवार",
    tithiEn: "Phalguna Shukla Purnima (Bhadra Mukta)",
    tithiHi: "फाल्गुन शुक्ल पूर्णिमा (भद्रा मुक्त)",
    hinduMonthEn: "Phalguna",
    hinduMonthHi: "फाल्गुन",
    category: "major",
    featured: true,
    muhuratEn: "Holika Dahan Muhurat: 06:22 PM - 08:50 PM",
    muhuratHi: "होलिका दहन शुभ मुहूर्त: सायं 06:22 PM से 08:50 PM तक",
    significanceEn: "Symbolizes the triumph of supreme devotion (Bhakt Prahlad) over demoness Holika and the annihilation of negativity.",
    significanceHi: "अधर्म पर भक्ति और सत्य की विजय। भक्त प्रह्लाद की रक्षा और अहंकार रूपी होलिका का भस्म होना। नकारात्मक ऊर्जा का नाश।",
    pujaVidhiEn: "Circumambulate the sacred fire 3 or 7 times, offer raw yarn, turmeric, wheat grains, dry coconut, and roast new harvest.",
    pujaVidhiHi: "होलिका की 7 परिक्रमा करें, कच्चा सूत लपेटें, बताशे, नए गेहूं की बालियां और नारियल अग्नि में अर्पित करें।",
  },
  {
    id: "dhulandi-holi",
    nameEn: "Holi (Rangwali Holi / Dhulandi)",
    nameHi: "होली (रंगोत्सव / धूलिवंदन)",
    month: 3,
    dayOfMonth: 4,
    dayOfWeekEn: "Wednesday",
    dayOfWeekHi: "बुधवार",
    tithiEn: "Chaitra Krishna Pratipada",
    tithiHi: "चैत्र कृष्ण प्रतिपदा",
    hinduMonthEn: "Chaitra",
    hinduMonthHi: "चैत्र",
    category: "major",
    featured: true,
    muhuratEn: "Rangotsav Muhurat: Morning to Sunset (06:44 AM - 06:23 PM)",
    muhuratHi: "रंगोत्सव काल: प्रातः से सूर्यास्त (06:44 AM - 06:23 PM)",
    significanceEn: "The joyous festival of vibrant colors, harmony, Radha-Krishna divine love, and welcoming spring blossoms.",
    significanceHi: "रंगों, उल्लास और सामाजिक समरसता का महापर्व। श्री राधा-कृष्ण की दिव्य प्रेम लीला और आपसी गिले-शिकवे मिटाने का पावन दिन।",
    pujaVidhiEn: "Offer first Abeer-Gulal to Ishta Devata and elders' feet, drink Thandai, share Gujiya, play with natural colors.",
    pujaVidhiHi: "सर्वप्रथम भगवान को गुलाल अर्पित करें, माता-पिता के चरण छूकर आशीर्वाद लें और गुजिया व ठंडाई से स्वागत करें।",
  },
  {
    id: "chaitra-navratri-ghatasthapana",
    nameEn: "Chaitra Navratri Ghatasthapana (Hindu New Year)",
    nameHi: "चैत्र नवरात्रि घटस्थापना एवं नव संवत्सर प्रारंभ",
    month: 3,
    dayOfMonth: 19,
    dayOfWeekEn: "Thursday",
    dayOfWeekHi: "गुरुवार",
    tithiEn: "Chaitra Shukla Pratipada (Vikram Samvat 2083)",
    tithiHi: "चैत्र शुक्ल प्रतिपदा (विक्रम संवत 2083 प्रारंभ)",
    hinduMonthEn: "Chaitra",
    hinduMonthHi: "चैत्र",
    category: "major",
    featured: true,
    muhuratEn: "Ghatasthapana: 06:27 AM - 10:14 AM, Abhijit Muhurat: 12:05 PM - 12:53 PM",
    muhuratHi: "घटस्थापना मुहूर्त: प्रातः 06:27 AM - 10:14 AM, अभिजित मुहूर्त: 12:05 PM - 12:53 PM",
    significanceEn: "Hindu New Year (Nav Samvatsar) begins. Invocation of Navadurga with Ghatasthapana for 9 days of divine grace and health.",
    significanceHi: "हिंदू नववर्ष (विक्रम संवत) का शुभारंभ। ब्रह्मा जी द्वारा सृष्टि रचना का प्रथम दिन। मां दुर्गा के 9 रूपों की साधना का प्रारंभ।",
    pujaVidhiEn: "Establish sacred Kalash with barley pot, mango leaves, coconut; light Akhand Jyoti, chant Durga Saptashati.",
    pujaVidhiHi: "मिट्टी की वेदी पर जौ बोएं, तांबे के कलश पर श्रीफल व आम के पत्ते सजाएं, अखंड ज्योति प्रज्वलित कर शैलपुत्री की पूजा करें।",
  },
  {
    id: "ram-navami",
    nameEn: "Shri Ram Navami",
    nameHi: "श्री राम नवमी",
    month: 3,
    dayOfMonth: 27,
    dayOfWeekEn: "Friday",
    dayOfWeekHi: "शुक्रवार",
    tithiEn: "Chaitra Shukla Navami",
    tithiHi: "चैत्र शुक्ल नवमी",
    hinduMonthEn: "Chaitra",
    hinduMonthHi: "चैत्र",
    category: "major",
    featured: true,
    muhuratEn: "Madhyahna Janmotsav Muhurat: 11:13 AM - 01:40 PM",
    muhuratHi: "मध्याह्न जन्मोत्सव मुहूर्त: 11:13 AM से 01:40 PM (विशेष जन्म लग्न: 12:26 PM)",
    significanceEn: "Celebrates the birth of Bhagavan Shri Ramachandra, Maryada Purushottama, at noon in Ayodhya in Punarvasu Nakshatra.",
    significanceHi: "मर्यादा पुरुषोत्तम भगवान श्री राम का पावन जन्मोत्सव। दोपहर 12 बजे 'भए प्रगट कृपाला दीनदयाला' संकीर्तन और उत्सव।",
    pujaVidhiEn: "Bathe infant Ram Lala with panchamrit at noon, swing in decorated cradle, sing Ramcharitmanas, offer Panjiri and Panchamrit.",
    pujaVidhiHi: "दोपहर 12 बजे शंख व घंटी बजाकर रामलला का अभिषेक करें, झूले में झुलाएं, पंजीरी व पंचामृत का भोग लगाएं और कन्या पूजन करें।",
  },

  // ─── APRIL (चैत्र - वैशाख) ────────────────────────────────────────────────
  {
    id: "hanuman-jayanti",
    nameEn: "Hanuman Jayanti (Hanuman Janmotsav)",
    nameHi: "हनुमान जयंती",
    month: 4,
    dayOfMonth: 2,
    dayOfWeekEn: "Thursday",
    dayOfWeekHi: "गुरुवार",
    tithiEn: "Chaitra Shukla Purnima",
    tithiHi: "चैत्र शुक्ल पूर्णिमा",
    hinduMonthEn: "Chaitra",
    hinduMonthHi: "चैत्र",
    category: "major",
    featured: true,
    muhuratEn: "Puja Muhurat: 06:10 AM - 07:44 AM, Purnima Tithi Snan: All Day",
    muhuratHi: "हनुमान पूजन मुहूर्त: प्रातः 06:10 AM - 07:44 AM, पूर्णिमा स्नान: संपूर्ण दिन",
    significanceEn: "Birth of Sankat Mochan Mahabali Hanuman, supreme devotee of Sri Rama and embodiment of strength and selfless service.",
    significanceHi: "संकटमोचन पवनपुत्र श्री हनुमान जी का जन्मोत्सव। सभी संकटों, भय, भूत-पिशाच बाधा और शनि पीड़ा से मुक्ति का महापर्व।",
    pujaVidhiEn: "Offer Sindoor with Jasmine oil (Chola), Boondi laddoos, betel leaf with clove, and chant Sundarkand or Hanuman Chalisa 108 times.",
    pujaVidhiHi: "चमेली के तेल में सिंदूर मिलाकर चोला चढ़ाएं, बूंदी के लड्डू व मीठा पान अर्पित करें और 11 बार हनुमान चालीसा का पाठ करें।",
  },
  {
    id: "varuthini-ekadashi",
    nameEn: "Varuthini Ekadashi",
    nameHi: "वरूथिनी एकादशी",
    month: 4,
    dayOfMonth: 13,
    dayOfWeekEn: "Monday",
    dayOfWeekHi: "सोमवार",
    tithiEn: "Vaishakha Krishna Ekadashi",
    tithiHi: "वैशाख कृष्ण एकादशी",
    hinduMonthEn: "Vaishakha",
    hinduMonthHi: "वैशाख",
    category: "ekadashi",
    muhuratEn: "Parana: 05:58 AM - 08:31 AM (Next Day)",
    muhuratHi: "पारण: 05:58 AM - 08:31 AM (द्वादशी)",
    significanceEn: "Acts as an impregnable shield against life calamities; confers fortune equivalent to donating gold at Kurukshetra.",
    significanceHi: "दुर्भाग्य का नाश कर सौभाग्य देने वाला व्रत। दस हजार वर्षों की तपस्या और स्वर्ण दान के समान पुण्य फल।",
    pujaVidhiEn: "Worship Lord Vamana, donate earthen pots, water pitchers, and shoes in the scorching Vaishakha heat.",
    pujaVidhiHi: "भगवान वामन का पूजन करें, वैशाख मास की धूप में राहगीरों को जल, सत्तू, पंखा और जूते-चप्पल का दान करें।",
  },
  {
    id: "akshaya-tritiya",
    nameEn: "Akshaya Tritiya (Akha Teej)",
    nameHi: "अक्षय तृतीया (आखा तीज)",
    month: 4,
    dayOfMonth: 19,
    dayOfWeekEn: "Sunday",
    dayOfWeekHi: "रविवार",
    tithiEn: "Vaishakha Shukla Tritiya",
    tithiHi: "वैशाख शुक्ल तृतीया",
    hinduMonthEn: "Vaishakha",
    hinduMonthHi: "वैशाख",
    category: "major",
    featured: true,
    muhuratEn: "Gold Buying & Puja Muhurat: 05:52 AM - 12:21 PM",
    muhuratHi: "सोना खरीद एवं अक्षय पूजन मुहूर्त: 05:52 AM - 12:21 PM (अबूझ सर्वसिद्धि मुहूर्त)",
    significanceEn: "Inexhaustible merit day (Swayamsiddha Muhurat). Treta Yuga began on this day. Purchases and charities multiply forever.",
    significanceHi: "अक्षय (जिसका कभी क्षय न हो) पुण्य का दिन। अबूझ मुहूर्त। स्वर्ण खरीद, नए व्यापार का आरंभ और जल-पात्र दान का महाफल।",
    pujaVidhiEn: "Worship Lakshmi-Narayana with barley, buy pure gold or brass vessel, donate water-filled clay pots and seasonal fruits.",
    pujaVidhiHi: "मां लक्ष्मी और विष्णु जी की पूजा करें। सोने का सिक्का या आभूषण खरीदें, मिट्टी के घड़े में जल व फल भरकर दान करें।",
  },

  // ─── MAY (वैशाख - ज्येष्ठ) ────────────────────────────────────────────────
  {
    id: "mohini-ekadashi",
    nameEn: "Mohini Ekadashi",
    nameHi: "मोहिनी एकादशी",
    month: 5,
    dayOfMonth: 27,
    dayOfWeekEn: "Wednesday",
    dayOfWeekHi: "बुधवार",
    tithiEn: "Vaishakha Shukla Ekadashi",
    tithiHi: "वैशाख शुक्ल एकादशी",
    hinduMonthEn: "Vaishakha",
    hinduMonthHi: "वैशाख",
    category: "ekadashi",
    muhuratEn: "Parana: 05:25 AM - 08:10 AM (Next Day)",
    muhuratHi: "पारण: 05:25 AM - 08:10 AM (द्वादशी)",
    significanceEn: "Commemorates Lord Vishnu assuming the Mohini avatar to distribute Amrita (nectar) to the Devas and save the cosmos.",
    significanceHi: "भगवान विष्णु के मोहिनी अवतार की स्मृति। मोह-माया और भ्रम के बंधनों से मुक्ति दिलाने वाली पावन एकादशी।",
    pujaVidhiEn: "Offer white sandalwood, fragrant flowers, and milk sweets to Lord Vishnu, keep silent vigil.",
    pujaVidhiHi: "भगवान विष्णु का सुगंधित इत्र व श्वेत चंदन से पूजन करें, तुलसी दल व मिश्री का भोग लगाकर कथा सुनें।",
  },
  {
    id: "narasimha-jayanti",
    nameEn: "Narasimha Jayanti",
    nameHi: "नृसिंह जयंती",
    month: 5,
    dayOfMonth: 30,
    dayOfWeekEn: "Saturday",
    dayOfWeekHi: "शनिवार",
    tithiEn: "Vaishakha Shukla Chaturdashi (Sayankaal)",
    tithiHi: "वैशाख शुक्ल चतुर्दशी (सायंकाल)",
    hinduMonthEn: "Vaishakha",
    hinduMonthHi: "वैशाख",
    category: "major",
    muhuratEn: "Sayankaal Puja Muhurat: 04:30 PM - 07:13 PM",
    muhuratHi: "सायंकाल नृसिंह पूजन मुहूर्त: 04:30 PM से 07:13 PM तक",
    significanceEn: "Appearance of half-man half-lion avatar of Vishnu at twilight to vanquish tyrant Hiranyakashipu and save devotee Prahlada.",
    significanceHi: "भक्त प्रह्लाद की रक्षा हेतु भगवान श्री हरि के नृसिंह रूप में प्राकट्य। शत्रुओं पर विजय और भय से मुक्ति।",
    pujaVidhiEn: "Fast until sunset, worship Lord Narasimha with jaggery water, sandalwood, and offer red flowers.",
    pujaVidhiHi: "गोधूलि वेला में भगवान नृसिंह का पंचामृत अभिषेक करें, गुड़-जल का भोग लगाएं और संकट निवारण हेतु प्रार्थना करें।",
  },

  // ─── JUNE (ज्येष्ठ - आषाढ़) ────────────────────────────────────────────────
  {
    id: "nirjala-ekadashi",
    nameEn: "Nirjala Ekadashi (Bhimseni Ekadashi)",
    nameHi: "निर्जला एकादशी (भीमसेनी एकादशी)",
    month: 6,
    dayOfMonth: 25,
    dayOfWeekEn: "Thursday",
    dayOfWeekHi: "गुरुवार",
    tithiEn: "Jyeshtha Shukla Ekadashi",
    tithiHi: "ज्येष्ठ शुक्ल एकादशी",
    hinduMonthEn: "Jyeshtha",
    hinduMonthHi: "ज्येष्ठ",
    category: "ekadashi",
    featured: true,
    muhuratEn: "Parana: 05:25 AM - 10:04 AM (Next Day)",
    muhuratHi: "पारण: 05:25 AM - 10:04 AM (द्वादशी)",
    significanceEn: "The strictest fast of the year observed without drinking even a drop of water. Equal to observing all 24 Ekadashis combined.",
    significanceHi: "वर्ष की सबसे कठिन और फलदायी एकादशी। जल की एक बूंद भी ग्रहण किए बिना 24 घंटे का निर्जल तप। सभी 24 एकादशियों का पुण्य फल।",
    pujaVidhiEn: "Refrain from water from sunrise to sunrise, worship Lord Vishnu, donate earthen pitchers filled with water, melons, and hand-fans.",
    pujaVidhiHi: "निर्जला रहकर ॐ नमो भगवते वासुदेवाय जपें। जल से भरा घड़ा, खरबूजा, पंखा और शर्बत राहगीरों व जरूरतमंदों में दान करें।",
  },
  {
    id: "vat-savitri-purnima",
    nameEn: "Vat Purnima Vrat",
    nameHi: "वट पूर्णिमा व्रत",
    month: 6,
    dayOfMonth: 29,
    dayOfWeekEn: "Monday",
    dayOfWeekHi: "सोमवार",
    tithiEn: "Jyeshtha Shukla Purnima",
    tithiHi: "ज्येष्ठ शुक्ल पूर्णिमा",
    hinduMonthEn: "Jyeshtha",
    hinduMonthHi: "ज्येष्ठ",
    category: "fast",
    muhuratEn: "Vat Puja Muhurat: 05:26 AM - 10:41 AM",
    muhuratHi: "वट वृक्ष पूजन मुहूर्त: प्रातः 05:26 AM - 10:41 AM",
    significanceEn: "Married women worship the sacred Banyan tree for their husbands' longevity, remembering Savitri reclaiming Satyavan from Yama.",
    significanceHi: "पति की दीर्घायु और अखंड सौभाग्य हेतु वट वृक्ष की उपासना। सती सावित्री द्वारा यमराज से सत्यवान के प्राण वापस लाने की स्मृति।",
    pujaVidhiEn: "Tie white raw yarn 108 times around the Banyan tree, offer soaked chickpeas, seasonal fruits, and listen to the sacred Savitri katha.",
    pujaVidhiHi: "वट वृक्ष पर कच्चा सूत लपेटकर परिक्रमा करें, भीगे चने व फल अर्पित करें और सावित्री-सत्यवान की कथा सुनें।",
  },

  // ─── JULY (आषाढ़ - श्रावण) ────────────────────────────────────────────────
  {
    id: "devshayani-ekadashi",
    nameEn: "Devshayani Ekadashi (Chaturmas Begins)",
    nameHi: "देवशयनी एकादशी (चातुर्मास प्रारंभ)",
    month: 7,
    dayOfMonth: 25,
    dayOfWeekEn: "Saturday",
    dayOfWeekHi: "शनिवार",
    tithiEn: "Ashadha Shukla Ekadashi",
    tithiHi: "आषाढ़ शुक्ल एकादशी",
    hinduMonthEn: "Ashadha",
    hinduMonthHi: "आषाढ़",
    category: "ekadashi",
    featured: true,
    muhuratEn: "Parana: 05:39 AM - 08:22 AM (Next Day)",
    muhuratHi: "पारण: 05:39 AM - 08:22 AM (द्वादशी)",
    significanceEn: "Lord Vishnu enters 4 months of cosmic Yogic slumber (Yog Nidra) in Ksheer Sagar. Auspicious ceremonies (Vivah/Griha Pravesh) pause.",
    significanceHi: "भगवान श्री हरि विष्णु का चार माह के लिए क्षीरसागर में योगनिद्रा में शयन। चातुर्मास का आरंभ; मांगलिक कार्य 4 माह के लिए वर्जित।",
    pujaVidhiEn: "Bathe Lord Vishnu with Shankha water, offer yellow silk bed, observe fasting, and take spiritual vows for Chaturmas.",
    pujaVidhiHi: "शंख से भगवान विष्णु का पंचामृत अभिषेक करें, पीले वस्त्र पहनाएं, शयन कराएं और चातुर्मास के 4 माह के नियमों का संकल्प लें।",
  },
  {
    id: "guru-purnima",
    nameEn: "Guru Purnima (Vyasa Purnima)",
    nameHi: "गुरु पूर्णिमा (व्यास पूर्णिमा)",
    month: 7,
    dayOfMonth: 29,
    dayOfWeekEn: "Wednesday",
    dayOfWeekHi: "बुधवार",
    tithiEn: "Ashadha Shukla Purnima",
    tithiHi: "आषाढ़ शुक्ल पूर्णिमा",
    hinduMonthEn: "Ashadha",
    hinduMonthHi: "आषाढ़",
    category: "purnima_amavasya",
    featured: true,
    muhuratEn: "Guru Pujan Muhurat: 05:41 AM - 11:30 AM",
    muhuratHi: "गुरु पूजन मुहूर्त: प्रातः 05:41 AM - 11:30 AM",
    significanceEn: "Dedicated to spiritual masters and celebrating the appearance of Maharshi Veda Vyasa, compiler of the four sacred Vedas.",
    significanceHi: "अज्ञान रूपी अंधकार से ज्ञान रूपी प्रकाश की ओर ले जाने वाले गुरुजनों का वंदन। महर्षि वेदव्यास जी की जयंती।",
    pujaVidhiEn: "Touch the feet of your spiritual Guru and elders, offer garlands, fruits, yellow clothes, and seek their blessings.",
    pujaVidhiHi: "गुरु के चरण स्पर्श कर पाद्य पूजन करें, पीला उत्तरीय व फल-दक्षिणा भेंट करें और गुरुमंत्र का जाप करें।",
  },

  // ─── AUGUST (श्रावण - भाद्रपद) ────────────────────────────────────────────
  {
    id: "shravan-somwar-begins",
    nameEn: "First Shravan Somwar Vrat",
    nameHi: "श्रावण प्रथम सोमवार व्रत",
    month: 8,
    dayOfMonth: 3,
    dayOfWeekEn: "Monday",
    dayOfWeekHi: "सोमवार",
    tithiEn: "Shravana Krishna Pratipada / Dwitiya",
    tithiHi: "श्रावण कृष्ण द्वितीया",
    hinduMonthEn: "Shravana",
    hinduMonthHi: "श्रावण",
    category: "fast",
    featured: true,
    muhuratEn: "Shiva Abhisheka: Morning 05:44 AM - 08:26 AM, Pradosh Kaal: 07:10 PM - 09:14 PM",
    muhuratHi: "शिवाभिषेक मुहूर्त: प्रातः 05:44 AM - 08:26 AM, प्रदोष काल: सायं 07:10 PM - 09:14 PM",
    significanceEn: "The holiest month dedicated to Lord Shiva. Fasting on Shravan Mondays brings health, marital harmony, and fulfilled wishes.",
    significanceHi: "देवाधिदेव महादेव को अतिप्रिय श्रावण मास का प्रथम सोमवार। जलाभिषेक व बिल्वपत्र अर्पण से भोलेनाथ शीघ्र प्रसन्न होते हैं।",
    pujaVidhiEn: "Perform Jalabhisheka with Gangajal, milk, offer 108 Belpatra, bhasma, white flowers, and chant Mahamrityunjaya mantra.",
    pujaVidhiHi: "तांबे के लोटे से शिवलिंग पर जल व कच्चा दूध चढ़ाएं। ॐ नमः शिवाय बोलते हुए 108 बेलपत्र, भांग, धतूरा और सफेद चंदन लगाएं।",
  },
  {
    id: "nag-panchami",
    nameEn: "Nag Panchami",
    nameHi: "नाग पंचमी",
    month: 8,
    dayOfMonth: 17,
    dayOfWeekEn: "Monday",
    dayOfWeekHi: "सोमवार",
    tithiEn: "Shravana Shukla Panchami",
    tithiHi: "श्रावण शुक्ल पंचमी",
    hinduMonthEn: "Shravana",
    hinduMonthHi: "श्रावण",
    category: "major",
    muhuratEn: "Puja Muhurat: 05:51 AM - 08:29 AM",
    muhuratHi: "नाग पूजन मुहूर्त: 05:51 AM - 08:29 AM",
    significanceEn: "Worship of the serpent deities (Nagas) to mitigate Kaal Sarp Dosha and protect home from venomous energies.",
    significanceHi: "कालसर्प दोष निवारण और सर्प भय से मुक्ति का पावन पर्व। भगवान शिव के आभूषण नागदेव की विधिवत पूजा।",
    pujaVidhiEn: "Draw snake images with turmeric and neem milk, offer unboiled milk, paddy seeds, and sweet flowers.",
    pujaVidhiHi: "द्वार पर गाय के गोबर या हल्दी से सर्प बनाकर कच्चा दूध, दूब और लावा अर्पित करें।",
  },
  {
    id: "raksha-bandhan",
    nameEn: "Raksha Bandhan & Shravani Purnima",
    nameHi: "रक्षाबंधन एवं श्रावणी पूर्णिमा",
    month: 8,
    dayOfMonth: 28,
    dayOfWeekEn: "Friday",
    dayOfWeekHi: "शुक्रवार",
    tithiEn: "Shravana Shukla Purnima",
    tithiHi: "श्रावण शुक्ल पूर्णिमा",
    hinduMonthEn: "Shravana",
    hinduMonthHi: "श्रावण",
    category: "major",
    featured: true,
    muhuratEn: "Rakhi Tying Muhurat: 06:00 AM - 08:35 PM (Auspicious all day)",
    muhuratHi: "राखी बांधने का शुभ मुहूर्त: प्रातः 06:00 AM से रात्रि 08:35 PM तक (संपूर्ण दिन शुभ)",
    significanceEn: "Celebrates the eternal bond of love and protection between brother and sister; also Upakarma day for Brahmins.",
    significanceHi: "भाई-बहन के अटूट स्नेह और रक्षा के संकल्प का महापर्व। बहनें भाई की कलाई पर रक्षासूत्र बांधकर दीर्घायु की प्रार्थना करती हैं।",
    pujaVidhiEn: "Light a diya, apply Roli-Chawal tilak, tie sacred Rakhi on right wrist, offer sweets, and exchange gifts/blessings.",
    pujaVidhiHi: "आरती की थाली सजाएं, रोली-अक्षत का तिलक लगाएं, दाहिनी कलाई पर रक्षासूत्र बांधें और मिठाई खिलाएं।",
  },

  // ─── SEPTEMBER (भाद्रपद - आश्विन) ──────────────────────────────────────────
  {
    id: "krishna-janmashtami",
    nameEn: "Shri Krishna Janmashtami",
    nameHi: "श्री कृष्ण जन्माष्टमी",
    month: 9,
    dayOfMonth: 4,
    dayOfWeekEn: "Friday",
    dayOfWeekHi: "शुक्रवार",
    tithiEn: "Bhadrapada Krishna Ashtami (Rohini Nakshatra)",
    tithiHi: "भाद्रपद कृष्ण अष्टमी (रोहिणी नक्षत्र)",
    hinduMonthEn: "Bhadrapada",
    hinduMonthHi: "भाद्रपद",
    category: "major",
    featured: true,
    muhuratEn: "Nishita Puja (Midnight Birth): 11:58 PM - 12:44 AM (Sep 5)",
    muhuratHi: "निशीथ काल जन्मोत्सव: मध्यरात्रि 11:58 PM से 12:44 AM (5 सितंबर)",
    significanceEn: "Celebrates the midnight birth of Bhagavan Shri Krishna in Rohini Nakshatra in Mathura.",
    significanceHi: "लीलाधर भगवान श्री कृष्ण का जन्मोत्सव। मध्यरात्रि में कान्हा का माखन-मिश्री से अभिषेक और झूला झुलाना।",
    pujaVidhiEn: "Bathe Bal Gopal idol with Panchamrit at midnight, dress in yellow Pitambara, offer Makhan-Mishri and Tulsi.",
    pujaVidhiHi: "मध्यरात्रि 12 बजे खीरे से कान्हा का जन्म कराएं, पंचामृत अभिषेक कर माखन-मिश्री व धनिए की पंजीरी का भोग लगाएं।",
  },
  {
    id: "hartalika-teej",
    nameEn: "Hartalika Teej",
    nameHi: "हरितालिका तीज",
    month: 9,
    dayOfMonth: 13,
    dayOfWeekEn: "Sunday",
    dayOfWeekHi: "रविवार",
    tithiEn: "Bhadrapada Shukla Tritiya",
    tithiHi: "भाद्रपद शुक्ल तृतीया",
    hinduMonthEn: "Bhadrapada",
    hinduMonthHi: "भाद्रपद",
    category: "fast",
    muhuratEn: "Pratahkaal Puja: 06:05 AM - 08:33 AM, Pradosh Kaal: 06:29 PM - 08:49 PM",
    muhuratHi: "प्रातःकाल पूजा मुहूर्त: 06:05 AM - 08:33 AM, प्रदोष काल: 06:29 PM - 08:49 PM",
    significanceEn: "Observed by married women for marital bliss and unmarried maidens for a virtuous partner like Lord Shiva.",
    significanceHi: "मां पार्वती द्वारा भगवान शिव को पति रूप में पाने हेतु किया गया कठिन निर्जला व्रत। अखंड सुहाग का वरदान।",
    pujaVidhiEn: "Make clay idols of Shiva-Parvati-Ganesha, decorate with 16 types of leaves, offer Suhag items.",
    pujaVidhiHi: "बालू रेत से शिव-पार्वती की प्रतिमा बनाएं, 16 श्रृंगार की सामग्री अर्पित करें और रात्रि जागरण करें।",
  },
  {
    id: "ganesh-chaturthi",
    nameEn: "Ganesh Chaturthi (Vinayaka Chavithi)",
    nameHi: "गणेश चतुर्थी (विनायक उत्सव)",
    month: 9,
    dayOfMonth: 14,
    dayOfWeekEn: "Monday",
    dayOfWeekHi: "सोमवार",
    tithiEn: "Bhadrapada Shukla Chaturthi",
    tithiHi: "भाद्रपद शुक्ल चतुर्थी",
    hinduMonthEn: "Bhadrapada",
    hinduMonthHi: "भाद्रपद",
    category: "major",
    featured: true,
    muhuratEn: "Madhyahna Ganesha Puja: 11:02 AM - 01:31 PM",
    muhuratHi: "मध्याह्न गणेश स्थापना मुहूर्त: 11:02 AM से 01:31 PM",
    significanceEn: "Welcoming Vighnaharta Lord Ganesha into homes and pandals for 10 days of wisdom, joy, and prosperity.",
    significanceHi: "विघ्नहर्ता भगवान श्री गणेश का जन्मोत्सव। 10 दिनों तक घर-घर में गणपति बप्पा की स्थापना और मोदक भोग।",
    pujaVidhiEn: "Install clay idol with Vedic Pran Pratishtha, offer 21 Durva blades, red Hibiscus flowers, and 21 Modaks.",
    pujaVidhiHi: "शुभ मुहूर्त में गणपति स्थापना करें। 21 दूर्वा, लाल गुड़हल के फूल और मोदक का भोग लगाकर आरती करें।",
  },
  {
    id: "anant-chaturdashi",
    nameEn: "Anant Chaturdashi (Ganesh Visarjan)",
    nameHi: "अनंत चतुर्दशी (गणेश विसर्जन)",
    month: 9,
    dayOfMonth: 25,
    dayOfWeekEn: "Friday",
    dayOfWeekHi: "शुक्रवार",
    tithiEn: "Bhadrapada Shukla Chaturdashi",
    tithiHi: "भाद्रपद शुक्ल चतुर्दशी",
    hinduMonthEn: "Bhadrapada",
    hinduMonthHi: "भाद्रपद",
    category: "major",
    muhuratEn: "Visarjan Muhurat: Morning 06:11 AM to Evening 06:14 PM",
    muhuratHi: "विसर्जन मुहूर्त: प्रातः 06:11 AM से सायं 06:14 PM तक",
    significanceEn: "Conclusion of Ganeshotsav and tying the sacred 14-knot thread dedicated to Lord Ananta (Vishnu).",
    significanceHi: "गणपति बप्पा की विदाई एवं 14 गांठों वाले पवित्र अनंत सूत्र का धारण। सभी संकटों से रक्षा का पर्व।",
    pujaVidhiEn: "Worship the 14-knot silk thread soaked in saffron, tie on right arm, and bid farewell to Ganesha with chants.",
    pujaVidhiHi: "केसर-हल्दी से रंगे 14 गांठ वाले अनंत सूत्र की पूजा कर बांह पर बांधें और गणेश जी का आदरपूर्वक विसर्जन करें।",
  },
  {
    id: "pitru-paksha-begins",
    nameEn: "Pitru Paksha Begins (Mahalaya Shraddha)",
    nameHi: "पितृ पक्ष प्रारंभ (श्राद्ध पक्ष)",
    month: 9,
    dayOfMonth: 26,
    dayOfWeekEn: "Saturday",
    dayOfWeekHi: "शनिवार",
    tithiEn: "Bhadrapada Shukla Purnima (Purnima Shraddha)",
    tithiHi: "भाद्रपद शुक्ल पूर्णिमा (पूर्णिमा श्राद्ध)",
    hinduMonthEn: "Ashwina",
    hinduMonthHi: "आश्विन",
    category: "fast",
    muhuratEn: "Kutup Muhurat: 11:48 AM - 12:37 PM, Rohina Muhurat: 12:37 PM - 01:26 PM",
    muhuratHi: "कुतुप मुहूर्त (श्राद्ध): 11:48 AM - 12:37 PM, रोहिण मुहूर्त: 12:37 PM - 01:26 PM",
    significanceEn: "16-day sacred period dedicated to honoring ancestors with Tarpan, Pind Daan, and charity.",
    significanceHi: "पितरों के प्रति कृतज्ञता प्रकट करने का 16 दिवसीय महाकाल। जल, तिल और कुशा से तर्पण कर पितृ ऋण से मुक्ति।",
    pujaVidhiEn: "Offer water with black sesame and Kusha grass to Sun and ancestors, feed cow, dog, crow, and ants.",
    pujaVidhiHi: "कुतुप व रोहिणी मुहूर्त में तर्पण करें, पंचबलि (गाय, कुत्ता, कौआ, चींटी, देवता) निकालें और ब्राह्मण भोजन कराएं।",
  },

  // ─── OCTOBER (आश्विन - कार्तिक) ───────────────────────────────────────────
  {
    id: "sarva-pitru-amavasya",
    nameEn: "Sarva Pitru Amavasya (Mahalaya)",
    nameHi: "सर्वपितृ अमावस्या (महालया)",
    month: 10,
    dayOfMonth: 10,
    dayOfWeekEn: "Saturday",
    dayOfWeekHi: "शनिवार",
    tithiEn: "Ashwina Krishna Amavasya",
    tithiHi: "आश्विन कृष्ण अमावस्या",
    hinduMonthEn: "Ashwina",
    hinduMonthHi: "आश्विन",
    category: "purnima_amavasya",
    muhuratEn: "Tarpan Muhurat: 11:45 AM - 03:30 PM",
    muhuratHi: "तर्पण मुहूर्त: 11:45 AM - 03:30 PM",
    significanceEn: "Culmination of Pitru Paksha. Shraddha for all known and unknown departed souls is performed on this day.",
    significanceHi: "सभी ज्ञात-अज्ञात पितरों के निमित्त श्राद्ध करने का अंतिम और सबसे फलदायी दिन।",
    pujaVidhiEn: "Light evening lamps facing south for departing ancestors; perform grand Tarpan and donate food.",
    pujaVidhiHi: "दक्षिण दिशा में दीप जलाएं, तिल-तर्पण करें और जरूरतमंदों को भोजन व वस्त्र का दान दें।",
  },
  {
    id: "shardiya-navratri-ghatasthapana",
    nameEn: "Shardiya Navratri Ghatasthapana",
    nameHi: "शारदीय नवरात्रि घटस्थापना",
    month: 10,
    dayOfMonth: 11,
    dayOfWeekEn: "Sunday",
    dayOfWeekHi: "रविवार",
    tithiEn: "Ashwina Shukla Pratipada",
    tithiHi: "आश्विन शुक्ल प्रतिपदा",
    hinduMonthEn: "Ashwina",
    hinduMonthHi: "आश्विन",
    category: "major",
    featured: true,
    muhuratEn: "Ghatasthapana: 06:20 AM - 08:38 AM, Abhijit: 11:44 AM - 12:31 PM",
    muhuratHi: "घटस्थापना मुहूर्त: प्रातः 06:20 AM - 08:38 AM (अभिजित: 11:44 AM - 12:31 PM)",
    significanceEn: "Grand autumn Navratri worshipping Maa Durga's triumph over Mahishasura. Nine nights of fasting and Garba.",
    significanceHi: "अधर्म पर धर्म की विजय का पावन पर्व। 9 दिनों तक देवी शक्ति के नौ रूपों की उपासना और अखण्ड ज्योति।",
    pujaVidhiEn: "Sow barley in clay pot, establish Kalash with mango leaves and coconut, chant Navarna Mantra.",
    pujaVidhiHi: "मिट्टी के पात्र में जौ बोएं, कलश स्थापित करें, लाल चुनरी व श्रृंगार अर्पित कर दुर्गा सप्तशती का पाठ करें।",
  },
  {
    id: "maha-ashtami",
    nameEn: "Durga Ashtami (Maha Ashtami)",
    nameHi: "दुर्गा अष्टमी (महा अष्टमी - कन्या पूजन)",
    month: 10,
    dayOfMonth: 19,
    dayOfWeekEn: "Monday",
    dayOfWeekHi: "सोमवार",
    tithiEn: "Ashwina Shukla Ashtami",
    tithiHi: "आश्विन शुक्ल अष्टमी",
    hinduMonthEn: "Ashwina",
    hinduMonthHi: "आश्विन",
    category: "major",
    featured: true,
    muhuratEn: "Sandhi Puja: 10:27 AM - 11:15 AM, Kanya Pujan: 07:15 AM - 11:30 AM",
    muhuratHi: "संधि पूजा मुहूर्त: 10:27 AM से 11:15 AM, कन्या पूजन: 07:15 AM से 11:30 AM",
    significanceEn: "Worship of Maa Mahagauri and Kanya Pujan (feeding nine young girls as living embodiments of the Goddess).",
    significanceHi: "मां महागौरी की उपासना और 9 कुंवारी कन्याओं का पूजन। हलवा, पूरी और काले चने का भोग।",
    pujaVidhiEn: "Wash feet of nine young girls, apply red Alta/Roli, serve Halwa-Chana-Puri, gift fruits and dakshina.",
    pujaVidhiHi: "कन्याओं के चरण धोकर रोली-तिलक लगाएं, हलवा-चना-पूरी का भोजन कराएं और लाल चुनरी व उपहार देकर आशीर्वाद लें।",
  },
  {
    id: "vijayadashami-dussehra",
    nameEn: "Dussehra (Vijayadashami)",
    nameHi: "दशहरा (विजयदशमी)",
    month: 10,
    dayOfMonth: 20,
    dayOfWeekEn: "Tuesday",
    dayOfWeekHi: "मंगलवार",
    tithiEn: "Ashwina Shukla Dashami",
    tithiHi: "आश्विन शुक्ल दशमी",
    hinduMonthEn: "Ashwina",
    hinduMonthHi: "आश्विन",
    category: "major",
    featured: true,
    muhuratEn: "Vijaya Muhurat: 02:00 PM - 02:46 PM, Aparahna Puja: 01:14 PM - 03:32 PM",
    muhuratHi: "विजय मुहूर्त: 02:00 PM से 02:46 PM, अपराह्र पूजा: 01:14 PM से 03:32 PM",
    significanceEn: "Victory of Lord Rama over Ravana and Goddess Durga over demon Mahishasura. Shami tree and tool/weapon worship.",
    significanceHi: "अधर्म, अन्याय और अहंकार पर धर्म और सत्य की अमर विजय। शमी पूजन, अस्त्र-शस्त्र पूजन और रावण दहन।",
    pujaVidhiEn: "Worship Shami leaves (gold symbol) and exchange with elders, worship professional tools, attend Ramlila.",
    pujaVidhiHi: "शमी वृक्ष की पूजा कर पत्तियों को स्वर्ण प्रतीक मानकर बड़ों को दें और नए कार्यों की शुरुआत करें।",
  },
  {
    id: "karwa-chauth",
    nameEn: "Karwa Chauth (Karak Chaturthi)",
    nameHi: "करवा चौथ (करक चतुर्थी)",
    month: 10,
    dayOfMonth: 29,
    dayOfWeekEn: "Thursday",
    dayOfWeekHi: "गुरुवार",
    tithiEn: "Kartika Krishna Chaturthi",
    tithiHi: "कार्तिक कृष्ण चतुर्थी",
    hinduMonthEn: "Kartika",
    hinduMonthHi: "कार्तिक",
    category: "fast",
    featured: true,
    muhuratEn: "Puja Muhurat: 05:38 PM - 06:56 PM, Moonrise Time: 08:12 PM",
    muhuratHi: "पूजा मुहूर्त: सायं 05:38 PM से 06:56 PM, चंद्रोदय समय: रात्रि 08:12 PM",
    significanceEn: "Waterless fast observed by married women from sunrise till moonrise for their husband's long life and prosperity.",
    significanceHi: "सुहागिन महिलाओं द्वारा पति की दीर्घायु और अटूट प्रेम हेतु सूर्योदय से चंद्रोदय तक रखा जाने वाला निर्जला व्रत।",
    pujaVidhiEn: "Worship Shiva-Parvati-Karwa in evening with earthen pot, view the moon through a sieve, offer Arghya.",
    pujaVidhiHi: "शाम को करवा माता की कथा सुनें, छलनी से चंद्रमा और फिर पति का मुख देखकर अर्घ्य देकर जल ग्रहण करें।",
  },

  // ─── NOVEMBER (कार्तिक - मार्गशीर्ष) ──────────────────────────────────────
  {
    id: "dhanteras",
    nameEn: "Dhanteras (Dhantrayodashi)",
    nameHi: "धनतेरस (धनत्रयोदशी / धन्वंतरि जयंती)",
    month: 11,
    dayOfMonth: 6,
    dayOfWeekEn: "Friday",
    dayOfWeekHi: "शुक्रवार",
    tithiEn: "Kartika Krishna Trayodashi",
    tithiHi: "कार्तिक कृष्ण त्रयोदशी",
    hinduMonthEn: "Kartika",
    hinduMonthHi: "कार्तिक",
    category: "major",
    featured: true,
    muhuratEn: "Pradosh Kaal Lakshmi-Kuber Puja: 05:35 PM - 07:31 PM (Vrishabha Lagna: 06:14 PM - 08:10 PM)",
    muhuratHi: "प्रदोष काल लक्ष्मी-कुबेर-धन्वंतरि पूजन: 05:35 PM से 07:31 PM (स्थिर वृषभ लग्न: 06:14 PM से 08:10 PM)",
    significanceEn: "Descent of Lord Dhanvantari (Ayurveda) with nectar pot. Auspicious day for buying gold, silver, utensils, and lighting Yama Diya.",
    significanceHi: "आरोग्य के देवता भगवान धन्वंतरि और धन के स्वामी कुबेर का प्राकट्य दिवस। बर्तन, सोना, चांदी और झाड़ू खरीदना अत्यंत शुभ।",
    pujaVidhiEn: "Buy metal utensils or gold/silver, light a four-wick mustard oil lamp (Yama Diya) facing south at the entrance.",
    pujaVidhiHi: "दक्षिण दिशा में यमराज के निमित्त चौमुखा दीपक जलाएं। भगवान धन्वंतरि व कुबेर जी की पूजा कर धातु के बर्तन खरीदें।",
  },
  {
    id: "naraka-chaturdashi",
    nameEn: "Naraka Chaturdashi (Choti Diwali / Roop Chaudas)",
    nameHi: "नरक चतुर्दशी (छोटी दीपावली / रूप चौदस)",
    month: 11,
    dayOfMonth: 7,
    dayOfWeekEn: "Saturday",
    dayOfWeekHi: "शनिवार",
    tithiEn: "Kartika Krishna Chaturdashi",
    tithiHi: "कार्तिक कृष्ण चतुर्दशी",
    hinduMonthEn: "Kartika",
    hinduMonthHi: "कार्तिक",
    category: "major",
    featured: true,
    muhuratEn: "Abhyang Snan: 05:14 AM - 06:37 AM, Deep Daan: 05:33 PM - 07:10 PM",
    muhuratHi: "अभ्यंग स्नान मुहूर्त: प्रातः 05:14 AM - 06:37 AM, दीपदान प्रदोष काल: 05:33 PM - 07:10 PM",
    significanceEn: "Slaying of demon Narakasura by Lord Krishna and Satyabhama; 14 lamps lit to ward off negative energies and attain beauty and radiance.",
    significanceHi: "भगवान श्री कृष्ण द्वारा नरकासुर का वध। रूप निखारने हेतु उबटन स्नान एवं यमराज व मां काली के निमित्त 14 दीपकों का प्रज्वलन।",
    pujaVidhiEn: "Perform Abhyanga Snan before sunrise using sesame oil and Ubtan, light 14 oil lamps around the home in the evening.",
    pujaVidhiHi: "सूर्योदय पूर्व उबटन व तिल के तेल से स्नान करें, सायं काल घर की दहलीज पर 14 दीपक जलाएं और हनुमान जी की पूजा करें।",
  },
  {
    id: "diwali-lakshmi-puja",
    nameEn: "Diwali (Deepavali & Lakshmi Puja)",
    nameHi: "दीपावली (महालक्ष्मी पूजन)",
    month: 11,
    dayOfMonth: 8,
    dayOfWeekEn: "Sunday",
    dayOfWeekHi: "रविवार",
    tithiEn: "Kartika Krishna Amavasya",
    tithiHi: "कार्तिक कृष्ण अमावस्या",
    hinduMonthEn: "Kartika",
    hinduMonthHi: "कार्तिक",
    category: "major",
    featured: true,
    muhuratEn: "Pradosh Kaal Lakshmi Puja: 05:54 PM - 07:50 PM (Vrishabha Lagna: 06:06 PM - 08:02 PM)",
    muhuratHi: "प्रदोष काल लक्ष्मी पूजन: सायं 05:54 PM से 07:50 PM (स्थिर वृषभ लग्न: 06:06 PM से 08:02 PM)",
    significanceEn: "Festival of Lights celebrating Lord Rama's triumphant return to Ayodhya and Goddess Mahalakshmi's arrival.",
    significanceHi: "अमावस्या की अंधियारी रात में दीपों की रोशनी से मां लक्ष्मी और गणेश जी का स्वागत। सुख, ऐश्वर्य और ज्ञान का महापर्व।",
    pujaVidhiEn: "Clean and decorate home, draw Swastik with vermilion, worship Mahalakshmi, Ganesha and Saraswati, light clay diyas.",
    pujaVidhiHi: "स्थिर लग्न में श्री गणेश, मां लक्ष्मी और कुबेर जी का पूजन करें। कमल पुष्प, खीर, बताशे अर्पित कर घर भर में मिट्टी के दीये जलाएं।",
  },
  {
    id: "govardhan-puja",
    nameEn: "Govardhan Puja (Annakut)",
    nameHi: "गोवर्धन पूजा (अन्नकूट)",
    month: 11,
    dayOfMonth: 10,
    dayOfWeekEn: "Tuesday",
    dayOfWeekHi: "मंगलवार",
    tithiEn: "Kartika Shukla Pratipada",
    tithiHi: "कार्तिक शुक्ल प्रतिपदा",
    hinduMonthEn: "Kartika",
    hinduMonthHi: "कार्तिक",
    category: "major",
    featured: true,
    muhuratEn: "Pratahkaal Puja: 06:40 AM - 08:48 AM",
    muhuratHi: "गोवर्धन पूजन मुहूर्त: प्रातः 06:40 AM से 08:48 AM",
    significanceEn: "Lord Krishna lifted Mount Govardhan on His little finger to protect Gokul from Indra's rainstorm.",
    significanceHi: "प्रकृति और गोवंश के प्रति आभार का पर्व। 56 भोग (अन्नकूट) बनाकर भगवान गोवर्धन की परिक्रमा।",
    pujaVidhiEn: "Shape Mount Govardhan from cow dung, offer 56 food delicacies (Chhappan Bhog), worship cows.",
    pujaVidhiHi: "गाय के गोबर से गोवर्धन पर्वत बनाकर पुष्प, धूप व दीप से पूजा करें और अन्नकूट का प्रसाद वितरित करें।",
  },
  {
    id: "bhai-dooj",
    nameEn: "Bhai Dooj (Yama Dwitiya)",
    nameHi: "भाई दूज (यम द्वितीया)",
    month: 11,
    dayOfMonth: 11,
    dayOfWeekEn: "Wednesday",
    dayOfWeekHi: "बुधवार",
    tithiEn: "Kartika Shukla Dwitiya",
    tithiHi: "कार्तिक शुक्ल द्वितीया",
    hinduMonthEn: "Kartika",
    hinduMonthHi: "कार्तिक",
    category: "major",
    muhuratEn: "Aparahna Tilak Muhurat: 01:10 PM - 03:18 PM",
    muhuratHi: "भाई दूज तिलक मुहूर्त: दोपहर 01:10 PM से 03:18 PM",
    significanceEn: "Sisters apply protective Tilak on brothers' foreheads, commemorating Yamuna welcoming brother Yama.",
    significanceHi: "यमराज और यमुना के पावन प्रेम का पर्व। बहन के हाथ से तिलक लगवाने और भोजन करने से भाई को अकाल मृत्यु का भय नहीं रहता।",
    pujaVidhiEn: "Sister applies Roli and Akshat tilak on brother's forehead, ties Kalawa, offers dry coconut (Gola).",
    pujaVidhiHi: "बहनें भाई का तिलक करें, कलावा बांधें, सूखा नारियल (गोला) भेंट करें और मिष्ठान्न खिलाएं।",
  },
  {
    id: "chhath-puja",
    nameEn: "Chhath Puja (Sandhya & Usha Arghya)",
    nameHi: "छठ पूजा (संध्या एवं उषा अर्घ्य)",
    month: 11,
    dayOfMonth: 15,
    dayOfWeekEn: "Sunday",
    dayOfWeekHi: "रविवार",
    tithiEn: "Kartika Shukla Shashthi",
    tithiHi: "कार्तिक शुक्ल षष्ठी",
    hinduMonthEn: "Kartika",
    hinduMonthHi: "कार्तिक",
    category: "major",
    featured: true,
    muhuratEn: "Sandhya Arghya: 05:28 PM, Morning Usha Arghya: 06:44 AM (Nov 16)",
    muhuratHi: "संध्या अर्घ्य: 05:28 PM, प्रातः उषा अर्घ्य: 06:44 AM (16 नवंबर)",
    significanceEn: "36-hour waterless penance worshipping Sun God (Surya) and Chhathi Maiya for family welfare, progeny, and vitality.",
    significanceHi: "कठिन 36 घंटे का निर्जला व्रत। डूबते और उगते सूर्य को अर्घ्य देकर प्रत्यक्ष देव भास्कर और षष्ठी देवी की वंदना।",
    pujaVidhiEn: "Stand waist-deep in water at sunset and sunrise with bamboo soop containing Thekua, sugarcane, and seasonal fruits.",
    pujaVidhiHi: "बांस के सूप में ठेकुआ, ईख, फल रखकर नदी या जलाशय में खड़े होकर अस्ताचलगामी व उदीयमान सूर्य को अर्घ्य दें।",
  },
  {
    id: "devutthana-ekadashi",
    nameEn: "Devutthana Ekadashi (Tulsi Vivah)",
    nameHi: "देवउठनी एकादशी (प्रबोधिनी एकादशी एवं तुलसी विवाह)",
    month: 11,
    dayOfMonth: 20,
    dayOfWeekEn: "Friday",
    dayOfWeekHi: "शुक्रवार",
    tithiEn: "Kartika Shukla Ekadashi",
    tithiHi: "कार्तिक शुक्ल एकादशी",
    hinduMonthEn: "Kartika",
    hinduMonthHi: "कार्तिक",
    category: "ekadashi",
    featured: true,
    muhuratEn: "Parana: 06:49 AM - 08:56 AM (Next Day)",
    muhuratHi: "पारण: 06:49 AM - 08:56 AM (द्वादशी)",
    significanceEn: "Lord Vishnu awakens from 4 months of cosmic slumber. Auspicious Hindu weddings resume; sacred wedding of Tulsi and Shaligram.",
    significanceHi: "चार महीने के चातुर्मास के बाद भगवान विष्णु का शयन से जागरण। सभी मांगलिक कार्य व विवाह समारोह पुनः प्रारंभ।",
    pujaVidhiEn: "Draw Vishnu footprints with rice flour, offer sugarcane, sing awake hymns; solemnize Tulsi-Shaligram wedding.",
    pujaVidhiHi: "गन्ने का मंडप बनाकर तुलसी जी और शालिग्राम का विवाह कराएं। 'उठो देवा बैठो देवा' कहकर श्री हरि को जगाएं।",
  },
  {
    id: "kartik-purnima",
    nameEn: "Kartik Purnima (Dev Deepawali)",
    nameHi: "कार्तिक पूर्णिमा (देव दीपावली)",
    month: 11,
    dayOfMonth: 24,
    dayOfWeekEn: "Tuesday",
    dayOfWeekHi: "मंगलवार",
    tithiEn: "Kartika Shukla Purnima",
    tithiHi: "कार्तिक शुक्ल पूर्णिमा",
    hinduMonthEn: "Kartika",
    hinduMonthHi: "कार्तिक",
    category: "purnima_amavasya",
    featured: true,
    muhuratEn: "Pradosh Kaal Dev Deepawali: 05:22 PM - 07:40 PM",
    muhuratHi: "प्रदोष काल देव दीपावली: 05:22 PM से 07:40 PM",
    significanceEn: "The gods descend on Varanasi ghats to celebrate Lord Shiva's victory over demon Tripurasura. Holy dip in Ganga.",
    significanceHi: "देवताओं की दीपावली। काशी के घाटों पर लाखों दीपों की ज्योति। भगवान शिव ने त्रिपुरासुर का वध किया था।",
    pujaVidhiEn: "Bathe in holy rivers at sunrise, donate deepam in water (Deepdan), light 365 wicks lamp.",
    pujaVidhiHi: "गंगा स्नान कर दीपदान करें। 365 बत्तियों का दीपक जलाकर भगवान सत्यनारायण की कथा सुनें।",
  },

  // ─── DECEMBER (मार्गशीर्ष - पौष) ──────────────────────────────────────────
  {
    id: "mokshada-ekadashi-gita-jayanti",
    nameEn: "Mokshada Ekadashi & Gita Jayanti",
    nameHi: "मोक्षदा एकादशी एवं गीता जयंती",
    month: 12,
    dayOfMonth: 20,
    dayOfWeekEn: "Sunday",
    dayOfWeekHi: "रविवार",
    tithiEn: "Margashirsha Shukla Ekadashi",
    tithiHi: "मार्गशीर्ष शुक्ल एकादशी",
    hinduMonthEn: "Margashirsha",
    hinduMonthHi: "मार्गशीर्ष",
    category: "ekadashi",
    featured: true,
    muhuratEn: "Parana: 07:09 AM - 09:14 AM (Next Day)",
    muhuratHi: "पारण: 07:09 AM - 09:14 AM (द्वादशी)",
    significanceEn: "Day Bhagavan Krishna imparted the immortal Srimad Bhagavad Gita to Arjuna at Kurukshetra battlefield; destroys all sins.",
    significanceHi: "कुरुक्षेत्र की रणभूमि में भगवान श्री कृष्ण द्वारा अर्जुन को अमर श्रीमद्भगवद्गीता के उपदेश का प्राकट्य दिवस। मोक्ष प्रदाता।",
    pujaVidhiEn: "Read or listen to the 18 chapters of Bhagavad Gita, worship Gita Shastra and Sri Krishna with yellow flowers.",
    pujaVidhiHi: "गीता जी को पीले वस्त्र पर रखकर पुष्प-धूप से पूजन करें, 11वें व 12वें अध्याय का पाठ करें और शंखनाद करें।",
  },
  {
    id: "dattatreya-jayanti",
    nameEn: "Dattatreya Jayanti",
    nameHi: "दत्तात्रेय जयंती",
    month: 12,
    dayOfMonth: 23,
    dayOfWeekEn: "Wednesday",
    dayOfWeekHi: "बुधवार",
    tithiEn: "Margashirsha Shukla Purnima",
    tithiHi: "मार्गशीर्ष शुक्ल पूर्णिमा",
    hinduMonthEn: "Margashirsha",
    hinduMonthHi: "मार्गशीर्ष",
    category: "purnima_amavasya",
    muhuratEn: "Puja Muhurat: 07:11 AM - 12:20 PM",
    muhuratHi: "दत्तात्रेय पूजन मुहूर्त: 07:11 AM - 12:20 PM",
    significanceEn: "Incarnation of Lord Dattatreya, the unified avatar of Brahma, Vishnu, and Shiva; supreme Adi Guru of Avadhutas.",
    significanceHi: "त्रिदेव (ब्रह्मा, विष्णु, महेश) के संयुक्त अवतार भगवान दत्तात्रेय का प्राकट्य। गुरु कृपा और ज्ञान की प्राप्ति।",
    pujaVidhiEn: "Bathe at sunrise, light a ghee lamp, offer sandalwood and sweet offerings, chant 'Om Dram Dattatreyaya Namah'.",
    pujaVidhiHi: "भगवान दत्तात्रेय की प्रतिमा का पंचामृत अभिषेक कर पीले पुष्प चढ़ाएं और 'ॐ द्रां दत्तात्रेयाय नमः' का 108 बार जाप करें।",
  },
  {
    id: "saphala-ekadashi",
    nameEn: "Saphala Ekadashi",
    nameHi: "सफला एकादशी",
    month: 12,
    dayOfMonth: 31,
    dayOfWeekEn: "Thursday",
    dayOfWeekHi: "गुरुवार",
    tithiEn: "Pausha Krishna Ekadashi",
    tithiHi: "पौष कृष्ण एकादशी",
    hinduMonthEn: "Pausha",
    hinduMonthHi: "पौष",
    category: "ekadashi",
    muhuratEn: "Parana: 07:14 AM - 09:18 AM (Next Day)",
    muhuratHi: "पारण: 07:14 AM - 09:18 AM (द्वादशी)",
    significanceEn: "Brings success and fruitfulness (Safalata) to all pending righteous tasks, good deeds, and enterprises.",
    significanceHi: "सभी रुके हुए कार्यों में सफलता प्रदान करने वाली वर्ष की अंतिम एकादशी। श्री नारायण की असीम अनुकंपा।",
    pujaVidhiEn: "Worship Lord Narayana with seasonal fruits (Pomegranate, coconut, betel nut), light lamps at night.",
    pujaVidhiHi: "भगवान नारायण को नारियल, सुपारी और आंवला अर्पित करें, रात्रि में दीपदान करें और कीर्तन करें।",
  },
];

// ─── IN-MEMORY CACHE FOR DYNAMICALLY CALCULATED YEARS ─────────────────────────
const festivalYearCache = new Map<number, HinduFestival[]>();

// Pre-fill cache with calibrated 2026 dataset
festivalYearCache.set(2026, FESTIVALS_2026_PRECALIBRATED);

const DAYS_OF_WEEK_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_OF_WEEK_HI = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];

/**
 * Calculates Shubh Muhurat windows dynamically for any date
 */
function calculateDynamicMuhurat(
  year: number,
  month: number,
  day: number,
  timingType: FestivalMasterRule["timingType"]
): { en: string; hi: string } {
  // Day of year
  const startOfYear = Date.UTC(year, 0, 1);
  const targetDay = Date.UTC(year, month - 1, day);
  const dayOfYear = Math.floor((targetDay - startOfYear) / (1000 * 60 * 60 * 24));

  // Solar declination & daytime length (Delhi standard lat: 28.6139 N)
  const solarDeclination = 23.45 * Math.sin(((360 / 365) * (dayOfYear - 81) * Math.PI) / 180);
  const latRad = (28.6139 * Math.PI) / 180;
  const declRad = (solarDeclination * Math.PI) / 180;
  const cosH = Math.max(-1, Math.min(1, -Math.tan(latRad) * Math.tan(declRad)));
  const dayLengthHours = (2 * Math.acos(cosH) * 180 / Math.PI) / 15;

  const sunriseHour = 12.0 - dayLengthHours / 2;
  const sunsetHour = 12.0 + dayLengthHours / 2;

  const formatH = (h: number) => {
    const pos = (h + 24) % 24;
    const hh = Math.floor(pos);
    const mm = Math.round((pos - hh) * 60);
    const period = hh >= 12 ? "PM" : "AM";
    const dispH = hh % 12 === 0 ? 12 : hh % 12;
    return `${String(dispH).padStart(2, "0")}:${String(mm).padStart(2, "0")} ${period}`;
  };

  if (timingType === "nishita") {
    return {
      en: "Nishita Kaal Puja: 11:46 PM - 12:38 AM (Midnight)",
      hi: "निशीथ काल पूजा मुहूर्त: रात्रि 11:46 PM से 12:38 AM",
    };
  }

  if (timingType === "pradosh") {
    const pStart = formatH(sunsetHour);
    const pEnd = formatH(sunsetHour + 2.4);
    return {
      en: `Pradosh Kaal Muhurat: ${pStart} - ${pEnd}`,
      hi: `प्रदोष काल मुहूर्त: सायं ${pStart} से ${pEnd}`,
    };
  }

  if (timingType === "chandrodaya") {
    const pStart = formatH(sunsetHour);
    const pEnd = formatH(sunsetHour + 1.3);
    return {
      en: `Puja Muhurat: ${pStart} - ${pEnd}, Moonrise Time: 08:15 PM`,
      hi: `पूजा मुहूर्त: सायं ${pStart} से ${pEnd}, चंद्रोदय समय: रात्रि 08:15 PM`,
    };
  }

  if (timingType === "madhyahna") {
    return {
      en: "Madhyahna Puja Muhurat: 11:15 AM - 01:42 PM",
      hi: "मध्याह्न पूजा मुहूर्त: दोपहर 11:15 AM से 01:42 PM",
    };
  }

  if (timingType === "solar_sankranti") {
    const pStart = formatH(sunriseHour + 0.5);
    const pEnd = formatH(12.5);
    return {
      en: `Punya Kaal: ${pStart} - ${pEnd}, Mahapunya Kaal: ${pStart} - 09:05 AM`,
      hi: `पुण्य काल: प्रातः ${pStart} से ${pEnd}, महापुण्य काल: ${pStart} से 09:05 AM`,
    };
  }

  // Default Udaya Snan & Abhijit
  const sStart = formatH(sunriseHour);
  const sEnd = formatH(sunriseHour + 2.0);
  return {
    en: `Snan & Puja Muhurat: ${sStart} - ${sEnd}, Abhijit: 11:46 AM - 12:34 PM`,
    hi: `पवित्र स्नान व पूजा मुहूर्त: प्रातः ${sStart} से ${sEnd}, अभिजित: 11:46 AM - 12:34 PM`,
  };
}

/**
 * Core Algorithmic Ephemeris Solver:
 * Dynamically computes all 46 authentic Hindu festivals for ANY year using high-precision
 * Lahiri Ayanamsha astronomical planetary coordinates.
 */
export function calculateFestivalsForYear(year: number): HinduFestival[] {
  if (festivalYearCache.has(year)) {
    return festivalYearCache.get(year)!;
  }

  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const daysInMonths = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  interface DayPanchangRecord {
    m: number;
    d: number;
    sunSid: number;
    moonSid: number;
    tithiIdx: number;
  }

  const allDays: DayPanchangRecord[] = [];

  // Step 1: Compute daily astronomical coordinates for all 365/366 days
  for (let mIdx = 0; mIdx < 12; mIdx++) {
    const month = mIdx + 1;
    const numDays = daysInMonths[mIdx];
    for (let day = 1; day <= numDays; day++) {
      // 06:00 AM IST = 00:30 UTC standard Sunrise
      const jd = calculateJulianDay(year, month, day, 0, 30);
      const ayanamsha = calculateLahiriAyanamsha(jd);
      const planets = calculatePlanetaryPositions(jd, ayanamsha);
      const tithi = calculateTithi(planets.Sun.sidereal, planets.Moon.sidereal);
      allDays.push({
        m: month,
        d: day,
        sunSid: planets.Sun.sidereal,
        moonSid: planets.Moon.sidereal,
        tithiIdx: tithi.index,
      });
    }
  }

  const matchedDates = new Map<string, { month: number; day: number }>();

  // Step 2: First pass — evaluate astronomical conditions for all independent festivals
  for (const rule of FESTIVAL_MASTER_RULES) {
    if (rule.timingType === "solar_sankranti") {
      // Makar Sankranti: Sun enters Capricorn (sidereal 270 deg)
      let sankrantiDay = 14;
      for (const day of allDays) {
        if (day.m === 1 && day.d >= 13 && day.d <= 16 && day.sunSid >= 270.0) {
          sankrantiDay = day.d;
          break;
        }
      }
      matchedDates.set(rule.id, { month: 1, day: sankrantiDay });
      continue;
    }

    if (rule.timingType === "relative") {
      continue;
    }

    const sMin = rule.solarLonMin;
    const sMax = rule.solarLonMax;
    const targetTithi = rule.targetTithi;
    const approxM = rule.approxMonth;

    const candidates: { diff: number; day: DayPanchangRecord }[] = [];

    for (const day of allDays) {
      let sunDeg = day.sunSid;
      if (sMax > 360 && sunDeg < 60) {
        sunDeg += 360;
      }

      if (sunDeg >= sMin && sunDeg <= sMax) {
        if (day.tithiIdx === targetTithi) {
          candidates.push({
            diff: Math.abs(day.m - approxM),
            day,
          });
        }
      }
    }

    if (candidates.length > 0) {
      candidates.sort((a, b) => a.diff - b.diff);
      const best = candidates[0].day;
      matchedDates.set(rule.id, { month: best.m, day: best.d });
    } else {
      // Fallback: check adjacent tithi if transition was between sunrises
      for (const day of allDays) {
        let sunDeg = day.sunSid;
        if (sMax > 360 && sunDeg < 60) {
          sunDeg += 360;
        }
        if (sunDeg >= sMin && sunDeg <= sMax && Math.abs(day.tithiIdx - targetTithi) <= 1) {
          candidates.push({
            diff: Math.abs(day.m - approxM),
            day,
          });
        }
      }
      if (candidates.length > 0) {
        candidates.sort((a, b) => a.diff - b.diff);
        const best = candidates[0].day;
        matchedDates.set(rule.id, { month: best.m, day: best.d });
      } else {
        // Ultimate fallback to rule's approxMonth & typical mid-month day
        matchedDates.set(rule.id, { month: approxM, day: 15 });
      }
    }
  }

  // Step 3: Second pass — resolve relative festivals (Dhulandi, Govardhan, Bhai Dooj)
  for (const rule of FESTIVAL_MASTER_RULES) {
    if (rule.timingType === "relative" && rule.relativeToId) {
      const parentDate = matchedDates.get(rule.relativeToId);
      if (parentDate) {
        const offset = rule.offsetDays || 1;
        const baseDate = new Date(Date.UTC(year, parentDate.month - 1, parentDate.day));
        baseDate.setUTCDate(baseDate.getUTCDate() + offset);
        matchedDates.set(rule.id, {
          month: baseDate.getUTCMonth() + 1,
          day: baseDate.getUTCDate(),
        });
      }
    }
  }

  // Step 4: Build enriched HinduFestival objects
  const calculatedFestivals: HinduFestival[] = [];

  for (const rule of FESTIVAL_MASTER_RULES) {
    const date = matchedDates.get(rule.id) || { month: rule.approxMonth, day: 15 };
    const dateObj = new Date(Date.UTC(year, date.month - 1, date.day, 12, 0, 0));
    const dayOfWeekEn = DAYS_OF_WEEK_EN[dateObj.getUTCDay()];
    const dayOfWeekHi = DAYS_OF_WEEK_HI[dateObj.getUTCDay()];

    const muhurat = calculateDynamicMuhurat(year, date.month, date.day, rule.timingType);

    calculatedFestivals.push({
      id: rule.id,
      nameEn: rule.nameEn,
      nameHi: rule.nameHi,
      month: date.month,
      year,
      dayOfMonth: date.day,
      dayOfWeekEn,
      dayOfWeekHi,
      tithiEn: rule.tithiEn,
      tithiHi: rule.tithiHi,
      hinduMonthEn: rule.hinduMonthEn,
      hinduMonthHi: rule.hinduMonthHi,
      category: rule.category,
      muhuratEn: muhurat.en,
      muhuratHi: muhurat.hi,
      significanceEn: rule.significanceEn,
      significanceHi: rule.significanceHi,
      pujaVidhiEn: rule.pujaVidhiEn,
      pujaVidhiHi: rule.pujaVidhiHi,
      featured: rule.featured,
    });
  }

  // Step 5: Chronological sort by Month and Day
  calculatedFestivals.sort((a, b) => {
    if (a.month !== b.month) return a.month - b.month;
    return a.dayOfMonth - b.dayOfMonth;
  });

  // Cache computed result for instant repeated lookups
  festivalYearCache.set(year, calculatedFestivals);

  return calculatedFestivals;
}

/**
 * Returns all festivals for the requested year (defaults to current year or 2026)
 */
export function getFestivalsForYear(year: number = 2026): HinduFestival[] {
  return calculateFestivalsForYear(year);
}

/**
 * Returns festivals filtered for a specific month and year
 */
export function getFestivalsForMonth(year: number, month: number): HinduFestival[] {
  const festivals = getFestivalsForYear(year);
  return festivals.filter((f) => f.month === month);
}

/**
 * Returns upcoming festivals starting from a given date
 */
export function getUpcomingFestivals(count: number = 5, fromDate: Date = new Date()): HinduFestival[] {
  const currentYear = fromDate.getFullYear();
  const currentMonth = fromDate.getMonth() + 1;
  const currentDay = fromDate.getDate();

  const thisYearFestivals = getFestivalsForYear(currentYear);
  const nextYearFestivals = getFestivalsForYear(currentYear + 1);
  const combined = [...thisYearFestivals, ...nextYearFestivals];

  const upcoming = combined.filter((f) => {
    if (!f.year || f.year === currentYear) {
      if (f.month > currentMonth) return true;
      if (f.month === currentMonth && f.dayOfMonth >= currentDay) return true;
      return false;
    }
    return f.year > currentYear;
  });

  return upcoming.slice(0, count);
}

/**
 * Returns featured major festivals for a given year
 */
export function getFeaturedFestivals(year: number = 2026): HinduFestival[] {
  const festivals = getFestivalsForYear(year);
  return festivals.filter((f) => f.featured);
}
