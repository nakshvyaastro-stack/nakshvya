"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Sparkles,
  Calendar,
  Briefcase,
  Heart,
  Coins,
  Activity,
  Compass,
  ArrowRight,
  Flame,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { useLanguage } from "../../lib/languageContext";
import type { PageRoute } from "../../types";

interface IndividualRashifalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (route: PageRoute) => void;
  initialSignId?: string;
}

export interface RashiInfo {
  id: string;
  nameEn: string;
  nameHi: string;
  symbol: string;
  rulerEn: string;
  rulerHi: string;
  elementEn: string;
  elementHi: string;
  datesEn: string;
  datesHi: string;
  luckyNumber: number;
  luckyColorEn: string;
  luckyColorHi: string;
  luckyDirectionEn: string;
  luckyDirectionHi: string;
  shubhMuhuratEn: string;
  shubhMuhuratHi: string;
  mantraEn: string;
  mantraHi: string;
  forecast: {
    today: {
      overviewEn: string;
      overviewHi: string;
      careerEn: string;
      careerHi: string;
      loveEn: string;
      loveHi: string;
      financeEn: string;
      financeHi: string;
      healthEn: string;
      healthHi: string;
      remedyEn: string;
      remedyHi: string;
    };
    tomorrow: {
      overviewEn: string;
      overviewHi: string;
      careerEn: string;
      careerHi: string;
      loveEn: string;
      loveHi: string;
      financeEn: string;
      financeHi: string;
      healthEn: string;
      healthHi: string;
      remedyEn: string;
      remedyHi: string;
    };
    yesterday: {
      overviewEn: string;
      overviewHi: string;
      careerEn: string;
      careerHi: string;
      loveEn: string;
      loveHi: string;
      financeEn: string;
      financeHi: string;
      healthEn: string;
      healthHi: string;
      remedyEn: string;
      remedyHi: string;
    };
  };
}

