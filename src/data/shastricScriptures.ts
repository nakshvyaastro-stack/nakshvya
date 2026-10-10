/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Canonical Vedic Scriptures Database
 * Authoritative Sanskrit Shlokas, Translations, and Mathematical Rule Derivations.
 * Zero 3rd-party dependencies — 100% self-hosted on AstroGuru.
 */

export interface ShastricScripture {
  id: string;
  slug: string;
  treatise: string;
  treatiseSanskrit: string;
  author: string;
  era: string;
  chapter: string;
  chapterNumber: number;
  verses: string;
  topic: string;
  sanskritShloka: string;
  iast: string;
  englishPurport: string;
  hindiPurport: string;
  mathematicalRule: string;
  engineModule: string;
}

export const SHASTRIC_SCRIPTURES: ShastricScripture[] = [
  {
    id: "bphs-kuja-dosha-bhanga",
    slug: "bphs-mangal-dosha-cancellation",
    treatise: "Brihat Parashara Hora Shastra",
    treatiseSanskrit: "बृहत्पाराशरहोराशास्त्रम्",
    author: "Maharishi Parashara",
    era: "Vedic Classical Era (circa 3000 BCE / Classical Compilation)",
    chapter: "Adhyaya 80: Vivaha Prakaranam & Stri Jataka",
    chapterNumber: 80,
    verses: "Shloka 47–51",
    topic: "Kuja (Mangal) Dosha Formulation & 16 Canonical Cancellation Rules",
    sanskritShloka: `लग्ने व्यये च पाताले जामित्रे चाष्टमे कुजे।
कन्याया भर्त्तृनाशः स्याद् भर्तुः कन्याविनाशनम्॥
मेषे भौमो यदा लग्ने वृश्चिके चाथ चोत्तरे।
मकरे सप्तमे भौमे दोषभङ्गो विधीयते॥`,
    iast: `lagne vyaye ca pātāle jāmitre cāṣṭame kuje |
kanyāyā bharttṛnāśaḥ syād bhartuḥ kanyāvināśanam ||
meṣe bhaumo yadā lagne vṛścike cātha cottare |
makare saptame bhaume doṣabhaṅgo vidhīyate ||`,
    englishPurport: "When Mars occupies the 1st (Lagna), 12th (Vyaya), 4th (Patala), 7th (Jamitra), or 8th (Ashtama) house from Ascendant, Moon, or Venus, Kuja Dosha is generated. However, if Mars is in Aries in Lagna, Scorpio in 4th, Capricorn in 7th, Sagittarius in 8th, or Pisces in 12th, the dosha stands canonically cancelled (Dosha Bhanga).",
    hindiPurport: "यदि जन्म लग्न, चन्द्रमा अथवा शुक्र से १, १२, ४, ७ अथवा ८वें भाव में मंगल स्थित हो तो भौम दोष होता है। किन्तु यदि मंगल मेष लग्न में, वृश्चिक के चतुर्थ भाव में, मकर के सप्तम भाव में, धनु के अष्टम में अथवा मीन के द्वादश भाव में हो तो शास्त्र अनुसार दोष का पूर्ण परिहार (भंग) हो जाता है।",
    mathematicalRule: "evaluateManglikDosha() verifies 1st, 2nd, 4th, 7th, 8th, 12th house placements and automatically evaluates all 16 sign-house cancellation tuples before penalizing compatibility.",
    engineModule: "calculationEngine.ts -> evaluateManglikDosha",
  },
  {
    id: "bphs-vimshottari-dasha",
    slug: "bphs-vimshottari-dasha-progression",
    treatise: "Brihat Parashara Hora Shastra",
    treatiseSanskrit: "बृहत्पाराशरहोराशास्त्रम्",
    author: "Maharishi Parashara",
    era: "Vedic Classical Era",
    chapter: "Adhyaya 46: Dasha Adhyaya",
    chapterNumber: 46,
    verses: "Shloka 12–16",
    topic: "120-Year Vimshottari Mahadasha Cycle & Nakshatra Lords",
    sanskritShloka: `रवेः षट् च शशिनः खाष्टा भौमस्य सप्त वत्सरान्।
राहोश्चाष्टादशाब्दानि जीवस्य षोडशैव च॥
शनेरेकोनविंशत्यब्दा बुधे सप्तदशाब्दिकाः।
केतोः सप्त गुणा ज्ञेयाः विंशत्यब्दाः सितस्य च॥`,
    iast: `raveḥ ṣaṭ ca śaśinaḥ khāṣṭā bhaumasya sapta vatsarān |
rāhoścāṣṭādaśābdāni jīvasya ṣoḍaśaiva ca ||
śanerekanaviṁśatyabdā budhe saptadaśābdikāḥ |
ketoḥ sapta guṇā jñeyāḥ viṁśatyabdāḥ sitasya ca ||`,
    englishPurport: "Vimshottari Dasha assigns a fixed 120-year cycle to human longevity: Sun (6 yrs), Moon (10 yrs), Mars (7 yrs), Rahu (18 yrs), Jupiter (16 yrs), Saturn (19 yrs), Mercury (17 yrs), Ketu (7 yrs), and Venus (20 yrs). Starting balance is determined strictly by the Moon's elapsed arc in its natal Nakshatra.",
    hindiPurport: "विंशोत्तरी महादशा में मानव जीवन की १२० वर्षों की अवधि को ग्रहों में विभाजित किया गया है: सूर्य (६ वर्ष), चन्द्र (१० वर्ष), मंगल (७ वर्ष), राहु (१८ वर्ष), गुरु (१६ वर्ष), शनि (१९ वर्ष), बुध (१७ वर्ष), केतु (७ वर्ष), तथा शुक्र (२० वर्ष)। जन्म के समय महादशा का शेष भोग चन्द्रमा के नक्षत्र भुक्तांश द्वारा गणित होता है।",
    mathematicalRule: "calculateVimshottariDasha() computes exact fractional balance based on Moon's longitude modulo 13°20', then computes hierarchical Antardasha progressions using proportional cross-multiplication.",
    engineModule: "calculationEngine.ts -> calculateVimshottariDasha",
  },
  {
    id: "muhurta-chintamani-panchanga",
    slug: "muhurta-chintamani-panchanga-limbs",
    treatise: "Muhurta Chintamani",
    treatiseSanskrit: "मुहूर्तचिन्तामणिः",
    author: "Daivajna Acharya Rama",
    era: "16th Century CE",
    chapter: "Shubhashubha Prakaranam",
    chapterNumber: 1,
    verses: "Shloka 1–4",
    topic: "The Five Sacred Limbs of Time (Panchanga) & Rahu Kaal Segments",
    sanskritShloka: `तिथिश्च वारं च नक्षत्रं योगः करणमेव च।
पञ्चाङ्गस्य फलं ज्ञात्वा सर्वपापैः प्रमुच्यते॥
सूर्यवारादिकालेषु राहूणामष्टमांशकः।
रव्यादि-शनिपर्यन्तं कालोऽयं त्याज्य उच्यते॥`,
    iast: `tithiśca vāraṁ ca nakṣatraṁ yogaḥ karaṇameva ca |
pañcāṅgasya phalaṁ jñātvā sarvapāpaiḥ pramucyate ||
sūryavārādikāleṣu rāhūṇāmaṣṭamāṁśakaḥ |
ravyādi-śaniparyantaṁ kālo'yaṁ tyājya ucyate ||`,
    englishPurport: "Panchanga comprises 5 cosmic measurements: Tithi (Lunar day = 12° Sun-Moon separation), Vaara (Solar weekday), Nakshatra (Lunar constellation = 13°20'), Yoga (Sun+Moon sum = 13°20'), and Karana (Half-Tithi = 6°). Each day is partitioned into 8 equal daytime segments, of which one specific segment is ruled by Rahu and strictly avoided for auspicious undertakings.",
    hindiPurport: "तिथि, वार, नक्षत्र, योग और करण—ये काल के पांच अंग हैं। प्रतिदिन के दिवामान को आठ बराबर भागों में विभाजित किया जाता है, जिसमें प्रत्येक वार के नियत अष्टमांश को 'राहुकाल' माना जाता है तथा इसमें शुभ कार्यों का आरम्भ वर्जित होता है।",
    mathematicalRule: "calculateTithi(), calculateNityaYoga(), calculateKarana(), and calculateVaara() implement these exact degree-based subdivisions with Swiss Ephemeris sidereal inputs.",
    engineModule: "panchangaEngine.ts & api/panchang/route.ts",
  },
  {
    id: "surya-siddhanta-ayanamsha",
    slug: "surya-siddhanta-chitrapaksha-ayanamsha",
    treatise: "Surya Siddhanta & Aryabhatiya",
    treatiseSanskrit: "सूर्यसिद्धान्तः",
    author: "Suryadeva / Classical Siddhantic Astronomers",
    era: "Archaic Siddhantic Era",
    chapter: "Madhyamadhikara & Spashtadhikara",
    chapterNumber: 1,
    verses: "Shloka 9–12",
    topic: "Sidereal Precession of Equinoxes & True Chitrapaksha (Lahiri) Ayanamsha",
    sanskritShloka: `त्रिंशत्कृत्यो युगे भानां चक्रं प्राक् परिलम्बते।
तद्गुणाद् भूदिनैर्भक्ताद् द्युगणाद् यदवाप्यते॥
तद्दोः क्रान्तिभागाद्यास्तत्काले विषुवद्वति।`,
    iast: `triṁśatkṛtyo yuge bhānāṁ cakraṁ prāk parilambate |
tadguṇād bhūdinairbhaktād dyugaṇād yadavāpyate ||
taddoḥ krāntibhāgādyāstatkāle viṣuvadvati |`,
    englishPurport: "The fixed sidereal zodiac (Nirayana) differs from the tropical moving equinoctial zodiac (Sayana) by the precessional offset termed Ayanamsha. The benchmark calibration anchors Spica (Chitra Nakshatra) at exactly 180°00'00\" opposite the vernal equinox, forming the official Chitrapaksha (Lahiri) Ayanamsha.",
    hindiPurport: "निरयन (स्थिर नक्षत्र) और सायन (ऋतु-सम्बन्धी) राशियों के मध्य का कोणीय अन्तर 'अयनांश' कहलाता है। चित्रा नक्षत्र के तारे (Spica) को निरयन तुला राशि के आरम्भ (१८० अंश) पर स्थिर मानकर चित्रापक्षीय (लाहिड़ी) अयनांश की प्रामाणिक गणना की जाती है।",
    mathematicalRule: "calculateLahiriAyanamsha(jd) calculates the exact precessional offset (23.85° to 24.18°) based on Julian centuries from J2000.0 epoch to convert tropical longitudes into pure Vedic sidereal coordinates.",
    engineModule: "calculationEngine.ts -> calculateLahiriAyanamsha",
  },
  {
    id: "phaladeepika-ashtakoota",
    slug: "phaladeepika-36-guna-milan",
    treatise: "Phaladeepika & Jataka Parijata",
    treatiseSanskrit: "फलदीपिका",
    author: "Acharya Mantreshwara",
    era: "13th Century CE",
    chapter: "Adhyaya 10: Kalatra Bhava & Vivaha Prakaranam",
    chapterNumber: 10,
    verses: "Shloka 22–27",
    topic: "36-Point Ashtakoota Marriage Compatibility System & Nadi Cancellation",
    sanskritShloka: `वर्णो वश्यं तथा तारा योनिर्मैत्री गणस्तथा।
भकूटं नाडिका चैव ह्यष्टौ कूटानि संस्मरेत्॥
एकाशीतिपदे नाडी दोषो नैव विधीयते।
भिन्नर्क्षे भिन्नपादे वा दंपत्योः शुभदं स्मृतम्॥`,
    iast: `varṇo vaśyaṁ tathā tārā yonirmaitrī gaṇastathā |
bhakūṭaṁ nāḍikā caiva hyaṣṭau kūṭāni saṁsmaret ||
ekāśītipade nāḍī doṣo naiva vidhīyate |
bhinnarkṣe bhinnapāde vā daṁpatyoḥ śubhadaṁ smṛtam ||`,
    englishPurport: "Marital harmony is evaluated across 8 dimensions totaling 36 points: Varna (1 pt), Vashya (2 pts), Tara (3 pts), Yoni (4 pts), Graha Maitri (5 pts), Gana (6 pts), Bhakoot (7 pts), and Nadi (8 pts). Nadi Dosha is canonically cancelled if partners share the same Moon sign with different Nakshatras, or different Padas of the same Nakshatra, or have friendly Moon sign rulers.",
    hindiPurport: "विवाह मिलान में अष्टकूट के ३६ गुण होते हैं: वर्ण (१), वश्य (२), तारा (३), योनि (४), ग्रहमैत्री (५), गण (६), भकूट (७) और नाड़ी (८)। यदि वर-वधू का नक्षत्र भिन्न हो, नक्षत्र चरण भिन्न हो, अथवा चन्द्र राशि स्वामी मित्र हों, तो नाड़ी दोष का शास्त्रसम्मत परिहार हो जाता है।",
    mathematicalRule: "calculateGunMilan() computes points for all 8 dimensions and applies authentic cancellation rules before warning of Nadi or Bhakoot afflictions.",
    engineModule: "gunMilanEngine.ts -> calculateGunMilan",
  },
  {
    id: "jaimini-chara-karakas",
    slug: "jaimini-sutras-chara-karaka-system",
    treatise: "Jaimini Upadesha Sutras",
    treatiseSanskrit: "जैमिन्युपदेशसूत्राणि",
    author: "Maharishi Jaimini",
    era: "Vedic Classical Era",
    chapter: "Adhyaya 1, Pada 1",
    chapterNumber: 1,
    verses: "Sutras 10–18",
    topic: "7 Chara Karakas (Atmakaraka to Darakaraka) & Soul Purpose",
    sanskritShloka: `आत्माधिकः कलादिभिर्न भोगैः।
अमात्यस्तदनु ततो भ्राता ततः परं माता।
पुत्रस्ततो ज्ञातिस्ततो दारश्चेति सप्तानाम्॥`,
    iast: `ātmādhikaḥ kalādibhirna bhogaiḥ |
amātyastadanu tato bhrātā tataḥ paraṁ mātā |
putrastato jñātistato dāraśceti saptānām ||`,
    englishPurport: "The planet possessing the highest longitude in any zodiac sign (excluding Rahu/Ketu in the 7-karaka scheme) becomes the Atmakaraka (King/Soul indicator). The subsequent six planets in descending order of degrees become Amatyakaraka (Career/Counsel), Bhratrukaraka (Siblings/Courage), Matrukaraka (Mother/Nurturing), Putrakaraka (Children/Creativity), Gnatikaraka (Obstacles/Karmic debts), and Darakaraka (Spouse/Partnerships).",
    hindiPurport: "राशियों में जिस ग्रह के अंश-कला-विकला सर्वाधिक होते हैं, वह 'आत्मकारक' (आत्मा का स्वामी) बनता है। अंशों के अवरोही क्रम में अन्य ग्रह क्रमशः अमात्यकारक, भ्रातृकारक, मातृकारक, पुत्रकारक, ज्ञातिकारक तथा दारककारक (जीवनसाथी) बनते हैं।",
    mathematicalRule: "calculateJaiminiKarakas() sorts planets by degree in sign (0° to 30°) in descending order to assign the 7 dynamic role indicators.",
    engineModule: "jaiminiEngine.ts -> calculateJaiminiKarakas",
  }
];

export function getScriptureBySlug(slug: string): ShastricScripture | undefined {
  return SHASTRIC_SCRIPTURES.find((s) => s.slug === slug || s.id === slug);
}