const RASHIS_DATA: RashiInfo[] = [
  {
    id: "aries",
    nameEn: "Aries",
    nameHi: "मेष",
    symbol: "♈",
    rulerEn: "Mars (Mangal)",
    rulerHi: "मंगल देव",
    elementEn: "Fire (Agni)",
    elementHi: "अग्नि तत्व",
    datesEn: "Mar 21 - Apr 19",
    datesHi: "21 मार्च - 19 अप्रैल",
    luckyNumber: 9,
    luckyColorEn: "Bright Red & Saffron",
    luckyColorHi: "लाल व केसरिया",
    luckyDirectionEn: "East",
    luckyDirectionHi: "पूर्व दिशा",
    shubhMuhuratEn: "09:15 AM - 11:00 AM",
    shubhMuhuratHi: "प्रातः 09:15 AM - 11:00 AM",
    mantraEn: "Om Kram Kreem Kroum Sah Bhaumaya Namah",
    mantraHi: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः",
    forecast: {
      today: {
        overviewEn: "High cosmic vitality. Mars positions foster decisive leadership and boldness in pending initiatives.",
        overviewHi: "आज आपके अंदर आत्मविश्वास और ऊर्जा का संचार रहेगा। रुके हुए कार्यों में गति आएगी और महत्वपूर्ण निर्णय सफल होंगे।",
        careerEn: "Senior authorities will appreciate your direct initiative. Excellent day for presenting proposals.",
        careerHi: "कार्यक्षेत्र में अधिकारियों का पूर्ण सहयोग मिलेगा। नई परियोजनाओं में आपकी योग्यता की सराहना होगी।",
        loveEn: "Warm harmony in married life; avoid impulsive reactions in romantic conversations.",
        loveHi: "दांपत्य जीवन सुखमय रहेगा। जीवनसाथी का सहयोग मनोबल बढ़ाएगा। वाणी में संयम बनाए रखें।",
        financeEn: "Promising gains from property or past investments. Keep speculative trades measured.",
        financeHi: "अचानक धन लाभ के योग बन रहे हैं। पैतृक संपत्ति या पूर्व निवेश से संतोषजनक परिणाम मिलेंगे।",
        healthEn: "Watch blood pressure and head tension. Stay properly hydrated during the afternoon.",
        healthHi: "ऊर्जा उच्च रहेगी, परंतु जल्दबाजी से सिरदर्द हो सकता है। पर्याप्त मात्रा में जल ग्रहण करें।",
        remedyEn: "Offer pure water with red vermilion to Surya Dev and chant Hanuman Chalisa once.",
        remedyHi: "प्रातः सूर्य देव को रोली मिश्रित जल का अर्घ्य दें एवं 1 बार श्री हनुमान चालीसा का पाठ करें।",
      },
      tomorrow: {
        overviewEn: "Smooth planetary transits bring unexpected assistance from trusted associates.",
        overviewHi: "कल का दिन मित्रों और सहयोगियों की मदद से विशेष लाभ दिलाने वाला सिद्ध होगा।",
        careerEn: "Focus on closing documentation and verifying operational details.",
        careerHi: "दस्तावेजों और कागजी कार्यवाही में सावधानी बरतें। सहकर्मियों का सहयोग मिलेगा।",
        loveEn: "Joyful evening social engagement or meaningful quality time with partner.",
        loveHi: "शाम को साथी के साथ सुखद समय व्यतीत होगा। आपसी समझ और आत्मीयता बढ़ेगी।",
        financeEn: "Balanced day. Expenses will align smoothly with regular income channels.",
        financeHi: "आर्थिक स्थिति सामान्य रहेगी। अनावश्यक खर्चों पर नियंत्रण रखने में सफल रहेंगे।",
        healthEn: "Light brisk morning walk will sustain balanced vitality.",
        healthHi: "सुबह की ताजी हवा और हल्का व्यायाम दिनभर आपको चुस्त-दुरुस्त रखेगा।",
        remedyEn: "Donate jaggery or roasted grams to monkeys or a cow.",
        remedyHi: "गाय को गुड़ अथवा भुने हुए चने खिलाएं।",
      },
      yesterday: {
        overviewEn: "Dynamic day where persistent efforts produced clear initial breakthroughs.",
        overviewHi: "बीते दिन की गई मेहनत का सुखद फल आज से दिखने लगेगा। मानसिक संतोष प्राप्त होगा।",
        careerEn: "Constructive meetings aligned major team members on scheduled milestones.",
        careerHi: "सहकर्मियों के साथ सामंजस्य अच्छा रहा और लंबित कार्य पूर्ण हुए।",
        loveEn: "Understanding communication resolved lingering minor misunderstandings.",
        loveHi: "संवाद से पुराने मतभेद सुलझे और पारिवारिक सौहार्द बना रहा।",
        financeEn: "Controlled spending protected your weekly household reserves.",
        financeHi: "धन के मामलों में विवेकपूर्ण निर्णय लाभकारी सिद्ध हुए।",
        healthEn: "Stable vitality with relaxed evening rest.",
        healthHi: "दिनभर ऊर्जा का स्तर सामान्य और संतोषजनक रहा।",
        remedyEn: "Recite the Gayatri Mantra 11 times.",
        remedyHi: "11 बार गायत्री मंत्र का जाप करें।",
      },
    },
  },
  {
    id: "taurus",
    nameEn: "Taurus",
    nameHi: "वृषभ",
    symbol: "♉",
    rulerEn: "Venus (Shukra)",
    rulerHi: "शुक्र देव",
    elementEn: "Earth (Prithvi)",
    elementHi: "पृथ्वी तत्व",
    datesEn: "Apr 20 - May 20",
    datesHi: "20 अप्रैल - 20 मई",
    luckyNumber: 6,
    luckyColorEn: "Silver White & Rose Pink",
    luckyColorHi: "सफेद व हल्का गुलाबी",
    luckyDirectionEn: "South-East",
    luckyDirectionHi: "आग्नेय (दक्षिण-पूर्व)",
    shubhMuhuratEn: "10:30 AM - 12:15 PM",
    shubhMuhuratHi: "प्रातः 10:30 AM - 12:15 PM",
    mantraEn: "Om Shum Shukraya Namah",
    mantraHi: "ॐ शुं शुक्राय नमः",
    forecast: {
      today: {
        overviewEn: "Venus bestows creative brilliance, social charm, and material contentment.",
        overviewHi: "आज का दिन सुख-सुविधाओं और रचनात्मक कार्यों में सफलता दिलाने वाला है। मन प्रसन्न रहेगा।",
        careerEn: "Artistic, design, and commercial ventures receive great momentum.",
        careerHi: "कला, मीडिया, व्यापार और बैंकिंग क्षेत्र से जुड़े जातकों के लिए दिन अत्यंत लाभकारी है।",
        loveEn: "Deep affection and mutual respect blossom in romantic relationships.",
        loveHi: "प्रेम संबंधों में मधुरता बढ़ेगी। जीवनसाथी के साथ सामंजस्य से घर का वातावरण सुखद रहेगा।",
        financeEn: "Strong day for wealth accumulation and acquiring quality family assets.",
        financeHi: "धन आगमन के नए स्रोत बनेंगे। आभूषण या गृह उपयोगी वस्तुओं की खरीदारी के योग हैं।",
        healthEn: "Avoid rich sweet delicacies; nourish throat and vocal cords.",
        healthHi: "गले में खराश या कफ की संभावना हो सकती है। गुनगुने जल का सेवन लाभकारी रहेगा।",
        remedyEn: "Offer white flowers or raw milk to a Shiva Linga or donate curd to a temple.",
        remedyHi: "शिवलिंग पर कच्चा दूध या सफेद पुष्प अर्पित करें एवं जरूरतमंद कन्या को मिश्री-दही दें।",
      },
      tomorrow: {
        overviewEn: "Steadfast patience brings tangible fruits in household and economic tasks.",
        overviewHi: "धैर्य और संयम से किए गए कार्यों में आशातीत सफलता मिलेगी। पारिवारिक सहयोग मिलेगा।",
        careerEn: "Steady progress on long-term client deliverables and contracts.",
        careerHi: "कारोबार में स्थिरता बनी रहेगी। किसी पुराने संपर्क से नया अवसर मिल सकता है।",
        loveEn: "Peaceful family moments with comforting meals and heartfelt talks.",
        loveHi: "परिवार के साथ शाम का समय अत्यंत सुखद और आनंददायक रहेगा।",
        financeEn: "Stable cash flow; good day to review fixed deposits and savings.",
        financeHi: "आर्थिक स्थिति सुदृढ़ रहेगी। बचत योजनाओं में निवेश का विचार कर सकते हैं।",
        healthEn: "Relaxing walks and breathing exercises relieve tension.",
        healthHi: "हल्का योग और प्राणायाम करने से मानसिक शांति का अनुभव होगा।",
        remedyEn: "Apply white sandalwood fragrance or perfume before stepping out.",
        remedyHi: "सफेद चंदन या इत्र का प्रयोग कर घर से निकलें।",
      },
      yesterday: {
        overviewEn: "Pleasant interactions left you with grounded optimism for the week.",
        overviewHi: "सकारात्मक बातचीत से आत्मविश्वास बढ़ा और आवश्यक जिम्मेदारियां पूरी हुईं।",
        careerEn: "Completed financial reconciliations with precise accuracy.",
        careerHi: "दैनिक कार्य समय पर संपन्न हुए और उच्चाधिकारियों का भरोसा बढ़ा।",
        loveEn: "Gentle gestures brought affectionate reassurance from your spouse.",
        loveHi: "पारिवारिक रिश्तों में अपनापन और आपसी विश्वास सुदृढ़ हुआ।",
        financeEn: "Sensible budget planning kept unexpected outflows in check.",
        financeHi: "अनावश्यक व्यय से बचाव हुआ और बजट संतुलित रहा।",
        healthEn: "Healthy digestion supported by balanced food intake.",
        healthHi: "खानपान संतुलित रखने से स्वास्थ्य उत्तम बना रहा।",
        remedyEn: "Chant 'Om Namah Shivaya' 21 times.",
        remedyHi: "21 बार 'ॐ नमः शिवाय' का जाप करें।",
      },
    },
  },
  {
    id: "gemini",
    nameEn: "Gemini",
    nameHi: "मिथुन",
    symbol: "♊",
    rulerEn: "Mercury (Budh)",
    rulerHi: "बुध देव",
    elementEn: "Air (Vayu)",
    elementHi: "वायु तत्व",
    datesEn: "May 21 - Jun 20",
    datesHi: "21 मई - 20 जून",
    luckyNumber: 5,
    luckyColorEn: "Emerald Green & Light Yellow",
    luckyColorHi: "पन्ना हरा व हल्का पीला",
    luckyDirectionEn: "North",
    luckyDirectionHi: "उत्तर दिशा",
    shubhMuhuratEn: "02:00 PM - 03:30 PM",
    shubhMuhuratHi: "दोपहर 02:00 PM - 03:30 PM",
    mantraEn: "Om Bum Budhaya Namah",
    mantraHi: "ॐ बुं बुधाय नमः",
    forecast: {
      today: {
        overviewEn: "Sharp intellect and rapid communication skills unlock valuable doors.",
        overviewHi: "बुद्धि और वाकपटुता के बल पर कठिन से कठिन काम सरलता से पूरे होंगे। नए विचार आएंगे।",
        careerEn: "Outstanding day for sales, marketing, IT, writing, and networking.",
        careerHi: "संचार, विपणन, शिक्षण और आईटी क्षेत्र से जुड़े लोगों को मान-सम्मान व लाभ मिलेगा।",
        loveEn: "Engaging conversations bridge distances. Playful and cheerful vibe.",
        loveHi: "प्रियजन के साथ खुलकर बातचीत होगी। पुरानी बातें भुलाकर नई शुरुआत करने का अवसर है।",
        financeEn: "Short-distance business travel or online transactions yield profit.",
        financeHi: "व्यापारिक यात्रा या डिजिटल माध्यमों से धन लाभ के सुखद समाचार प्राप्त होंगे।",
        healthEn: "Avoid late-night screen fatigue; give rest to nervous system.",
        healthHi: "आंखों और कंधों में थकान हो सकती है। स्क्रीन समय कम करें और विश्राम लें।",
        remedyEn: "Feed green fodder or spinach to a cow and water a Tulsi plant.",
        remedyHi: "गाय को हरी घास या पालक खिलाएं एवं तुलसी जी के समीप घी का दीपक जलाएं।",
      },
      tomorrow: {
        overviewEn: "Networking conversations expand your circle of influential supporters.",
        overviewHi: "कल नए लोगों से परिचय होगा जो भविष्य में लाभकारी सिद्ध होंगे।",
        careerEn: "Skillful negotiations seal lucrative business terms.",
        careerHi: "साक्षात्कार या व्यापारिक सौदों में आपकी तार्किक क्षमता की सराहना होगी।",
        loveEn: "Spontaneous phone call or text brings joy and intimacy.",
        loveHi: "प्रेम प्रसंगों में निकटता आएगी। साथी का भावनात्मक सहयोग प्राप्त होगा।",
        financeEn: "Minor commission or incentive credits land in your account.",
        financeHi: "रुका हुआ धन वापस मिलने के आसार हैं। आर्थिक स्थिति मजबूत रहेगी।",
        healthEn: "Fresh citrus fruit juices support digestive balance.",
        healthHi: "नींबू पानी या ताजे फलों का सेवन ताजगी प्रदान करेगा।",
        remedyEn: "Chant 'Om Budhaya Namah' 108 times.",
        remedyHi: "108 बार 'ॐ बुधाय नमः' का जाप करें।",
      },
      yesterday: {
        overviewEn: "Productive multitasking day with swift clearance of pending backlog.",
        overviewHi: "कई कार्य एक साथ निपटाने में सफलता मिली और दिन फलदायी रहा।",
        careerEn: "Quick thinking resolved an operational bottleneck effortlessly.",
        careerHi: "अपनी सूझबूझ से कार्यक्षेत्र की किसी उलझन को समय रहते सुलझाया।",
        loveEn: "Honest expression fostered greater transparency with loved ones.",
        loveHi: "पारिवारिक चर्चा में आपकी राय को सम्मान मिला।",
        financeEn: "Prudent evaluation saved on recurring subscription costs.",
        financeHi: "खर्चों का उचित प्रबंधन करने से मानसिक राहत रही।",
        healthEn: "Good mental agility and relaxed evening stroll.",
        healthHi: "मानसिक स्फूर्ति बनी रही और दिन सुखद रहा।",
        remedyEn: "Keep a green handkerchief in your pocket.",
        remedyHi: "अपनी जेब में हरा रुमाल रखें।",
      },
    },
  },
  {
    id: "cancer",
    nameEn: "Cancer",
    nameHi: "कर्क",
    symbol: "♋",
    rulerEn: "Moon (Chandra)",
    rulerHi: "चंद्रमा देव",
    elementEn: "Water (Jal)",
    elementHi: "जल तत्व",
    datesEn: "Jun 21 - Jul 22",
    datesHi: "21 जून - 22 जुलाई",
    luckyNumber: 2,
    luckyColorEn: "Pearl White & Sky Blue",
    luckyColorHi: "दूधिया सफेद व आसमानी",
    luckyDirectionEn: "North-West",
    luckyDirectionHi: "वायव्य (उत्तर-पश्चिम)",
    shubhMuhuratEn: "07:30 AM - 09:00 AM",
    shubhMuhuratHi: "प्रातः 07:30 AM - 09:00 AM",
    mantraEn: "Om Shram Shreem Shroum Sah Chandraya Namah",
    mantraHi: "ॐ श्रां श्रीं श्रौं सः चंद्राय नमः",
    forecast: {
      today: {
        overviewEn: "Intuitive clarity is peak. Emotional warmth and maternal blessings uplift your spirits.",
        overviewHi: "आज आपकी अंतःप्रेरणा अत्यंत तीव्र रहेगी। माताजी का आशीर्वाद मिलेगा और मन शांत रहेगा।",
        careerEn: "Collaborative teamwork flourishes. Compassionate leadership yields respect.",
        careerHi: "सहकर्मियों के साथ तालमेल बहुत अच्छा रहेगा। सेवा, चिकित्सा व जनहित कार्यों में सफलता।",
        loveEn: "Deep empathetic bond with life partner. Tender family moments.",
        loveHi: "दांपत्य जीवन में मधुरता और समर्पण भाव रहेगा। पुराने गिले-शिकवे समाप्त होंगे।",
        financeEn: "Safe domestic expenditures bring lasting convenience to your home.",
        financeHi: "घर की सुख-सुविधाओं पर व्यय होगा जो परिवार को प्रसन्नता देगा। आर्थिक स्थिति स्थिर।",
        healthEn: "Calm mental disposition; avoid cold drinks or humid drafts.",
        healthHi: "स्वास्थ्य सामान्य रहेगा। ठंडी चीजों के अत्यधिक सेवन से बचें।",
        remedyEn: "Touch mother's feet for blessings and drink water from a silver cup if possible.",
        remedyHi: "माताजी के चरण स्पर्श कर आशीर्वाद लें एवं संभव हो तो चांदी के पात्र में जल पिएं।",
      },
      tomorrow: {
        overviewEn: "Serene lunar energy brings clarity to complex family decisions.",
        overviewHi: "कल का दिन घरेलू मामलों में सकारात्मक निर्णय लेने के लिए श्रेष्ठ है।",
        careerEn: "Your patient guidance helps juniors navigate difficult tasks.",
        careerHi: "कार्यस्थल पर आपका प्रभाव बढ़ेगा और आपकी सलाह महत्वपूर्ण मानी जाएगी।",
        loveEn: "Cozy home dinner with heartfelt emotional connection.",
        loveHi: "घर में शांति और प्रेम का माहौल रहेगा। साथी के साथ आत्मीय क्षण मिलेंगे।",
        financeEn: "Consistent domestic budget with zero financial stress.",
        financeHi: "वित्तीय संतुलन बना रहेगा। आवश्यक जरूरतों के लिए धन की कमी नहीं होगी।",
        healthEn: "Deep restorative sleep revitalizes physical energy.",
        healthHi: "समय पर सोने से मानसिक शांति और शारीरिक स्फूर्ति बनी रहेगी।",
        remedyEn: "Offer raw milk and white rice on a Shiva Linga.",
        remedyHi: "शिवलिंग पर कच्चा दूध और अक्षत अर्पित करें।",
      },
      yesterday: {
        overviewEn: "Warm social bonds provided comfortable grounding and reassurance.",
        overviewHi: "अपनों के साथ बीते पलों से मन को सुकून और नई ऊर्जा मिली।",
        careerEn: "Discharged core duties with dependable dedication.",
        careerHi: "दिनचर्या व्यवस्थित रही और कार्य समयबद्ध पूर्ण हुए।",
        loveEn: "Attentive listening comforted an anxious family member.",
        loveHi: "पारिवारिक दायित्वों को भली-भांति निभाया और सबका विश्वास जीता।",
        financeEn: "Maintained steady grip on daily household allocations.",
        financeHi: "धन संबंधी मामलों में संयम बरता जिससे बचत सुरक्षित रही।",
        healthEn: "Steady vitality and peaceful evening rest.",
        healthHi: "मनोबल ऊंचा रहा और स्वास्थ्य सामान्य बना रहा।",
        remedyEn: "Chant 'Om Som Somaya Namah' 11 times.",
        remedyHi: "11 बार 'ॐ सों सोमाय नमः' का जप करें।",
      },
    },
  },
  {
    id: "leo",
    nameEn: "Leo",
    nameHi: "सिंह",
    symbol: "♌",
    rulerEn: "Sun (Surya)",
    rulerHi: "सूर्य देव",
    elementEn: "Fire (Agni)",
    elementHi: "अग्नि तत्व",
    datesEn: "Jul 23 - Aug 22",
    datesHi: "23 जुलाई - 22 अगस्त",
    luckyNumber: 1,
    luckyColorEn: "Royal Gold, Saffron & Orange",
    luckyColorHi: "सुनहरा, नारंगी व केसरिया",
    luckyDirectionEn: "East",
    luckyDirectionHi: "पूर्व दिशा",
    shubhMuhuratEn: "08:00 AM - 09:45 AM",
    shubhMuhuratHi: "प्रातः 08:00 AM - 09:45 AM",
    mantraEn: "Om Hram Hreem Hroum Sah Suryaya Namah",
    mantraHi: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः",
    forecast: {
      today: {
        overviewEn: "Radiant solar majesty amplifies your charisma, social honor, and authority.",
        overviewHi: "सूर्य देव की कृपा से आपके तेज, मान-प्रतिष्ठा और सामाजिक प्रभाव में वृद्धि होगी।",
        careerEn: "Government dealings, administrative authority, and leadership initiatives thrive.",
        careerHi: "सरकारी कार्यों में सफलता मिलेगी। उच्च पदस्थ अधिकारियों से मधुर संबंध स्थापित होंगे।",
        loveEn: "Generous affection wins partner's admiration; keep ego at bay.",
        loveHi: "साथी के प्रति उदारता दिखाएं। अहंकार से दूर रहकर बात करने पर संबंध प्रगाढ़ होंगे।",
        financeEn: "Substantial returns on long-term government bonds or high-profile contracts.",
        financeHi: "अटका हुआ धन मिलने की संभावना है। पदोन्नति या व्यापारिक लाभ से आर्थिक वृद्धि।",
        healthEn: "Robust stamina. Practice Surya Namaskar at sunrise for peak vigor.",
        healthHi: "शारीरिक स्फूर्ति उत्तम रहेगी। रीढ़ की हड्डी और आंखों का विशेष ध्यान रखें।",
        remedyEn: "Offer water with red sandalwood and flowers to Surya Dev while chanting Gayatri Mantra.",
        remedyHi: "तांबे के लोटे में रोली-अक्षत डालकर उगते सूर्य को अर्घ्य दें और आदित्य हृदय स्तोत्र का पाठ करें।",
      },
      tomorrow: {
        overviewEn: "Your natural commanding presence wins accolades in community circles.",
        overviewHi: "कल आपकी नेतृत्व क्षमता की सराहना होगी और सामाजिक दायरा बढ़ेगा।",
        careerEn: "Strategic presentations impress board members and high-value clients.",
        careerHi: "महत्वपूर्ण बैठक में आपके सुझावों का स्वागत होगा। निर्णय क्षमता मजबूत रहेगी।",
        loveEn: "Royal outing or gracious gift delights your significant other.",
        loveHi: "जीवनसाथी के साथ सम्मानजनक और सुखद वार्तालाप होगा।",
        financeEn: "Surplus cash flow provides opportunity to make strategic investments.",
        financeHi: "आर्थिक स्थिति सुदृढ़ होगी। धन संचय में सफलता मिलेगी।",
        healthEn: "High physical drive; balanced clean diet will sustain your glow.",
        healthHi: "ऊर्जावान महसूस करेंगे। ताजे फल और पौष्टिक भोजन का सेवन करें।",
        remedyEn: "Apply saffron or red sandalwood tilak on your forehead.",
        remedyHi: "माथे पर केसर या लाल चंदन का तिलक लगाएं।",
      },
      yesterday: {
        overviewEn: "Steering key discussions yielded positive consensus among peers.",
        overviewHi: "कल के दिन आपका दबदबा बना रहा और सभी ने आपकी बात का समर्थन किया।",
        careerEn: "Overcame a complex supervisory hurdle with commanding confidence.",
        careerHi: "प्रशासनिक कार्यों में आपकी सक्रियता से रुकावटें दूर हुईं।",
        loveEn: "Shared mutual pride in family achievements and children's progress.",
        loveHi: "परिवार में बच्चों की प्रगति से मन प्रसन्न रहा।",
        financeEn: "Calculated expenditure maintained solid liquidity.",
        financeHi: "धन का सदुपयोग हुआ और वित्तीय योजनाएं सही दिशा में रहीं।",
        healthEn: "Good physical stamina and high morale.",
        healthHi: "स्वास्थ्य अच्छा रहा और दिनभर उत्साह बना रहा।",
        remedyEn: "Recite the Surya Gayatri Mantra 12 times.",
        remedyHi: "12 बार सूर्य गायत्री मंत्र का जाप करें।",
      },
    },
  },
  {
    id: "virgo",
    nameEn: "Virgo",
    nameHi: "कन्या",
    symbol: "♍",
    rulerEn: "Mercury (Budh)",
    rulerHi: "बुध देव",
    elementEn: "Earth (Prithvi)",
    elementHi: "पृथ्वी तत्व",
    datesEn: "Aug 23 - Sep 22",
    datesHi: "23 अगस्त - 22 सितंबर",
    luckyNumber: 5,
    luckyColorEn: "Leaf Green & Ivory White",
    luckyColorHi: "पत्ते जैसा हरा व हल्का श्वेत",
    luckyDirectionEn: "North",
    luckyDirectionHi: "उत्तर दिशा",
    shubhMuhuratEn: "11:15 AM - 01:00 PM",
    shubhMuhuratHi: "दोपहर 11:15 AM - 01:00 PM",
    mantraEn: "Om Budhaya Namah",
    mantraHi: "ॐ बुधाय नमः",
    forecast: {
      today: {
        overviewEn: "Analytical brilliance and meticulous attention to detail solve tricky dilemmas.",
        overviewHi: "आज आपकी तार्किक और विश्लेषणात्मक क्षमता चरम पर रहेगी। जटिल समस्याएं सुलझेंगी।",
        careerEn: "Accounting, audits, legal compliance, and research tasks yield stellar outcomes.",
        careerHi: "लेखांकन, कानूनी मामलों, अनुसंधान और डेटा से जुड़े कार्यों में विशेष सफलता।",
        loveEn: "Practical support reassures your partner. Thoughtful acts speak louder.",
        loveHi: "जीवनसाथी की व्यवहारिक मदद करने से दांपत्य में सम्मान और प्रेम बढ़ेगा।",
        financeEn: "Systematic cost optimizations free up helpful discretionary surplus.",
        financeHi: "फिजूलखर्ची पर रोक लगेगी। समझदारी भरे वित्तीय निर्णयों से बचत में वृद्धि होगी।",
        healthEn: "Mind gut health; prefer warm, freshly cooked home meals.",
        healthHi: "पेट और पाचन क्रिया का ध्यान रखें। ताजा व सुपाच्य भोजन ग्रहण करें।",
        remedyEn: "Feed green Moong Dal or soaked gram to birds and chant Vishnu Sahasranama.",
        remedyHi: "पक्षियों को हरी मूंग की दाल डालें एवं ॐ नमो भगवते वासुदेवाय का 108 बार जाप करें।",
      },
      tomorrow: {
        overviewEn: "Methodical execution brings order and efficiency to daily routines.",
        overviewHi: "कल आपकी योजनाबद्ध कार्यशैली सभी को प्रभावित करेगी। कार्य आसानी से बनेंगे।",
        careerEn: "Flawless audit or project submission earns commendation from superiors.",
        careerHi: "दस्तावेजी कार्यों और फाइलों का निपटारा सुगमता से होगा।",
        loveEn: "Supportive dialogue harmonizes domestic responsibilities.",
        loveHi: "पारिवारिक जिम्मेदारियों को साथ मिलकर पूरा करेंगे।",
        financeEn: "Timely settlement of dues strengthens your credit trustworthiness.",
        financeHi: "उधार या लेन-देन का मामला सुलझेगा। आर्थिक स्थिति सुदृढ़ रहेगी।",
        healthEn: "Gentle digestive herbal tea supports evening wellness.",
        healthHi: "अजवाइन या सौंफ का पानी पीने से पाचन अच्छा रहेगा।",
        remedyEn: "Donate green vegetables or fruits to a needy person.",
        remedyHi: "किसी जरूरतमंद को हरी सब्जियां या फल दान करें।",
      },
      yesterday: {
        overviewEn: "Orderly progress gave you a clear strategic roadmap for upcoming tasks.",
        overviewHi: "योजना के अनुसार काम करने से मानसिक संतोष और हल्कापन महसूस हुआ।",
        careerEn: "Rectified an obscure error before it impacted client deliveries.",
        careerHi: "सूक्ष्म दृष्टि से की गई जांच ने कार्य में गलती होने से बचा लिया।",
        loveEn: "Warm conversation cemented mutual respect in relationships.",
        loveHi: "साथी के साथ सौहार्दपूर्ण संवाद बना रहा।",
        financeEn: "Careful budgeting preserved reserves for planned investments.",
        financeHi: "खर्चों का सटीक हिसाब रखने से राहत महसूस हुई।",
        healthEn: "Normal energy levels and peaceful night sleep.",
        healthHi: "शारीरिक स्थिति सामान्य और संतुलित रही।",
        remedyEn: "Water a Tulsi plant with a brass vessel.",
        remedyHi: "तुलसी के पौधे में तांबे के लोटे से जल चढ़ाएं।",
      },
    },
  },
  {
    id: "libra",
    nameEn: "Libra",
    nameHi: "तुला",
    symbol: "♎",
    rulerEn: "Venus (Shukra)",
    rulerHi: "शुक्र देव",
    elementEn: "Air (Vayu)",
    elementHi: "वायु तत्व",
    datesEn: "Sep 23 - Oct 22",
    datesHi: "23 सितंबर - 22 अक्टूबर",
    luckyNumber: 6,
    luckyColorEn: "Pastel Blue & Pearl White",
    luckyColorHi: "आसमानी नीला व चमकीला सफेद",
    luckyDirectionEn: "West",
    luckyDirectionHi: "पश्चिम दिशा",
    shubhMuhuratEn: "03:30 PM - 05:00 PM",
    shubhMuhuratHi: "अपराह्न 03:30 PM - 05:00 PM",
    mantraEn: "Om Dram Dreem Droum Sah Shukraya Namah",
    mantraHi: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः",
    forecast: {
      today: {
        overviewEn: "Natural diplomacy and charm restore exquisite harmony in all spheres.",
        overviewHi: "आज आपके व्यक्तित्व में आकर्षण और संतुलन रहेगा। आपसी विवादों का शांतिपूर्ण समाधान होगा।",
        careerEn: "Partnership contracts, public relations, and legal negotiations turn favorable.",
        careerHi: "व्यापारिक साझेदारी, जनसंपर्क और कानूनी मामलों में आपके पक्ष में परिणाम आएंगे।",
        loveEn: "Romantic bliss and mutual understanding radiate in your relationship.",
        loveHi: "दांपत्य जीवन में प्रेम और रोमांस की बहार रहेगी। जीवनसाथी का भरपूर प्यार मिलेगा।",
        financeEn: "Profits from joint ventures, fashion, luxury, or consultancy services.",
        financeHi: "साझेदारी के काम में लाभ होगा। सुख-साधनों की खरीद पर व्यय सुखद रहेगा।",
        healthEn: "Maintain kidney and lumbar health; drink sufficient filtered water.",
        healthHi: "कमर और गुर्दे (किडनी) का ध्यान रखें। पर्याप्त मात्रा में पानी पिएं।",
        remedyEn: "Offer fragrant white flowers to Goddess Lakshmi and donate rice or sugar to the needy.",
        remedyHi: "मां लक्ष्मी को कमल या सुगंधित सफेद पुष्प अर्पित करें एवं कन्याओं को खीर खिलाएं।",
      },
      tomorrow: {
        overviewEn: "Balanced aesthetics and graceful conversation invite new allies.",
        overviewHi: "कल आपकी मृदु वाणी से बिगड़े काम भी बन जाएंगे। नए मित्र बनेंगे।",
        careerEn: "Collaborative agreement resolves long-standing inter-department friction.",
        careerHi: "साझेदारों के साथ सहमति बनने से व्यापार को नई गति मिलेगी।",
        loveEn: "Elegant evening date or soulful cultural outing with partner.",
        loveHi: "शाम को साथी के साथ बाहर जाने या विशेष बातचीत का योग बनेगा।",
        financeEn: "Stable income inflows with promising long-term growth prospects.",
        financeHi: "आर्थिक लेन-देन में सुगमता रहेगी। नया निवेश लाभकारी रहेगा।",
        healthEn: "Calm evening walk harmonizes emotional balance.",
        healthHi: "शाम को टहलने से मानसिक शांति और प्रसन्नता मिलेगी।",
        remedyEn: "Wear neat, clean, ironed light-colored clothing.",
        remedyHi: "स्वच्छ, सुसज्जित और हल्के रंग के वस्त्र धारण करें।",
      },
      yesterday: {
        overviewEn: "Equitable solutions fostered goodwill and mutual appreciation.",
        overviewHi: "न्यायसंगत दृष्टिकोण ने सभी के दिलों में आपके प्रति सम्मान बढ़ाया।",
        careerEn: "Successfully brokered understanding between conflicting parties.",
        careerHi: "मध्यस्थता में आपकी निष्पक्षता की सभी ने सराहना की।",
        loveEn: "Gentle empathy diffused stress for your life companion.",
        loveHi: "संबंधों में आत्मीयता और भावनात्मक जुड़ाव बना रहा।",
        financeEn: "Maintained steady equilibrium between revenue and outflows.",
        financeHi: "वित्तीय स्थिति नियंत्रित और संतोषजनक रही।",
        healthEn: "Good emotional stability and restful rejuvenation.",
        healthHi: "स्वास्थ्य अच्छा रहा और दिन शांति से बीता।",
        remedyEn: "Chant 'Shree Suktam' or Goddess Lakshmi mantra.",
        remedyHi: "श्री सूक्त का 1 बार पाठ करें।",
      },
    },
  },
  {
    id: "scorpio",
    nameEn: "Scorpio",
    nameHi: "वृश्चिक",
    symbol: "♏",
    rulerEn: "Mars (Mangal)",
    rulerHi: "मंगल देव",
    elementEn: "Water (Jal)",
    elementHi: "जल तत्व",
    datesEn: "Oct 23 - Nov 21",
    datesHi: "23 अक्टूबर - 21 नवंबर",
    luckyNumber: 9,
    luckyColorEn: "Deep Red & Maroon",
    luckyColorHi: "गहरा लाल व महरून",
    luckyDirectionEn: "South",
    luckyDirectionHi: "दक्षिण दिशा",
    shubhMuhuratEn: "06:45 AM - 08:15 AM",
    shubhMuhuratHi: "प्रातः 06:45 AM - 08:15 AM",
    mantraEn: "Om Angarakaya Namah",
    mantraHi: "ॐ अंगारकाय नमः",
    forecast: {
      today: {
        overviewEn: "Profound determination and penetrating intuition uncover hidden truths and solutions.",
        overviewHi: "आज आपका आत्मबल और अंतर्दृष्टि अत्यंत तीव्र रहेगी। गूढ़ रहस्यों और कठिन पहेलियों का हल मिलेगा।",
        careerEn: "Research, investigation, surgical precision, and strategic tasks excel.",
        careerHi: "अनुसंधान, गुप्त योजनाओं, तकनीकी एवं प्रबंधन कार्यों में बड़ी सफलता मिलने के योग हैं।",
        loveEn: "Intense emotional loyalty. Be transparent and avoid secretive doubts.",
        loveHi: "प्रेम में प्रगाढ़ता रहेगी। साथी के साथ भावनात्मक रूप से सच्चे रहें, संशय से बचें।",
        financeEn: "Surprise recovery of legacy funds, insurance settlements, or commissions.",
        financeHi: "अचानक धन लाभ या रुका हुआ पैसा मिलने के योग हैं। ऋण निपटारे में प्रगति।",
        healthEn: "Channel excess passion into focused physical workouts; avoid anger.",
        healthHi: "क्रोध पर नियंत्रण रखें। ऊर्जा का सकारात्मक उपयोग व्यायाम या योग में करें।",
        remedyEn: "Recite the sacred Hanuman Ashtak or offer Sindoor to Hanuman Ji.",
        remedyHi: "हनुमान जी को सिंदूर व चमेली का तेल अर्पित करें एवं संकटमोचन हनुमानाष्टक का पाठ करें।",
      },
      tomorrow: {
        overviewEn: "Focused resolve turns a formidable obstacle into a stepping stone.",
        overviewHi: "कल आपकी दृढ़ इच्छाशक्ति किसी बड़ी चुनौती को अवसर में बदल देगी।",
        careerEn: "Strategic insight gives you an undisputed edge over competitors.",
        careerHi: "गुप्त शत्रुओं पर विजय मिलेगी और कार्यस्थल पर स्थिति मजबूत होगी।",
        loveEn: "Deep heart-to-heart conversation strengthens unshakeable trust.",
        loveHi: "साथी के साथ गंभीर और सार्थक चर्चा से रिश्ते में मजबूती आएगी।",
        financeEn: "Lucrative return on calculated risk or commodity trade.",
        financeHi: "वित्तीय सौदों में आपकी दूरदर्शिता फायदेमंद साबित होगी।",
        healthEn: "Stay hydrated and ensure adequate post-workout cool down.",
        healthHi: "शारीरिक ऊर्जा अच्छी रहेगी। पर्याप्त विश्राम लें।",
        remedyEn: "Donate red lentils (Masoor Dal) or jaggery on Tuesday.",
        remedyHi: "लाल मसूर की दाल या तांबे का सिक्का जरूरतमंद को दान करें।",
      },
      yesterday: {
        overviewEn: "Steely persistence protected your core priorities without compromise.",
        overviewHi: "लक्ष्य के प्रति आपकी एकाग्रता ने आपको सही राह पर बनाए रखा।",
        careerEn: "Completed an intricate assignment with immaculate confidentiality.",
        careerHi: "महत्वपूर्ण कार्य बिना किसी विघ्न के सफलतापूर्वक पूर्ण हुआ।",
        loveEn: "Quiet loyalty provided safety and reassurance to family members.",
        loveHi: "पारिवारिक मामलों में आपकी समझदारी से शांति बनी रही।",
        financeEn: "Protected secret business intel and preserved financial security.",
        financeHi: "आर्थिक निर्णयों में सावधानी बरतने से लाभ हुआ।",
        healthEn: "Deep stamina and centered mental tranquility.",
        healthHi: "दिनभर ऊर्जा का स्तर संतुलित रहा।",
        remedyEn: "Chant 'Om Bhaumaya Namah' 21 times.",
        remedyHi: "21 बार 'ॐ भौमाय नमः' का जप करें।",
      },
    },
  },
  {
    id: "sagittarius",
    nameEn: "Sagittarius",
    nameHi: "धनु",
    symbol: "♐",
    rulerEn: "Jupiter (Brihaspati)",
    rulerHi: "गुरु बृहस्पति",
    elementEn: "Fire (Agni)",
    elementHi: "अग्नि तत्व",
    datesEn: "Nov 22 - Dec 21",
    datesHi: "22 नवंबर - 21 दिसंबर",
    luckyNumber: 3,
    luckyColorEn: "Golden Yellow & Saffron",
    luckyColorHi: "पीला व सुनहरा",
    luckyDirectionEn: "North-East (Ishaan)",
    luckyDirectionHi: "ईशान कोण (उत्तर-पूर्व)",
    shubhMuhuratEn: "09:30 AM - 11:15 AM",
    shubhMuhuratHi: "प्रातः 09:30 AM - 11:15 AM",
    mantraEn: "Om Gram Greem Groum Sah Gurave Namah",
    mantraHi: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः",
    forecast: {
      today: {
        overviewEn: "Jupiter bestows wisdom, broad vision, spiritual serenity, and supreme fortune.",
        overviewHi: "देवगुरु बृहस्पति की कृपा से ज्ञान, भाग्य और धर्म में वृद्धि होगी। समाज में मान-सम्मान बढ़ेगा।",
        careerEn: "Higher education, consultancy, judiciary, publishing, and mentoring flourish.",
        careerHi: "शिक्षा, परामर्श, न्याय और उच्चाधिकारियों से जुड़े कार्यों में विशेष सफलता के योग हैं।",
        loveEn: "Mutual philosophical respect and joyous spiritual companionship.",
        loveHi: "दांपत्य में आदर और स्नेह बना रहेगा। साथी के साथ किसी धार्मिक या मनोरंजक यात्रा का विचार।",
        financeEn: "Strong day for capital growth, academic grants, and institutional funding.",
        financeHi: "भाग्यवश धन लाभ होगा। दीर्घकालिक निवेश से अच्छा मुनाफा प्राप्त होने के योग हैं।",
        healthEn: "Guard liver and avoid heavy oily foods; regular walking supports metabolism.",
        healthHi: "लीवर और पेट का ध्यान रखें। सात्विक भोजन ग्रहण करें और गरिष्ठ भोजन से बचें।",
        remedyEn: "Apply saffron-turmeric tilak on your forehead and offer yellow grams (Chana Dal) to a cow.",
        remedyHi: "माथे पर केसर-हल्दी का तिलक लगाएं एवं गाय को भीगी हुई चने की दाल और गुड़ खिलाएं।",
      },
      tomorrow: {
        overviewEn: "Expanding horizons invite encouraging invitations from distant contacts.",
        overviewHi: "कल दूर की यात्रा या किसी विद्वान व्यक्ति से मुलाकात का योग बनेगा जो मार्गदर्शक होगी।",
        careerEn: "Enlightened mentoring elevates junior morale and team efficiency.",
        careerHi: "कार्यक्षेत्र में आपकी सलाह से संस्थान को बड़ा लाभ होगा। प्रतिष्ठा बढ़ेगी।",
        loveEn: "Inspiring conversations explore shared future travel and aspirations.",
        loveHi: "साथी के साथ भविष्य की योजनाओं पर सकारात्मक और उत्साहवर्धक चर्चा।",
        financeEn: "Prosperous yields from ethical trades and educational investments.",
        financeHi: "आर्थिक पक्ष सुदृढ़ रहेगा। धार्मिक कार्यों में धन का सदुपयोग होगा।",
        healthEn: "Energetic morning stretch and pranayama nourish lungs.",
        healthHi: "प्राणायाम और ध्यान करने से मन में नई ऊर्जा का संचार होगा।",
        remedyEn: "Chant 'Om Brihaspataye Namah' 108 times.",
        remedyHi: "108 बार 'ॐ बृहस्पतये नमः' का जाप करें।",
      },
      yesterday: {
        overviewEn: "Grounded wisdom guided peers through contentious ideological discussions.",
        overviewHi: "आपकी विवेकपूर्ण बातों ने जटिल परिस्थिति को सहज बना दिया।",
        careerEn: "Drafted strategic roadmap with panoramic institutional insight.",
        careerHi: "महत्वपूर्ण योजनाओं की रूपरेखा तैयार हुई जिसे सराहा गया।",
        loveEn: "Shared laughter and philosophical discussions deepened intimacy.",
        loveHi: "पारिवारिक वातावरण खुशनुमा और गरिमामय रहा।",
        financeEn: "Sensible financial allocations preserved investment runway.",
        financeHi: "धन संबंधी मामलों में दूरगामी सोच लाभकारी सिद्ध हुई।",
        healthEn: "High spirits and restful mental calm.",
        healthHi: "मानसिक संतोष और शारीरिक स्वास्थ्य उत्तम रहा।",
        remedyEn: "Respect elders and touch teachers' feet.",
        remedyHi: "गुरुजनों व बुजुर्गों का आदर करें और चरण स्पर्श करें।",
      },
    },
  },
  {
    id: "capricorn",
    nameEn: "Capricorn",
    nameHi: "मकर",
    symbol: "♑",
    rulerEn: "Saturn (Shani)",
    rulerHi: "शनि देव",
    elementEn: "Earth (Prithvi)",
    elementHi: "पृथ्वी तत्व",
    datesEn: "Dec 22 - Jan 19",
    datesHi: "22 दिसंबर - 19 जनवरी",
    luckyNumber: 8,
    luckyColorEn: "Deep Navy Blue & Charcoal Grey",
    luckyColorHi: "गहरा नीला व स्लेटी",
    luckyDirectionEn: "West",
    luckyDirectionHi: "पश्चिम दिशा",
    shubhMuhuratEn: "04:00 PM - 05:45 PM",
    shubhMuhuratHi: "सायं 04:00 PM - 05:45 PM",
    mantraEn: "Om Sham Shanaishcharaya Namah",
    mantraHi: "ॐ शं शनैश्चराय नमः",
    forecast: {
      today: {
        overviewEn: "Discipline, patience, and iron perseverance conquer all standing obstacles.",
        overviewHi: "शनि देव की कृपा से धैर्य, अनुशासन और कर्मठता से हर चुनौती पर विजय प्राप्त होगी।",
        careerEn: "Manufacturing, engineering, real estate, and long-range infrastructure progress.",
        careerHi: "इंजीनियरिंग, निर्माण, खनन, मशीनरी और सरकारी अनुबंधों में ठोस प्रगति होगी।",
        loveEn: "Steadfast loyalty and reliable family support anchor your personal life.",
        loveHi: "रिश्तों में गंभीरता और समर्पण रहेगा। जीवनसाथी का हर मोड़ पर साथ मिलेगा।",
        financeEn: "Solid accumulation of durable assets; minimize unnecessary luxury spending.",
        financeHi: "अचल संपत्ति या भूमि-भवन से जुड़े कार्यों में लाभ के योग हैं। बचत में वृद्धि होगी।",
        healthEn: "Look after knees, joints, and bone alignment; keep posture upright.",
        healthHi: "जोड़ों और घुटनों में दर्द की संभावना हो सकती है। भारी वजन उठाने में सावधानी बरतें।",
        remedyEn: "Light a mustard oil lamp under a Peepal tree in the evening and chant Shani Chalisa.",
        remedyHi: "सायंकाल पीपल वृक्ष के नीचे सरसों के तेल का दीपक जलाएं एवं शनि चालीसा का पाठ करें।",
      },
      tomorrow: {
        overviewEn: "Consistent labor yields durable foundation for professional prestige.",
        overviewHi: "कल आपकी कड़ी मेहनत का सुखद परिणाम सामने आएगा। उच्चाधिकारी प्रसन्न रहेंगे।",
        careerEn: "Senior management delegates vital long-range responsibility to you.",
        careerHi: "कार्यक्षेत्र में कोई महत्वपूर्ण जिम्मेदारी सौंपी जा सकती है। प्रभाव बढ़ेगा।",
        loveEn: "Practical acts of devotion speak volumes to your partner.",
        loveHi: "पारिवारिक कर्तव्यों को निभाने से घर में आपका मान-सम्मान बढ़ेगा।",
        financeEn: "Predictable gains from conservative fixed-income instruments.",
        financeHi: "आर्थिक स्थिति सुदृढ़ और सुरक्षित रहेगी। धन का अपव्यय रुकेगा।",
        healthEn: "Warm mustard oil massage relieves joint fatigue.",
        healthHi: "हल्की मालिश और गर्म पानी से स्नान मांसपेशियों को आराम देगा।",
        remedyEn: "Feed black dog with mustard-oiled roti or biscuits.",
        remedyHi: "काले कुत्ते को सरसों के तेल से चुपड़ी रोटी या बिस्कुट खिलाएं।",
      },
      yesterday: {
        overviewEn: "Tireless discipline cleared significant operational backlog.",
        overviewHi: "निरंतर प्रयासों से पुराने लंबित काम पूरे हुए और मानसिक बोझ कम हुआ।",
        careerEn: "Navigated complex logistics with impeccable procedural rigor.",
        careerHi: "कठिन कार्यों को व्यवस्थित ढंग से निपटाने में सफलता मिली।",
        loveEn: "Quiet reliability reassured loved ones during an anxious phase.",
        loveHi: "परिजनों का भरोसा जीता और घरेलू तालमेल बना रहा।",
        financeEn: "Firm adherence to budget saved essential capital reserves.",
        financeHi: "वित्तीय अनुशासन से अनावश्यक खर्चों से बचाव हुआ।",
        healthEn: "Resilient stamina and calm night recovery.",
        healthHi: "दिनभर ऊर्जा का स्तर सामान्य रहा और नींद अच्छी आई।",
        remedyEn: "Chant 'Om Shanishcharaya Namah' 19 times.",
        remedyHi: "19 बार 'ॐ शनैश्चराय नमः' का जाप करें।",
      },
    },
  },
  {
    id: "aquarius",
    nameEn: "Aquarius",
    nameHi: "कुंभ",
    symbol: "♒",
    rulerEn: "Saturn (Shani)",
    rulerHi: "शनि देव",
    elementEn: "Air (Vayu)",
    elementHi: "वायु तत्व",
    datesEn: "Jan 20 - Feb 18",
    datesHi: "20 जनवरी - 18 फ़रवरी",
    luckyNumber: 8,
    luckyColorEn: "Electric Blue & Royal Violet",
    luckyColorHi: "नीला व जामुनी",
    luckyDirectionEn: "West",
    luckyDirectionHi: "पश्चिम दिशा",
    shubhMuhuratEn: "01:15 PM - 03:00 PM",
    shubhMuhuratHi: "दोपहर 01:15 PM - 03:00 PM",
    mantraEn: "Om Pram Preem Proum Sah Shanaishcharaya Namah",
    mantraHi: "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः",
    forecast: {
      today: {
        overviewEn: "Visionary brilliance and humanitarian empathy drive revolutionary solutions.",
        overviewHi: "आज आपके मन में नवीन विचार और जनकल्याण की भावना प्रबल रहेगी। रचनात्मकता बढ़ेगी।",
        careerEn: "Innovation, technology breakthroughs, community projects, and research prosper.",
        careerHi: "तकनीक, अनुसंधान, समाज सेवा और नवाचार से जुड़े कार्यों में विशेष सफलता के योग हैं।",
        loveEn: "Intellectual camaraderie and honest companionship illuminate love life.",
        loveHi: "साथी के साथ वैचारिक सामंजस्य और आपसी समझ बढ़ेगी। मित्रवत व्यवहार रहेगा।",
        financeEn: "Promising inflows from digital ventures, global contacts, or collective ventures.",
        financeHi: "आधुनिक तकनीकों व ऑनलाइन माध्यमों से धन लाभ के अवसर मिलेंगे। आय में वृद्धि होगी।",
        healthEn: "Mind blood circulation in calves and ankles; take standing stretch breaks.",
        healthHi: "पिंडलियों और पैरों में रक्त संचार का ध्यान रखें। लंबे समय तक एक जगह न बैठें।",
        remedyEn: "Donate black sesame seeds, iron items, or blue clothes to the disabled or poor.",
        remedyHi: "काले तिल, उड़द की दाल या नीले वस्त्र किसी जरूरतमंद अथवा दिव्यांग व्यक्ति को दान करें।",
      },
      tomorrow: {
        overviewEn: "Collective initiatives gather enthusiastic momentum and public applause.",
        overviewHi: "कल सामूहिक कार्यों में बड़ी सफलता मिलेगी और सामाजिक लोकप्रियता बढ़ेगी।",
        careerEn: "Your forward-looking system design solves a major recurring headache.",
        careerHi: "कार्यस्थल पर आपकी तकनीकी दक्षता और दूरदर्शिता की प्रशंसा होगी।",
        loveEn: "Inspiring shared hobbies with partner spark heartfelt excitement.",
        loveHi: "साथी के साथ किसी नई रुचि या कलात्मक कार्य में समय बीतेगा।",
        financeEn: "Unexpected financial backing for a forward-thinking personal initiative.",
        financeHi: "अचानक अप्रत्याशित स्रोत से धन लाभ हो सकता है। आर्थिक स्थिति मजबूत रहेगी।",
        healthEn: "Fresh air outdoor jogging invigorates lung capacity.",
        healthHi: "खुली हवा में टहलना और गहरी सांस लेना ताजगी प्रदान करेगा।",
        remedyEn: "Pour some milk with black sesame at the roots of a Shami tree.",
        remedyHi: "शमी वृक्ष की जड़ में थोड़ा दूध व काला तिल अर्पित करें।",
      },
      yesterday: {
        overviewEn: "Progressive discussions inspired collaborative breakthrough among teammates.",
        overviewHi: "दोस्तों और सहकर्मियों के साथ सार्थक विचार-विमर्श से नई दिशा मिली।",
        careerEn: "Pioneered a smart automated workflow that saved team hours.",
        careerHi: "नए तौर-तरीके अपनाने से कार्यक्षमता में उल्लेखनीय सुधार हुआ।",
        loveEn: "Supportive listening cemented unshakeable emotional rapport.",
        loveHi: "रिश्तों में खुलापन और आत्मीयता बनी रही।",
        financeEn: "Wise diversification protected long-term monetary gains.",
        financeHi: "निवेश में विविधता रखने का लाभ दिखा।",
        healthEn: "Good mental agility and relaxed evening winding-down.",
        healthHi: "मानसिक रूप से ऊर्जावान और प्रसन्न रहे।",
        remedyEn: "Feed street dogs or birds in the morning.",
        remedyHi: "प्रातः पक्षियों या बेसहारा जीवों को अन्न-जल दें।",
      },
    },
  },
  {
    id: "pisces",
    nameEn: "Pisces",
    nameHi: "मीन",
    symbol: "♓",
    rulerEn: "Jupiter (Brihaspati)",
    rulerHi: "गुरु बृहस्पति",
    elementEn: "Water (Jal)",
    elementHi: "जल तत्व",
    datesEn: "Feb 19 - Mar 20",
    datesHi: "19 फ़रवरी - 20 मार्च",
    luckyNumber: 3,
    luckyColorEn: "Turmeric Yellow & Sea Green",
    luckyColorHi: "हल्दी जैसा पीला व समुद्री हरा",
    luckyDirectionEn: "North-East",
    luckyDirectionHi: "ईशान कोण (उत्तर-पूर्व)",
    shubhMuhuratEn: "08:30 AM - 10:15 AM",
    shubhMuhuratHi: "प्रातः 08:30 AM - 10:15 AM",
    mantraEn: "Om Gurave Namah",
    mantraHi: "ॐ गुरवे नमः",
    forecast: {
      today: {
        overviewEn: "Soulful empathy, creative intuition, and divine blessings bring peace.",
        overviewHi: "आज आपका मन आध्यात्मिक और परोपकारी कार्यों में लगेगा। ईश्वर की असीम कृपा महसूस होगी।",
        careerEn: "Art, spiritual counselling, healing, poetry, and international trades thrive.",
        careerHi: "कला, परामर्श, चिकित्सा, शिक्षा और विदेशी संपर्कों से जुड़े कार्यों में विशेष सफलता।",
        loveEn: "Deep poetic romantic connection. Unconditional emotional support.",
        loveHi: "दांपत्य जीवन में अपार स्नेह और आत्मीयता रहेगी। साथी का सहयोग शक्ति देगा।",
        financeEn: "Foreign contracts, creative commissions, or spiritual donations bring gain.",
        financeHi: "दूरस्थ स्थानों या पूर्व निवेश से धन लाभ होगा। दान-पुण्य से आत्मिक संतोष मिलेगा।",
        healthEn: "Keep feet warm and rested; indulge in deep meditation before bed.",
        healthHi: "पैरों और पंजों की थकान दूर करने हेतु गर्म पानी की सिकाई करें। ध्यान लगाना लाभकारी होगा।",
        remedyEn: "Chant the Mahamrityunjaya Mantra 11 times and apply yellow sandalwood on forehead.",
        remedyHi: "11 बार महामृत्युंजय मंत्र का जाप करें एवं माथे पर केसर या पीले चंदन का तिलक लगाएं।",
      },
      tomorrow: {
        overviewEn: "Dreamy creative inspirations translate gracefully into workable art.",
        overviewHi: "कल आपकी कल्पनाशीलता और रचनात्मक प्रतिभा निखरकर सामने आएगी।",
        careerEn: "Compassionate counsel brings relief to distressed clients or colleagues.",
        careerHi: "कार्यस्थल पर आपकी संवेदनशीलता और विनम्रता की सर्वत्र प्रशंसा होगी।",
        loveEn: "Serenade of tender glances and heartfelt romantic confessions.",
        loveHi: "प्रेम संबंधों में प्रगाढ़ता आएगी। साथी के साथ मधुर बातचीत होगी।",
        financeEn: "Safe domestic expenditures bring spiritual gratification.",
        financeHi: "आर्थिक स्थिति अनुकूल रहेगी। धार्मिक कार्यों में खर्च से मन प्रसन्न होगा।",
        healthEn: "Peaceful music and gentle breathing restore nervous serenity.",
        healthHi: "शांत संगीत सुनने और योग करने से मानसिक शांति मिलेगी।",
        remedyEn: "Offer yellow fruits (bananas) to Lord Vishnu or at a nearby temple.",
        remedyHi: "भगवान विष्णु को केले या पीले फल अर्पित करें।",
      },
      yesterday: {
        overviewEn: "Gentle kindness diffused an awkward environment, bringing relief.",
        overviewHi: "आपकी मधुरता और सादगी से परिजनों में सौहार्द बना रहा।",
        careerEn: "Creative assignment received heartfelt praise from team leads.",
        careerHi: "रचनात्मक कार्यों में आपकी मौलिकता की सभी ने प्रशंसा की।",
        loveEn: "Empathetic understanding dissolved lingering family worries.",
        loveHi: "पारिवारिक रिश्तों में अपनापन और प्रेम बना रहा।",
        financeEn: "Maintained steady grasp on household allocations.",
        financeHi: "धन का संतुलन अच्छा रहा और अनावश्यक खर्च नहीं हुआ।",
        healthEn: "Relaxing sleep and peaceful spiritual centering.",
        healthHi: "स्वास्थ्य अच्छा रहा और मन शांत बना रहा।",
        remedyEn: "Feed fishes with wheat flour balls (aata ki goliyan).",
        remedyHi: "जलाशय में मछलियों को आटे की गोलियां खिलाएं।",
      },
    },
  },
];

export const IndividualRashifalModal: React.FC<IndividualRashifalModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  initialSignId = "aries",
}) => {
  const { t, isHi } = useLanguage();
  const [selectedRashiId, setSelectedRashiId] = useState<string>(initialSignId);
  const [activeDay, setActiveDay] = useState<"yesterday" | "today" | "tomorrow">("today");

  const activeRashi = useMemo(() => {
    return RASHIS_DATA.find((r) => r.id === selectedRashiId) || RASHIS_DATA[0];
  }, [selectedRashiId]);

  const activeForecast = activeRashi.forecast[activeDay];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0b101f] border border-amber-500/40 rounded-3xl max-w-3xl w-full p-4 sm:p-6 text-slate-100 shadow-2xl relative max-h-[94vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3 sm:pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 text-2xl font-bold">
              {activeRashi.symbol}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-lg sm:text-xl text-white">
                  {t("Individual Daily Rashifal", "दैनिक राशिफल (12 राशियां)")}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase font-mono font-bold">
                  {t("Free Vedic", "मुफ़्त वैदिक")}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {t(
                  "Choose your zodiac sign for individual daily planetary predictions and remedies",
                  "अपनी राशि चुनें एवं आज का विस्तृत फलादेश, करियर, प्रेम, धन व अचूक उपाय देखें"
                )}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* 12 RASHIS SCROLLER / SELECTOR GRID */}
        <div className="py-2.5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {RASHIS_DATA.map((rashi) => {
              const isSelected = rashi.id === selectedRashiId;
              return (
                <button
                  key={rashi.id}
                  type="button"
                  onClick={() => setSelectedRashiId(rashi.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    isSelected
                      ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/30 scale-105"
                      : "bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10"
                  }`}
                >
                  <span className="text-sm">{rashi.symbol}</span>
                  <span>{isHi ? rashi.nameHi : rashi.nameEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TIME PERIOD TOGGLE: Yesterday / Today / Tomorrow */}
        <div className="flex items-center justify-between py-2 border-b border-white/5 shrink-0 text-xs">
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setActiveDay("yesterday")}
              className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                activeDay === "yesterday"
                  ? "bg-slate-800 text-amber-300 font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t("Yesterday", "बीता कल")}
            </button>
            <button
              type="button"
              onClick={() => setActiveDay("today")}
              className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                activeDay === "today"
                  ? "bg-amber-500 text-slate-950 font-bold shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t("Today", "आज")}
            </button>
            <button
              type="button"
              onClick={() => setActiveDay("tomorrow")}
              className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                activeDay === "tomorrow"
                  ? "bg-slate-800 text-amber-300 font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t("Tomorrow", "आने वाला कल")}
            </button>
          </div>

          {/* Quick Rashi Meta Pill */}
          <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-400">
            <span>{t("Lord:", "स्वामी:")} <strong className="text-amber-300">{isHi ? activeRashi.rulerHi : activeRashi.rulerEn}</strong></span>
            <span>•</span>
            <span>{t("Element:", "तत्व:")} <strong className="text-amber-300">{isHi ? activeRashi.elementHi : activeRashi.elementEn}</strong></span>
          </div>
        </div>

        {/* SCROLLABLE FORECAST CONTENT */}
        <div className="flex-1 overflow-y-auto space-y-3.5 py-3 pr-1">
          
          {/* Main Overview Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-950 border border-amber-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Sparkles size={14} />
                {t("General Forecast (दैनिक फलादेश)", "दैनिक सामान्य फल")}
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {activeDay === "today" ? t("Live Today", "आज का राशिफल") : activeDay === "tomorrow" ? t("Upcoming", "कल का राशिफल") : t("Past", "बीता कल")}
              </span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed font-medium">
              {isHi ? activeForecast.overviewHi : activeForecast.overviewEn}
            </p>
          </div>

          {/* 4 Pillars Grid: Career, Love, Finance, Health */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            
            {/* Career */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 space-y-1.5 hover:border-amber-500/30 transition-all">
              <div className="flex items-center gap-2 text-sky-400 text-xs font-bold">
                <Briefcase size={15} />
                <span>{t("Career & Business", "कार्यक्षेत्र एवं व्यापार")}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isHi ? activeForecast.careerHi : activeForecast.careerEn}
              </p>
            </div>

            {/* Love */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 space-y-1.5 hover:border-rose-500/30 transition-all">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-bold">
                <Heart size={15} />
                <span>{t("Love & Relationships", "प्रेम एवं वैवाहिक संबंध")}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isHi ? activeForecast.loveHi : activeForecast.loveEn}
              </p>
            </div>

            {/* Finance */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 space-y-1.5 hover:border-emerald-500/30 transition-all">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <Coins size={15} />
                <span>{t("Finance & Wealth", "धन लाभ एवं आर्थिक स्थिति")}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isHi ? activeForecast.financeHi : activeForecast.financeEn}
              </p>
            </div>

            {/* Health */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 space-y-1.5 hover:border-violet-500/30 transition-all">
              <div className="flex items-center gap-2 text-violet-400 text-xs font-bold">
                <Activity size={15} />
                <span>{t("Health & Energy", "स्वास्थ्य एवं ऊर्जा")}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isHi ? activeForecast.healthHi : activeForecast.healthEn}
              </p>
            </div>
          </div>

          {/* Lucky Cosmic Attributes Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-center">
              <span className="text-slate-500 block text-[10px]">{t("Lucky Number", "शुभ अंक")}</span>
              <span className="font-bold text-amber-300 text-sm font-mono">{activeRashi.luckyNumber}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-center">
              <span className="text-slate-500 block text-[10px]">{t("Lucky Color", "शुभ रंग")}</span>
              <span className="font-bold text-slate-200">{isHi ? activeRashi.luckyColorHi : activeRashi.luckyColorEn}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-center">
              <span className="text-slate-500 block text-[10px]">{t("Lucky Direction", "शुभ दिशा")}</span>
              <span className="font-bold text-slate-200">{isHi ? activeRashi.luckyDirectionHi : activeRashi.luckyDirectionEn}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-center">
              <span className="text-slate-500 block text-[10px]">{t("Favorable Hours", "अनुकूल समय")}</span>
              <span className="font-bold text-emerald-400 font-mono text-[11px]">{isHi ? activeRashi.shubhMuhuratHi : activeRashi.shubhMuhuratEn}</span>
            </div>
          </div>

          {/* Achook Vedic Upay (Daily Remedy) */}
          <div className="p-3.5 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
              <Flame size={15} />
              <span>{t("Today's Achook Vedic Remedy", "आज का अचूक वैदिक उपाय")}</span>
            </div>
            <p className="text-xs text-amber-100 leading-relaxed font-medium">
              {isHi ? activeForecast.remedyHi : activeForecast.remedyEn}
            </p>
          </div>

          {/* Daily Mantra */}
          <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px]">{t("Daily Rashi Beej Mantra (दैनिक मंत्र जाप):", "दैनिक राशि बीज मंत्र:")}</span>
              <span className="font-mono font-bold text-amber-300 text-sm">
                {isHi ? activeRashi.mantraHi : activeRashi.mantraEn}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              {t("11 or 108 times", "11 या 108 बार")}
            </span>
          </div>
        </div>

        {/* Modal Footer with Direct Actions */}
        <div className="pt-3 border-t border-white/10 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[10px] text-slate-400 text-center sm:text-left">
            {t(
              "Note: Daily horoscope is based on planetary Moon sign transits (Chandra Rashi).",
              "विशेष: दैनिक राशिफल चंद्र राशि व गोचर ग्रहों की स्थिति पर आधारित है।"
            )}
          </p>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onNavigate && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ page: "horoscope", initialTab: "rashifal" });
                }}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-bold text-slate-200 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>{t("Detailed Panchang & Rashifal →", "विस्तृत पंचांग व राशिफल →")}</span>
              </button>
            )}
            {onNavigate && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ page: "consult" });
                }}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold shadow-md shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>{t("Talk to Astrologer", "ज्योतिषी से बात करें")}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
